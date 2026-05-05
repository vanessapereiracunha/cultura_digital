type ApiConfig = {
  url: string;
  apiKey?: string;
};

type MaterialType = "unidade" | "plano" | "atividade" | "slide";

function getEnvValue(name: string): string | undefined {
  const env = import.meta.env as Record<string, string | undefined>;
  const value = env[name];
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function getApiConfig(): ApiConfig {
  const url = getEnvValue("VITE_API_URL");
  const apiKey = getEnvValue("VITE_API_KEY");

  if (!url) {
    throw new Error("API não configurada. Defina VITE_API_URL.");
  }

  return { url, apiKey };
}

function trimTrailingSlash(value: string): string {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

function resolveApiUrl(baseUrl: string, payload: Record<string, unknown>): string {
  const materialType = payload.materialType;

  if (typeof materialType !== "string") {
    return baseUrl;
  }

  const root = trimTrailingSlash(baseUrl);
  const apiPrefix = root.endsWith("/api") ? "" : "/api";

  const routes: Record<MaterialType, string> = {
    unidade: "/units/suggest",
    plano: "/units/lesson-plan",
    atividade: "/activity/generate",
    slide: "/slides/generate",
  };

  const route = routes[materialType as MaterialType];
  return route ? `${root}${apiPrefix}${route}` : baseUrl;
}

function assertSecureApiUrl(url: string): void {
  const parsed = new URL(url);
  const isLocalHttp = parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname);

  if (parsed.protocol !== "https:" && !isLocalHttp) {
    throw new Error("Configuração de API insegura. Use HTTPS.");
  }
}

function createFallbackUuid(): string {
  const webCrypto = globalThis.crypto;
  if (webCrypto && typeof webCrypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    webCrypto.getRandomValues(bytes);

    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
    return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
  }

  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}-${Math.random().toString(16).slice(2, 10)}`;
}

function generateRequestId(): string {
  const webCrypto = globalThis.crypto;
  if (webCrypto && typeof webCrypto.randomUUID === "function") {
    return `req-${webCrypto.randomUUID()}`;
  }

  return `req-${createFallbackUuid()}`;
}

export async function postToAiApi<TResponse>(
  payload: Record<string, unknown>,
  authToken?: string,
  signal?: AbortSignal,
): Promise<TResponse> {
  const { url, apiKey } = getApiConfig();
  const requestUrl = resolveApiUrl(url, payload);
  assertSecureApiUrl(requestUrl);
  const requestId = generateRequestId();
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
    "x-request-id": requestId,
  };

  if (apiKey) {
    headers["x-api-key"] = apiKey;
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 120000);
  const combinedSignal = signal
    ? AbortSignal.any([signal, controller.signal])
    : controller.signal;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      method: "POST",
      cache: "no-store",
      credentials: "omit",
      headers,
      body: JSON.stringify(payload),
      referrerPolicy: "no-referrer",
      signal: combinedSignal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(`Requisição cancelada ou timeout de 2 minutos excedido [${requestId}]`);
    }
    const message = error instanceof Error ? error.message : "erro de rede";
    throw new Error(`Falha de conexão com a API de IA: ${message}`);
  } finally {
    clearTimeout(timeoutId);
  }

  let body: unknown = null;
  try {
    const contentType = response.headers.get("content-type");
    if (contentType?.includes("application/json")) {
      body = await response.json();
    }
  } catch {
    body = null;
  }

  if (!response.ok) {
    const message =
      typeof body === "object" && body
        ? (
            ("detail" in body && typeof (body as { detail?: unknown }).detail === "string" && (body as { detail: string }).detail) ||
            ("message" in body && typeof (body as { message?: unknown }).message === "string" && (body as { message: string }).message) ||
            `HTTP ${response.status}`
          )
        : `HTTP ${response.status}`;
    throw new Error(`Falha na chamada da API de IA: ${message}`);
  }

  return body as TResponse;
}

export function unwrapApiData(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") {
    return raw;
  }

  const record = raw as Record<string, unknown>;
  for (const key of ["data", "result", "material", "payload"]) {
    if (record[key] !== undefined && record[key] !== null) {
      return record[key];
    }
  }

  return raw;
}