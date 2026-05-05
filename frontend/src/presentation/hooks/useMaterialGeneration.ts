import { useCallback, useEffect, useRef, useState } from "react";
import {
  enqueueMaterialJob,
  getMaterialJobStatus,
  waitForMaterialJobResult,
  type MaterialJobStatus,
} from "@/infrastructure/http/materialJobsClient";
import { getRateLimitInfo, isRateLimited } from "@/infrastructure/http/backendApiClient";

export type MaterialGenerationState = "idle" | "enqueued" | "processing" | "succeeded" | "failed";

export interface UseMaterialGenerationOptions {
  onStatusChange?: (state: MaterialGenerationState, status?: MaterialJobStatus) => void;
}

type PersistedMaterialJob = {
  jobId: string;
  materialType: string;
  payload: Record<string, unknown>;
  state: Extract<MaterialGenerationState, "enqueued" | "processing">;
};

const PERSISTED_JOB_STORAGE_KEY = "cultura-digital:material-generation-job";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readPersistedJob(): PersistedMaterialJob | null {
  if (!canUseStorage()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(PERSISTED_JOB_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<PersistedMaterialJob>;
    if (
      typeof parsed.jobId !== "string" ||
      typeof parsed.materialType !== "string" ||
      typeof parsed.payload !== "object" ||
      parsed.payload === null ||
      (parsed.state !== "enqueued" && parsed.state !== "processing")
    ) {
      return null;
    }

    return {
      jobId: parsed.jobId,
      materialType: parsed.materialType,
      payload: parsed.payload as Record<string, unknown>,
      state: parsed.state,
    };
  } catch {
    return null;
  }
}

function writePersistedJob(job: PersistedMaterialJob | null): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    if (!job) {
      window.localStorage.removeItem(PERSISTED_JOB_STORAGE_KEY);
      return;
    }

    window.localStorage.setItem(PERSISTED_JOB_STORAGE_KEY, JSON.stringify(job));
  } catch {
    // ignorar falha de storage
  }
}

/**
 * Hook para gerar materiais de forma assíncrona com job queue
 * Substitui postToAiApi para materiais que precisam de processamento longo
 *
 * @example
 * const { state, generate, error, result } = useMaterialGeneration();
 * const handleGenerate = async () => {
 *   try {
 *     const result = await generate("lesson_plan", {
 *       subjectId: "123",
 *       subjectName: "Biologia",
 *       ...
 *     });
 *     console.log("Geração concluída:", result);
 *   } catch (err) {
 *     console.error("Erro:", err instanceof Error ? err.message : err);
 *   }
 * };
 */
export function useMaterialGeneration(options?: UseMaterialGenerationOptions) {
  const [persistedJob] = useState<PersistedMaterialJob | null>(() => readPersistedJob());
  const [state, setState] = useState<MaterialGenerationState>(persistedJob?.state ?? "idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<unknown>(null);
  const [jobId, setJobId] = useState<string | null>(persistedJob?.jobId ?? null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const notifyStateChange = useCallback(
    (newState: MaterialGenerationState, jobStatus?: MaterialJobStatus) => {
      setState(newState);
      options?.onStatusChange?.(newState, jobStatus);
    },
    [options],
  );

  useEffect(() => {
    if (!persistedJob?.jobId) {
      return;
    }

    let active = true;

    const resumeJob = async () => {
      try {
        const currentJob = await getMaterialJobStatus(persistedJob.jobId);

        if (!active) {
          return;
        }

        if (currentJob.status === "succeeded") {
          setResult(currentJob.result);
          setError(null);
          setJobId(null);
          writePersistedJob(null);
          notifyStateChange("succeeded", currentJob.status);
          return;
        }

        if (currentJob.status === "failed") {
          const message =
            currentJob.error?.message || `Job ${persistedJob.jobId} falhou durante o processamento.`;
          setResult(null);
          setError(message);
          setJobId(null);
          writePersistedJob(null);
          notifyStateChange("failed", currentJob.status);
          return;
        }

        setJobId(persistedJob.jobId);
        notifyStateChange("processing", currentJob.status);

        const generatedResult = await waitForMaterialJobResult(persistedJob.jobId, {
          pollIntervalMs: 2000,
          timeoutMs: 5 * 60 * 1000,
          onStatusChange: (status) => {
            if (status === "processing" || status === "succeeded") {
              notifyStateChange(status === "processing" ? "processing" : "succeeded", status);
            }
          },
        });

        if (!active) {
          return;
        }

        setResult(generatedResult);
        setError(null);
        setJobId(null);
        writePersistedJob(null);
        notifyStateChange("succeeded");
      } catch (err) {
        if (!active) {
          return;
        }

        const message = err instanceof Error ? err.message : "Erro desconhecido na geração";
        setError(message);
        setResult(null);
        setJobId(null);
        writePersistedJob(null);
        notifyStateChange("failed");
      }
    };

    void resumeJob();

    return () => {
      active = false;
    };
  }, [notifyStateChange, persistedJob]);

  /**
   * Inicia a geração de material via job queue
   */
  const generate = useCallback(
    async (materialType: string, payload: Record<string, unknown>) => {
      if (state === "enqueued" || state === "processing") {
        throw new Error("Uma geração já está em andamento.");
      }

      if (isRateLimited()) {
        const rateLimitInfo = getRateLimitInfo();
        throw new Error(
          `Limite de requisições atingido. Tente novamente em ${new Date(rateLimitInfo?.reset ? rateLimitInfo.reset * 1000 : 0).toLocaleTimeString()}`,
        );
      }

      setError(null);
      setResult(null);
      setJobId(null);
      abortControllerRef.current = new AbortController();

      try {
        notifyStateChange("enqueued");
        const id = await enqueueMaterialJob(materialType, payload);
        setJobId(id);
        writePersistedJob({
          jobId: id,
          materialType,
          payload,
          state: "enqueued",
        });

        notifyStateChange("processing");
        writePersistedJob({
          jobId: id,
          materialType,
          payload,
          state: "processing",
        });
        const generatedResult = await waitForMaterialJobResult(id, {
          pollIntervalMs: 2000,
          timeoutMs: 5 * 60 * 1000,
          onStatusChange: (status) => {
            if (status === "processing" || status === "succeeded") {
              writePersistedJob(
                status === "processing"
                  ? { jobId: id, materialType, payload, state: "processing" }
                  : null,
              );
              notifyStateChange(status === "processing" ? "processing" : "succeeded");
            }
          },
        });

        setResult(generatedResult);
        setError(null);
        writePersistedJob(null);
        notifyStateChange("succeeded");
        return generatedResult;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro desconhecido na geração";
        setError(message);
        setResult(null);
        writePersistedJob(null);
        notifyStateChange("failed");
        throw err;
      }
    },
    [state, notifyStateChange],
  );

  /**
   * Cancela a geração em andamento (não remove o job do servidor)
   */
  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setJobId(null);
      writePersistedJob(null);
      notifyStateChange("idle");
    }
  }, [notifyStateChange]);

  return {
    state,
    error,
    result,
    jobId,
    generate,
    cancel,
    isLoading: state === "enqueued" || state === "processing",
    isRateLimited: isRateLimited(),
    rateLimitInfo: getRateLimitInfo(),
  };
}
