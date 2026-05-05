export interface FriendlyErrorPayload {
  title?: string;
  message: string;
}

type FriendlyErrorListener = (payload: FriendlyErrorPayload) => void;

const listeners = new Set<FriendlyErrorListener>();
let lastMessage = "";
let lastAt = 0;

export function subscribeFriendlyError(listener: FriendlyErrorListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function extractRetrySeconds(message: string): number | null {
  const retryInMatch = message.match(/retry in\s*([\d.]+)\s*s/i);
  if (retryInMatch) {
    const parsed = Number.parseFloat(retryInMatch[1]);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.ceil(parsed);
    }
  }

  const retryDelayMatch = message.match(/retrydelay[^\d]*(\d+)\s*s/i);
  if (retryDelayMatch) {
    const parsed = Number.parseInt(retryDelayMatch[1], 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return null;
}

export function normalizeErrorMessage(error: unknown, fallback = "Ocorreu um erro inesperado."): string {
  const mapTechnicalMessageToFriendly = (rawMessage: string): string => {
    const message = rawMessage
      .trim()
      .replace(/^\[job_failed\]\s*/i, "")
      .replace(/\s*\[req-[^\]]+\]\s*$/i, "");
    const lower = message.toLowerCase();

    if (lower.includes("sem permissão para visualizar este usuário")) {
      return "Seu acesso foi atualizado. Faça login novamente.";
    }

    const isAiHighDemandError =
      lower.includes("503 unavailable") ||
      lower.includes("currently experiencing high demand") ||
      lower.includes("spikes in demand") ||
      (lower.includes("unavailable") && lower.includes("generativelanguage"));

    if (isAiHighDemandError) {
      return "A IA está com alta demanda no momento. Tente novamente em alguns minutos.";
    }

    const isAiQuotaExceededError =
      lower.includes("429 resource_exhausted") ||
      lower.includes("quota exceeded") ||
      lower.includes("exceeded your current quota") ||
      lower.includes("free_tier_requests") ||
      (lower.includes("resource_exhausted") && lower.includes("generativelanguage"));

    if (isAiQuotaExceededError) {
      const retrySeconds = extractRetrySeconds(message);
      if (retrySeconds) {
        return `A cota de requisicoes da IA foi atingida. Tente novamente em ${retrySeconds} segundos.`;
      }
      return "A cota de requisicoes da IA foi atingida. Tente novamente em alguns minutos.";
    }

    const isSlidesRenderUnavailableError =
      (lower.includes("browsertype.launch") && lower.includes("executable doesn't exist")) ||
      (lower.includes("playwright") && lower.includes("install"));

    if (isSlidesRenderUnavailableError) {
      return "A renderizacao de slides esta temporariamente indisponivel. Tente novamente em alguns minutos.";
    }

    const isAiServiceUnavailable =
      (lower.includes("api de ia") || lower.includes("serviço de ia") || lower.includes("service ia")) &&
      (lower.includes("falha de conexão") ||
        lower.includes("failed to fetch") ||
        lower.includes("erro de rede") ||
        lower.includes("network") ||
        lower.includes("timeout") ||
        lower.includes("http 50"));

    if (isAiServiceUnavailable) {
      return "Tente novamente em alguns minutos.";
    }

    const isBackendUnavailable =
      lower.includes("edge function") ||
      lower.includes("functions fetch") ||
      lower.includes("fetch failed") ||
      lower.includes("failed to fetch") ||
      lower.includes("erro de rede") ||
      lower.includes("network error") ||
      lower.includes("econnrefused") ||
      lower.includes("service unavailable") ||
      lower.includes("http 502") ||
      lower.includes("http 503") ||
      lower.includes("http 504") ||
      lower.includes("http 500");

    if (isBackendUnavailable) {
      return "O sistema está temporariamente fora do ar. Tente novamente em alguns minutos.";
    }

    return message;
  };

  if (error instanceof Error && error.message.trim()) {
    return mapTechnicalMessageToFriendly(error.message);
  }

  if (typeof error === "string" && error.trim()) {
    return mapTechnicalMessageToFriendly(error);
  }

  return fallback;
}

export function isServiceOutageMessage(message: string): boolean {
  const normalized = message.trim().toLowerCase();

  return (
    normalized === "tente novamente em alguns minutos." ||
    normalized === "a ia está com alta demanda no momento. tente novamente em alguns minutos." ||
    normalized.startsWith("a cota de requisicoes da ia foi atingida. tente novamente em") ||
    normalized === "a renderizacao de slides esta temporariamente indisponivel. tente novamente em alguns minutos." ||
    normalized === "o sistema está temporariamente fora do ar. tente novamente em alguns minutos."
  );
}

export function emitFriendlyError(payload: FriendlyErrorPayload): void {
  const message = payload.message.trim();
  if (!message) return;

  const now = Date.now();
  if (message === lastMessage && now - lastAt < 1200) {
    return;
  }

  lastMessage = message;
  lastAt = now;

  for (const listener of listeners) {
    listener({
      title: payload.title?.trim() || "Atenção",
      message,
    });
  }
}
