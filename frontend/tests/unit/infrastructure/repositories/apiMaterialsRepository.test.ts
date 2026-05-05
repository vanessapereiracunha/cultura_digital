import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MaterialsRepository } from "@/infrastructure/repositories/apiMaterialsRepository";
import {
  enqueueMaterialJob,
  waitForMaterialJobResult,
  savePendingMaterialJob,
  clearPendingMaterialJob,
} from "@/infrastructure/http/materialJobsClient";
import type { SupabaseClient } from "@supabase/supabase-js";

vi.mock("@/infrastructure/http/aiApiClient", () => ({
  unwrapApiData: vi.fn((data) => data),
}));

vi.mock("@/infrastructure/http/materialJobsClient", () => ({
  enqueueMaterialJob: vi.fn(),
  waitForMaterialJobResult: vi.fn(),
  savePendingMaterialJob: vi.fn(),
  clearPendingMaterialJob: vi.fn(),
}));

describe("MaterialsRepository", () => {
  let repository: MaterialsRepository;
  let mockSupabase: SupabaseClient;
  let globalFetchMock: any;

  beforeEach(() => {
    vi.stubEnv("VITE_API_URL", "https://api.test/api");
    vi.stubEnv("VITE_API_KEY", "mock-api-key");
    
    mockSupabase = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: { access_token: "test-token" } },
          error: null,
        }),
      },
    } as any;

    repository = new MaterialsRepository(mockSupabase);

    globalFetchMock = vi.fn();
    vi.stubGlobal("fetch", globalFetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  const mockFetchSuccess = (data: any) => {
    globalFetchMock.mockResolvedValue({
      ok: true,
      json: async () => data,
    });
  };

  const mockFetchError = (status: number, message?: string) => {
    globalFetchMock.mockResolvedValue({
      ok: false,
      status,
      json: async () => (message ? { message } : {}),
    });
  };

  describe("API root resolution", () => {
    it("should throw if VITE_API_URL is missing on request", async () => {
      vi.stubEnv("VITE_API_URL", "");
      await expect(repository.getPlanoByUnit("u1")).rejects.toThrowError("API não configurada");
    });

    it("should throw if using http instead of https for non-local", async () => {
      vi.stubEnv("VITE_API_URL", "http://external.site");
      await expect(repository.getPlanoByUnit("u1")).rejects.toThrowError("insegura");
    });
  });

  describe("Request function", () => {
    it("should format requests correctly", async () => {
      mockFetchSuccess({ id: "req1", conteudo: {} });
      await repository.getPlanoByUnit("u1");

      const [url, init] = globalFetchMock.mock.calls[0];
      expect(url).toBe("https://api.test/api/v1/materials/lesson-plan/u1");
      expect(init.headers["x-api-key"]).toBe("mock-api-key");
      expect(init.headers.Authorization).toBe("Bearer test-token");
    });

    it("should throw a formatted error on API failure", async () => {
      mockFetchError(404, "Material not found");
      await expect(repository.getPlanoByUnit("u1")).rejects.toThrow("Falha na API de materiais: Material not found");
    });

    it("should throw a fallback error on generic API failure", async () => {
      mockFetchError(500);
      await expect(repository.getPlanoByUnit("u1")).rejects.toThrow("Falha na API de materiais: HTTP 500");
    });
    
    it("should handle error when json is unparseable", async () => {
      globalFetchMock.mockResolvedValue({
        ok: false,
        status: 502,
        json: async () => { throw new Error("no json"); },
      });
      await expect(repository.getPlanoByUnit("u1")).rejects.toThrow("HTTP 502");
    });
  });

  describe("getPlanoByUnit", () => {
    it("should get existing plano", async () => {
      mockFetchSuccess({ id: "p1", conteudo: { title: "x" } });
      const p = await repository.getPlanoByUnit("u1");
      expect(p?.id).toBe("p1");
    });

    it("should return null if fields are missing", async () => {
      mockFetchSuccess({ id: "p1" });
      const p = await repository.getPlanoByUnit("u1");
      expect(p).toBeNull();
    });
  });

  describe("createPlano", () => {
    it("should create plano through job flow", async () => {
      vi.mocked(enqueueMaterialJob).mockResolvedValue("job1");
      vi.mocked(waitForMaterialJobResult).mockResolvedValue({ id: "p1", conteudo: {} });

      const p = await repository.createPlano("u1", "unit 1", "7 ano");

      expect(enqueueMaterialJob).toHaveBeenCalledWith("lesson_plan", expect.any(Object));
      expect(savePendingMaterialJob).toHaveBeenCalledWith("u1", "lesson_plan", "job1");
      expect(waitForMaterialJobResult).toHaveBeenCalledWith("job1");
      expect(clearPendingMaterialJob).toHaveBeenCalledWith("u1", "lesson_plan");
      expect(p.id).toBe("p1");
    });

    it("should throw error if mapping fails", async () => {
      vi.mocked(enqueueMaterialJob).mockResolvedValue("job1");
      vi.mocked(waitForMaterialJobResult).mockResolvedValue({ foo: "bar" });

      await expect(repository.createPlano("u1", "1", "7")).rejects.toThrow("Job retornou plano");
      expect(clearPendingMaterialJob).toHaveBeenCalledWith("u1", "lesson_plan");
    });
  });

  describe("updatePlano", () => {
    it("should patch plano by ID", async () => {
      const mockPlano = { id: "p1", unidadeId: "u1", conteudo: { foo: "b" } } as any;
      mockFetchSuccess({ id: "p1", conteudo: { foo: "b" } });

      const res = await repository.updatePlano(mockPlano);

      expect(globalFetchMock).toHaveBeenCalledWith("https://api.test/api/v1/materials/lesson-plan/p1", expect.objectContaining({ method: "PUT" }));
      expect(res.id).toBe("p1");
    });

    it("should throw if response is bad", async () => {
      const mockPlano = { id: "p1", unidadeId: "u1", conteudo: {} } as any;
      mockFetchSuccess({});
      await expect(repository.updatePlano(mockPlano)).rejects.toThrow("API retornou plano");
    });
  });

  describe("deletePlano & setPlanoStatus", () => {
    it("should send delete request", async () => {
      mockFetchSuccess({});
      await repository.deletePlano("p1");
      expect(globalFetchMock).toHaveBeenCalledWith("https://api.test/api/v1/materials/lesson-plan/p1", expect.objectContaining({ method: "DELETE" }));
    });

    it("should send patch request to status", async () => {
      mockFetchSuccess({});
      await repository.setPlanoStatus("p1", "concluida");
      expect(globalFetchMock).toHaveBeenCalledWith("https://api.test/api/v1/materials/lesson-plan/p1/status", expect.objectContaining({ method: "PATCH" }));
    });
  });

  describe("getMaterialsByUnit", () => {
    it("should perform parallel fetch queries", async () => {
      mockFetchSuccess({ id: "all1", conteudo: {}, title: "t", content: {} });
      const res = await repository.getMaterialsByUnit("u1");

      expect(res.plano).toBeDefined();
      expect(res.atividade).toBeDefined();
      expect(res.slides).toBeDefined();
      expect(globalFetchMock).toHaveBeenCalledTimes(3);
    });
  });

  describe("Atividade functions", () => {
    it("should get atividade", async () => {
      mockFetchSuccess({ id: "a1", content: {} });
      const a = await repository.getAtividadeByUnit("u1");
      expect(a?.id).toBe("a1");
    });

    it("should create atividade", async () => {
      vi.mocked(enqueueMaterialJob).mockResolvedValue("job1");
      vi.mocked(waitForMaterialJobResult).mockResolvedValue({ id: "a1", content: {} });

      const a = await repository.createAtividade("u1", "u name");
      expect(a.id).toBe("a1");
    });

    it("should error create if invalid payload", async () => {
      vi.mocked(enqueueMaterialJob).mockResolvedValue("job1");
      vi.mocked(waitForMaterialJobResult).mockResolvedValue({});
      await expect(repository.createAtividade("u1", "u n")).rejects.toThrow("atividade");
    });

    it("should update atividade", async () => {
      mockFetchSuccess({ id: "a1", content: {} });
      const a = await repository.updateAtividade({ id: "a1", unidadeId: "u1", conteudo: {} } as any);
      expect(a.id).toBe("a1");
    });

    it("should error update atividade if invalid response", async () => {
      mockFetchSuccess({});
      await expect(repository.updateAtividade({ id: "a1", unidadeId: "u1", conteudo: {} } as any)).rejects.toThrow("atividade");
    });

    it("should delete and set status", async () => {
      mockFetchSuccess({});
      await repository.deleteAtividade("a1");
      await repository.setAtividadeStatus("a1", "concluida");
      expect(globalFetchMock).toHaveBeenCalledTimes(2);
    });
  });

  describe("Slide functions", () => {
    it("should get slides", async () => {
      mockFetchSuccess({ id: "s1", title: "Slide" });
      const s = await repository.getSlideByUnit("u1");
      expect(s?.id).toBe("s1");
    });

    it("should create slides", async () => {
      vi.mocked(enqueueMaterialJob).mockResolvedValue("job1");
      vi.mocked(waitForMaterialJobResult).mockResolvedValue({ id: "s1" });

      const s = await repository.createSlide("u1", "n");
      expect(s.id).toBe("s1");
    });

    it("should error create slides", async () => {
      vi.mocked(enqueueMaterialJob).mockResolvedValue("job1");
      vi.mocked(waitForMaterialJobResult).mockResolvedValue({});

      await expect(repository.createSlide("u1", "n")).rejects.toThrow("slide");
    });

    it("should update slides", async () => {
      mockFetchSuccess({ id: "s1" });
      const s = await repository.updateSlide({ id: "s1", unidadeId: "u1" } as any);
      expect(s.id).toBe("s1");
    });

    it("should error update slides if bad response", async () => {
      mockFetchSuccess({});
      await expect(repository.updateSlide({ id: "s1", unidadeId: "u1" } as any)).rejects.toThrow("slide");
    });

    it("should delete and set status", async () => {
      mockFetchSuccess({});
      await repository.deleteSlide("s1");
      await repository.setSlideStatus("s1", "andamento");
      expect(globalFetchMock).toHaveBeenCalledTimes(2);
    });
  });
});
