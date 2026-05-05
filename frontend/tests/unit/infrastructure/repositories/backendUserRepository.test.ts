import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { BackendUserRepository } from "@/infrastructure/repositories/backendUserRepository";
import { supabaseClient } from "@/infrastructure/http/supabaseClient";

vi.mock("@/infrastructure/http/supabaseClient", () => ({
  supabaseClient: {
    auth: {
      getSession: vi.fn(),
    },
  },
}));

describe("BackendUserRepository", () => {
  let repository: BackendUserRepository;
  let globalFetchMock: any;

  beforeEach(() => {
    vi.stubEnv("VITE_API_URL", "https://api.test/api/v1");
    repository = new BackendUserRepository();

    vi.mocked(supabaseClient.auth.getSession).mockResolvedValue({
      data: { session: { access_token: "test-token" } } as any,
      error: null,
    });

    globalFetchMock = vi.fn();
    vi.stubGlobal("fetch", globalFetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  const mockResponse = (status: number, data: any) => {
    globalFetchMock.mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => data,
    });
  };

  describe("API URL resolution", () => {
    it("should throw if VITE_API_URL is missing", () => {
      vi.stubEnv("VITE_API_URL", "");
      expect(() => new BackendUserRepository()).toThrow("API não configurada");
    });

    it("should resolve VITE_API_URL with no trailing slash normally to /api/v1", () => {
      vi.stubEnv("VITE_API_URL", "https://api.test");
      const r = new BackendUserRepository();
      expect((r as any).baseUrl).toBe("https://api.test/api/v1");
    });

    it("should resolve VITE_API_URL ending in /api to /api/v1", () => {
      vi.stubEnv("VITE_API_URL", "https://api.test/api");
      const r = new BackendUserRepository();
      expect((r as any).baseUrl).toBe("https://api.test/api/v1");
    });

    it("should resolve VITE_API_URL ending in /api/v1 identically", () => {
      vi.stubEnv("VITE_API_URL", "https://api.test/api/v1");
      const r = new BackendUserRepository();
      expect((r as any).baseUrl).toBe("https://api.test/api/v1");
    });
  });

  describe("Auth Token", () => {
    it("should throw if no token", async () => {
      vi.mocked(supabaseClient.auth.getSession).mockResolvedValue({
        data: { session: null },
        error: null,
      });

      await expect(repository.getUserById("u1")).rejects.toThrow("Sessão expirada");
    });
  });

  describe("request error handling", () => {
    it("should throw error if path is invalid", async () => {
      await expect((repository as any).request("users")).rejects.toThrow("Caminho da API inválido.");
    });
    
    it("should throw backend error correctly", async () => {
      mockResponse(400, {
        status: "error",
        error: { message: "Dados inválidos" },
      });

      await expect(repository.getUserById("u1")).rejects.toThrow("Dados inválidos");
    });

    it("should throw fallback error explicitly", async () => {
      mockResponse(500, null);
      await expect(repository.getUserById("u1")).rejects.toThrow("Falha na API (500)");
    });

    it("should not fail silently if json fails parse", async () => {
      globalFetchMock.mockResolvedValue({
        ok: false,
        status: 500,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => { throw new Error("JSON invalid") },
      });

      await expect(repository.getUserById("u1")).rejects.toThrow("Falha na API (500)");
    });
  });

  describe("createUser", () => {
    it("should post create user", async () => {
      const resp = { user: { id: "u1" }, provisionalPassword: "123" };
      mockResponse(201, { data: resp, status: "success" });

      const dto = { name: "u1", email: "U1@TESTE.COM", profile: "admin" } as any;
      const res = await repository.createUser(dto);

      expect(globalFetchMock).toHaveBeenCalledWith("https://api.test/api/v1/users", expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "u1", email: "u1@teste.com", profile: "admin", authorizedDisciplines: [] }),
      }));
      expect(res).toEqual(resp);
    });
  });

  describe("listUsers", () => {
    it("should query users with valid filters and pagination", async () => {
      const resp = { items: [], total: 0, page: 2, pageSize: 12, hasNextPage: false };
      mockResponse(200, { data: resp, status: "success" });

      await repository.listUsers({ active: true, search: " abc  ", profile: "professor", municipalityId: "mun1" }, { page: 2, pageSize: 12 });
      
      const lastCall = globalFetchMock.mock.calls[0][0];
      expect(lastCall).toContain("/users?page=2&pageSize=12&municipalityId=mun1&profile=professor&search=abc&active=true");
    });
  });

  describe("updateUser", () => {
    it("should patch a user", async () => {
      mockResponse(200, { data: { id: "u1" }, status: "success" });

      await repository.updateUser({ id: "u1", name: "u2", email: "  E2@a.com ", authorizedDisciplines: [" math "] } as any);

      expect(globalFetchMock).toHaveBeenCalledWith("https://api.test/api/v1/users/u1", expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ name: "u2", email: "e2@a.com", authorizedDisciplines: ["math"] }),
      }));
    });
  });

  describe("deactivateUser", () => {
    it("should patch user status correctly", async () => {
      mockResponse(200, { data: {}, status: "success" });

      await repository.deactivateUser("u1", true);

      expect(globalFetchMock).toHaveBeenCalledWith("https://api.test/api/v1/users/u1/status", expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ active: true }),
      }));
    });
  });

  describe("getUserById", () => {
    it("should fetch user by ID", async () => {
      const user = { id: "u1", name: "test" };
      mockResponse(200, { data: user, status: "success" });
      const res = await repository.getUserById("u1");
      expect(res).toEqual(user);
    });

    it("should return null for user not found", async () => {
      mockResponse(404, { error: { message: "Usuário não encontrado" } });
      const res = await repository.getUserById("u1");
      expect(res).toBeNull();
    });

    it("should throw for unexpected fetching failure", async () => {
      mockResponse(500, { error: { message: "DB Error" } });
      await expect(repository.getUserById("u1")).rejects.toThrow("DB Error");
    });
  });

  describe("getUserByEmail", () => {
    it("should fetch user by email", async () => {
      const user = { id: "u1", name: "test" };
      mockResponse(200, { data: user, status: "success" });
      const res = await repository.getUserByEmail("a@a.com ");
      expect(globalFetchMock).toHaveBeenCalledWith("https://api.test/api/v1/users/lookup/by-email?email=a%40a.com", expect.any(Object));
      expect(res).toEqual(user);
    });
  });
});
