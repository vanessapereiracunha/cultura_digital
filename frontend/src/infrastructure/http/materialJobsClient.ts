import { backendRequest } from "./backendApiClient";

export type MaterialJobStatus = "queued" | "processing" | "succeeded" | "failed";

export type MaterialJob = {
  id: string;
  status: MaterialJobStatus;
  materialType: string;
  payload: Record<string, unknown>;
  result?: unknown;
  error?: {
    message?: string;
    type?: string;
  };
  attempts: number;
  createdAt?: string;
  updatedAt?: string;
};

type WaitJobOptions = {
  pollIntervalMs?: number;
  timeoutMs?: number;
  onStatusChange?: (status: MaterialJobStatus) => void;
  maxPollIntervalMs?: number;
  adaptiveBackoff?: boolean;
};

type PendingMaterialJobMap = Partial<Record<string, string>>;

const PENDING_JOB_PREFIX = "cultura-digital:material-job";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function pendingJobStorageKey(unitId: string, materialType: string): string {
  return `${PENDING_JOB_PREFIX}:${unitId}:${materialType}`;
}

export function savePendingMaterialJob(unitId: string, materialType: string, jobId: string): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(pendingJobStorageKey(unitId, materialType), jobId);
  } catch {
    // ignore
  }
}

export function clearPendingMaterialJob(unitId: string, materialType: string): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(pendingJobStorageKey(unitId, materialType));
  } catch {
    // ignore
  }
}

export function readPendingMaterialJobs(unitId: string): PendingMaterialJobMap {
  if (!canUseStorage()) {
    return {};
  }

  try {
    const pendingJobs: PendingMaterialJobMap = {};
    const materialTypes = ["lesson_plan", "activity", "slides"];

    for (const materialType of materialTypes) {
      const jobId = window.localStorage.getItem(pendingJobStorageKey(unitId, materialType));
      if (jobId) {
        pendingJobs[materialType] = jobId;
      }
    }

    return pendingJobs;
  } catch {
    return {};
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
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

function getFailureMessage(job: MaterialJob): string {
  if (job.error?.message) {
    const message = job.error.message.trim();
    const lower = message.toLowerCase();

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

    return message;
  }
  return `Job ${job.id} falhou durante o processamento.`;
}

/**
 * Enfileira um job de geração de material
 * Retorna o ID do job para acompanhamento
 * @throws Error se falhar ao criar o job
 */
export async function enqueueMaterialJob(materialType: string, payload: Record<string, unknown>): Promise<string> {
  try {
    const job = await backendRequest<MaterialJob>("/jobs/materials", {
      method: "POST",
      body: JSON.stringify({ materialType, payload }),
    });

    if (!job?.id) {
      throw new Error("Não foi possível criar o job de geração.");
    }

    return job.id;
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Erro desconhecido";
    throw new Error(`Falha ao enfileirar geração: ${msg}`);
  }
}

/**
 * Obtém o status atual de um job sem esperar
 */
export async function getMaterialJobStatus(jobId: string): Promise<MaterialJob> {
  try {
    return await backendRequest<MaterialJob>(`/jobs/${jobId}`, { method: "GET" });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Erro desconhecido";
    throw new Error(`Falha ao obter status do job: ${msg}`);
  }
}

/**
 * Aguarda o resultado de um job com polling
 * Dispara callback opcional quando status muda
 * @throws Error se timeout ou job falhar
 */
export async function waitForMaterialJobResult(
  jobId: string,
  options?: WaitJobOptions,
): Promise<unknown> {
  const pollIntervalMs = options?.pollIntervalMs ?? 3000;
  const maxPollIntervalMs = options?.maxPollIntervalMs ?? 15000;
  const adaptiveBackoff = options?.adaptiveBackoff ?? true;
  const timeoutMs = options?.timeoutMs ?? 5 * 60 * 1000;
  const onStatusChange = options?.onStatusChange;

  const start = Date.now();
  let lastStatus: MaterialJobStatus | null = null;
  let currentIntervalMs = pollIntervalMs;

  const resetInterval = () => {
    currentIntervalMs = pollIntervalMs;
  };

  const increaseInterval = () => {
    if (!adaptiveBackoff) {
      return;
    }

    currentIntervalMs = Math.min(maxPollIntervalMs, Math.round(currentIntervalMs * 1.35));
  };

  while (Date.now() - start < timeoutMs) {
    try {
      const job = await getMaterialJobStatus(jobId);

      if (job.status !== lastStatus) {
        lastStatus = job.status;
        onStatusChange?.(job.status);
      }

      if (job.status === "succeeded") {
        return job.result;
      }

      if (job.status === "failed") {
        throw new Error(`[JOB_FAILED] ${getFailureMessage(job)}`);
      }

      if (job.status === "processing") {
        resetInterval();
      } else {
        increaseInterval();
      }

      await sleep(currentIntervalMs);
    } catch (error) {
      if (error instanceof Error && error.message.includes("[JOB_FAILED]")) {
        throw error;
      }
      increaseInterval();
      await sleep(currentIntervalMs);
    }
  }

  throw new Error("Tempo limite excedido ao aguardar processamento do material.");
}
