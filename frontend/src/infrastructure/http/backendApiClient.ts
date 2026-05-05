import { supabaseClient } from "./supabaseClient";

type BackendSuccess<T> = {
  status: "success";
  statusCode: number;
  data: T;
  meta?: {
    requestId?: string;
  };
};

type BackendError = {
  status: "error";
  statusCode?: number;
  error?: {
    message?: string;
  };
  meta?: {
    requestId?: string;
  };
};

export type RateLimitInfo = {
  limit: number;
  remaining: number;
  reset: number;
};

let currentRateLimitInfo: RateLimitInfo | null = null;

/**
 * Obtém informações de rate limit da última requisição
 */
export function getRateLimitInfo(): RateLimitInfo | null {
  return currentRateLimitInfo;
}

/**
 * Verifica se atingiu o limite de requisições
 */
export function isRateLimited(): boolean {
  return currentRateLimitInfo !== null && currentRateLimitInfo.remaining <= 0;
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

function getApiBaseUrl(): string {
  const value = import.meta.env.VITE_API_URL;
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("API não configurada. Defina VITE_API_URL.");
  }

  const trimmed = value.trim().replace(/\/+$/, "");
  if (trimmed.endsWith("/api/v1")) {
    return trimmed;
  }

  if (trimmed.endsWith("/api")) {
    return `${trimmed}/v1`;
  }

  return `${trimmed}/api/v1`;
}

function parseErrorMessage(payload: unknown, status: number): string {
  if (!payload || typeof payload !== "object") {
    return `Falha na API (${status})`;
  }

  const maybeBackendError = payload as BackendError;
  return maybeBackendError.error?.message ?? `Falha na API (${status})`;
}

function isJsonBody(body: BodyInit | null | undefined): boolean {
  return typeof body === "string";
}

function extractRateLimitHeaders(response: Response): void {
  const limit = response.headers.get("x-ratelimit-limit");
  const remaining = response.headers.get("x-ratelimit-remaining");
  const reset = response.headers.get("x-ratelimit-reset");

  if (limit && remaining && reset) {
    try {
      currentRateLimitInfo = {
        limit: parseInt(limit, 10),
        remaining: parseInt(remaining, 10),
        reset: parseInt(reset, 10),
      };
    } catch {
      currentRateLimitInfo = null;
    }
  }
}

export async function backendRequest<T>(path: string, init?: RequestInit): Promise<T> {
  if (!path.startsWith("/")) {
    throw new Error("Caminho da API inválido.");
  }

  const requestId = generateRequestId();
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  headers.set("x-request-id", requestId);

  const sessionResult = await supabaseClient.auth.getSession();
  const token = sessionResult.data.session?.access_token;
  if (!token) {
    throw new Error("Sessão expirada. Faça login novamente.");
  }
  headers.set("Authorization", `Bearer ${token}`);

  if (isJsonBody(init?.body) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    cache: "no-store",
    credentials: "omit",
    headers,
    referrerPolicy: "no-referrer",
  });

  extractRateLimitHeaders(response);

  let body: unknown = null;
  try {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      body = await response.json();
    }
  } catch {
    body = null;
  }

  if (!response.ok) {
    const errorMsg = parseErrorMessage(body, response.status);
    throw new Error(`${errorMsg} [${requestId}]`);
  }

  const success = body as BackendSuccess<T>;
  return success.data;
}

export async function backendUpload<T>(path: string, formData: FormData, init?: Omit<RequestInit, "body">): Promise<T> {
  if (!path.startsWith("/")) {
    throw new Error("Caminho da API inválido.");
  }

  const requestId = generateRequestId();
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  headers.set("x-request-id", requestId);

  const sessionResult = await supabaseClient.auth.getSession();
  const token = sessionResult.data.session?.access_token;
  if (!token) {
    throw new Error("Sessão expirada. Faça login novamente.");
  }
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    method: init?.method ?? "POST",
    body: formData,
    cache: "no-store",
    credentials: "omit",
    headers,
    referrerPolicy: "no-referrer",
  });

  extractRateLimitHeaders(response);

  let body: unknown = null;
  try {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      body = await response.json();
    }
  } catch {
    body = null;
  }

  if (!response.ok) {
    const errorMsg = parseErrorMessage(body, response.status);
    throw new Error(`${errorMsg} [${requestId}]`);
  }

  const success = body as BackendSuccess<T>;
  return success.data;
}
