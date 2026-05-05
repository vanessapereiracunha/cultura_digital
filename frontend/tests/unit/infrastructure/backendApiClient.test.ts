import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetSession = vi.fn();

vi.mock("@/infrastructure/http/supabaseClient", () => ({
  supabaseClient: {
    auth: {
      getSession: mockGetSession,
    },
  },
}));

describe("backendApiClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("VITE_API_URL", "http://localhost:8000");
  });

  it("envia Authorization + x-request-id e captura headers de rate limit", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "token-123" } },
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: "success",
          statusCode: 200,
          data: { ok: true },
        }),
        {
          status: 200,
          headers: {
            "content-type": "application/json",
            "x-ratelimit-limit": "100",
            "x-ratelimit-remaining": "99",
            "x-ratelimit-reset": "1711529400",
          },
        },
      ),
    );

    vi.stubGlobal("fetch", fetchMock as unknown as typeof fetch);

    const mod = await import("@/infrastructure/http/backendApiClient");
    const data = await mod.backendRequest<{ ok: boolean }>("/jobs/abc");

    expect(data).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = options.headers as Headers;

    expect(headers.get("Authorization")).toBe("Bearer token-123");
    expect(headers.get("x-request-id")).toMatch(/^req-/);

    expect(mod.getRateLimitInfo()).toEqual({
      limit: 100,
      remaining: 99,
      reset: 1711529400,
    });
    expect(mod.isRateLimited()).toBe(false);
  });

  it("falha quando não há sessão autenticada", async () => {
    mockGetSession.mockResolvedValue({ data: { session: null } });

    const mod = await import("@/infrastructure/http/backendApiClient");

    await expect(mod.backendRequest("/jobs/abc")).rejects.toThrow(
      "Sessão expirada. Faça login novamente.",
    );
  });

  it("verifica limite rate limit isRateLimited()", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "token-123" } },
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: "success", data: { ok: true } }), {
        status: 200,
        headers: {
          "content-type": "application/json",
          "x-ratelimit-limit": "10",
          "x-ratelimit-remaining": "0",
          "x-ratelimit-reset": "1711529400",
        },
      }),
    );

    vi.stubGlobal("fetch", fetchMock as unknown as typeof fetch);

    const mod = await import("@/infrastructure/http/backendApiClient");
    await mod.backendRequest<{ ok: boolean }>("/limits");
    
    expect(mod.isRateLimited()).toBe(true);
  });

  it("lidar com falha de request json body error ou text plain", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "token-123" } },
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response("plain text error", {
        status: 500,
        headers: {
          "content-type": "text/plain",
        },
      }),
    );

    vi.stubGlobal("fetch", fetchMock as unknown as typeof fetch);

    const mod = await import("@/infrastructure/http/backendApiClient");
    await expect(mod.backendRequest<{ ok: true }>("/err")).rejects.toThrow(/Falha na API/);
  });

  it("tratar url da base api invalida", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "token-123" } },
    });
    vi.stubEnv("VITE_API_URL", "");
    const mod = await import("@/infrastructure/http/backendApiClient");
    await expect(mod.backendRequest("/abc")).rejects.toThrow(/API não configurada/);
  });

  it("adicionar content-type ao enviar JSON string no body", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "token-123" } },
    });
    vi.stubEnv("VITE_API_URL", "http://any-domain");
    
    let injectedHeaders: Headers | undefined;
    const fetchMock = vi.fn().mockImplementation((_req, options) => {
      injectedHeaders = options.headers as Headers;
      return Promise.resolve(new Response(JSON.stringify({ status: "success", data: {} }), {
        headers: { "content-type": "application/json" }
      }));
    });

    vi.stubGlobal("fetch", fetchMock as unknown as typeof fetch);

    const mod = await import("@/infrastructure/http/backendApiClient");
    await mod.backendRequest("/post", { body: '{"a": 1}' });

    expect(injectedHeaders?.get("Content-Type")).toBe("application/json");
  });

  it("tratar retorno inválido de API (json mal formado)", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "token-123" } },
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response("{ invalid json }", {
        status: 400,
        headers: {
          "content-type": "application/json",
        },
      }),
    );

    vi.stubGlobal("fetch", fetchMock as unknown as typeof fetch);

    const mod = await import("@/infrastructure/http/backendApiClient");
    await expect(mod.backendRequest("/abc")).rejects.toThrow(/Falha na API/);
  });
});
