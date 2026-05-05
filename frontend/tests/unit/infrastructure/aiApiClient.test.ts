import { describe, it, expect, vi, beforeEach, afterEach, type Mock } from "vitest";
import { postToAiApi, unwrapApiData } from "@/infrastructure/http/aiApiClient";

describe("aiApiClient", () => {
  let fetchMock: Mock;

  beforeEach(() => {
    vi.stubEnv("VITE_API_URL", "https://api.test");
    vi.stubEnv("VITE_API_KEY", "12345");
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe("API Config & Security", () => {
    it("should throw if VITE_API_URL is missing", async () => {
      vi.stubEnv("VITE_API_URL", "");
      await expect(postToAiApi({ materialType: "unidade" })).rejects.toThrow("API não configurada");
    });

    it("should throw for insecure API configurations", async () => {
      vi.stubEnv("VITE_API_URL", "http://external.com");
      await expect(postToAiApi({ materialType: "unidade" })).rejects.toThrow("API insegura");
    });

    it("should allow localhost over http", async () => {
      vi.stubEnv("VITE_API_URL", "http://localhost:3000");
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ data: "ok" }), { status: 200, headers: { "content-type": "application/json" } }));
      await expect(postToAiApi({ materialType: "unidade" })).resolves.toBeDefined();
    });
  });

  describe("Url Resolution", () => {
    it("should resolve unidade", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({}), { status: 200, headers: { "content-type": "application/json" } }));
      await postToAiApi({ materialType: "unidade" });
      const [url] = fetchMock.mock.calls[0];
      expect(url).toBe("https://api.test/api/units/suggest");
    });

    it("should resolve plano", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({}), { status: 200, headers: { "content-type": "application/json" } }));
      await postToAiApi({ materialType: "plano" });
      const [url] = fetchMock.mock.calls[0];
      expect(url).toBe("https://api.test/api/units/lesson-plan");
    });

    it("should resolve atividade", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({}), { status: 200, headers: { "content-type": "application/json" } }));
      await postToAiApi({ materialType: "atividade" });
      const [url] = fetchMock.mock.calls[0];
      expect(url).toBe("https://api.test/api/activity/generate");
    });

    it("should resolve slide", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({}), { status: 200, headers: { "content-type": "application/json" } }));
      await postToAiApi({ materialType: "slide" });
      const [url] = fetchMock.mock.calls[0];
      expect(url).toBe("https://api.test/api/slides/generate");
    });

    it("should return base url if materialType is missing/invalid", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({}), { status: 200, headers: { "content-type": "application/json" } }));
      await postToAiApi({ foo: "bar" });
      const [url] = fetchMock.mock.calls[0];
      expect(url).toBe("https://api.test");
    });
  });

  describe("Request Execution", () => {
    it("should pass auth token and api key", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ data: "ok" }), { status: 200, headers: { "content-type": "application/json" } }));
      await postToAiApi({ materialType: "unidade" }, "token123");
      const [, init] = fetchMock.mock.calls[0];
      expect(init.headers["x-api-key"]).toBe("12345");
      expect(init.headers["Authorization"]).toBe("Bearer token123");
      expect(init.headers["x-request-id"]).toMatch(/^req-/);
    });

    it("should throw on abort/timeout DOMException", async () => {
      const abortError = new DOMException("The user aborted a request.", "AbortError");
      fetchMock.mockRejectedValue(abortError);
      await expect(postToAiApi({ materialType: "unidade" })).rejects.toThrow("Requisição cancelada ou timeout de 2 minutos excedido");
    });

    it("should throw on regular fetch error", async () => {
      fetchMock.mockRejectedValue(new Error("Network Error"));
      await expect(postToAiApi({ materialType: "unidade" })).rejects.toThrow("Falha de conexão com a API de IA: Network Error");
    });

    it("should throw API detail errors", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ detail: "AI model down" }), { status: 503, headers: { "content-type": "application/json" } }));
      await expect(postToAiApi({ materialType: "unidade" })).rejects.toThrow("Falha na chamada da API de IA: AI model down");
    });

    it("should throw API message errors", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Invalid payload" }), { status: 400, headers: { "content-type": "application/json" } }));
      await expect(postToAiApi({ materialType: "unidade" })).rejects.toThrow("Falha na chamada da API de IA: Invalid payload");
    });

    it("should throw fallback HTTP error if body has no detail/message", async () => {
      fetchMock.mockResolvedValue(new Response("Internal Server Error", { status: 500, headers: { "content-type": "text/plain" } }));
      await expect(postToAiApi({ materialType: "unidade" })).rejects.toThrow("HTTP 500");
    });

    it("should handle invalid JSON gracefully and fallback to generic error", async () => {
      const response = new Response("invalid-json", { status: 400, headers: { "content-type": "application/json" } });
      fetchMock.mockResolvedValue(response);
      await expect(postToAiApi({ materialType: "unidade" })).rejects.toThrow("HTTP 400");
    });
  });

  describe("unwrapApiData", () => {
    it("should unwrap data key", () => {
      expect(unwrapApiData({ data: "foo" })).toBe("foo");
    });

    it("should unwrap result key", () => {
      expect(unwrapApiData({ result: "foo" })).toBe("foo");
    });

    it("should unwrap material key", () => {
      expect(unwrapApiData({ material: "foo" })).toBe("foo");
    });

    it("should unwrap payload key", () => {
      expect(unwrapApiData({ payload: "foo" })).toBe("foo");
    });

    it("should return the entire object if no keys match", () => {
      expect(unwrapApiData({ other: "foo" })).toEqual({ other: "foo" });
    });

    it("should return primitive values as is", () => {
      expect(unwrapApiData("foo")).toBe("foo");
      expect(unwrapApiData(123)).toBe(123);
      expect(unwrapApiData(null)).toBe(null);
    });
  });
});