import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AtividadeAvaliativa,
  MaterialStatus,
  MaterialsBundle,
  MaterialsPort,
  PlanoDeAula,
  Slide,
} from "../../application/ports/materialsPort";
import type { ActivityContent, LessonPlanContent } from "../../domain/entities/materials";
import { unwrapApiData } from "../http/aiApiClient";
import {
  clearPendingMaterialJob,
  enqueueMaterialJob,
  savePendingMaterialJob,
  waitForMaterialJobResult,
} from "../http/materialJobsClient";

function getEnvValue(name: string): string | undefined {
  const env = import.meta.env as Record<string, string | undefined>;
  const value = env[name];
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function trimTrailingSlash(value: string): string {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

function getApiRootUrl(): string {
  const url = getEnvValue("VITE_API_URL");
  if (!url) {
    throw new Error("API não configurada. Defina VITE_API_URL.");
  }
  const root = trimTrailingSlash(url);
  const apiRoot = root.endsWith("/api") ? root : `${root}/api`;

  const parsed = new URL(apiRoot);
  const isLocalHttp = parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname);
  if (parsed.protocol !== "https:" && !isLocalHttp) {
    throw new Error("Configuração de API insegura. Use HTTPS.");
  }

  return apiRoot;
}

async function requestApi<T>(
  path: string,
  method: string,
  authToken?: string,
  body?: unknown,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  const apiKey = getEnvValue("VITE_API_KEY");
  if (apiKey) {
    headers["x-api-key"] = apiKey;
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${getApiRootUrl()}${path}`, {
    method,
    cache: "no-store",
    credentials: "omit",
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    referrerPolicy: "no-referrer",
  });

  let parsed: unknown = null;
  try {
    parsed = await response.json();
  } catch {
    parsed = null;
  }

  if (!response.ok) {
    const message =
      typeof parsed === "object" && parsed
        ? ((parsed as { detail?: string }).detail ||
            (parsed as { message?: string }).message ||
            `HTTP ${response.status}`)
        : `HTTP ${response.status}`;
    throw new Error(`Falha na API de materiais: ${message}`);
  }

  return parsed as T;
}

function mapPlano(unitId: string, raw: unknown): PlanoDeAula | null {
  const data = unwrapApiData(raw) as {
    id?: string;
    status?: MaterialStatus;
    updatedAt?: string;
    updated_at?: string;
    conteudo?: LessonPlanContent;
  };
  if (!data?.id || !data?.conteudo) {
    return null;
  }

  return {
    id: data.id,
    unidadeId: unitId,
    updatedAt: data.updatedAt ?? data.updated_at,
    conteudo: data.conteudo,
    dataGeracao: new Date().toISOString(),
    status: data.status ?? "andamento",
  };
}

function mapAtividade(unitId: string, raw: unknown): AtividadeAvaliativa | null {
  const data = unwrapApiData(raw) as {
    id?: string;
    status?: MaterialStatus;
    updatedAt?: string;
    updated_at?: string;
    content?: ActivityContent;
  };
  if (!data?.id || !data?.content) {
    return null;
  }

  return {
    id: data.id,
    unidadeId: unitId,
    updatedAt: data.updatedAt ?? data.updated_at,
    conteudo: data.content,
    dataGeracao: new Date().toISOString(),
    status: data.status ?? "andamento",
  };
}

function mapSlide(unitId: string, raw: unknown): Slide | null {
  const data = unwrapApiData(raw) as {
    id?: string;
    status?: MaterialStatus;
    updatedAt?: string;
    updated_at?: string;
    title?: string;
    pptx_url?: string;
    pdf_url?: string;
    edit_url?: string;
    presentation_id?: string;
  };
  if (!data?.id) {
    return null;
  }

  return {
    id: data.id,
    unidadeId: unitId,
    updatedAt: data.updatedAt ?? data.updated_at,
    title: data.title,
    pptxUrl: data.pptx_url,
    pdfUrl: data.pdf_url,
    editUrl: data.edit_url,
    presentationId: data.presentation_id,
    dataGeracao: new Date().toISOString(),
    status: data.status ?? "andamento",
  };
}

export class MaterialsRepository implements MaterialsPort {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  private async getAuthToken(): Promise<string | undefined> {
    const sessionResult = await this.client.auth.getSession();
    return sessionResult.data.session?.access_token;
  }

  async getMaterialsByUnit(unitId: string): Promise<MaterialsBundle> {
    const [plano, atividade, slides] = await Promise.all([
      this.getPlanoByUnit(unitId),
      this.getAtividadeByUnit(unitId),
      this.getSlideByUnit(unitId),
    ]);
    return { plano, atividade, slides };
  }

  async getPlanoByUnit(unitId: string): Promise<PlanoDeAula | null> {
    const token = await this.getAuthToken();
    const response = await requestApi<unknown>(`/v1/materials/lesson-plan/${unitId}`, "GET", token);
    return mapPlano(unitId, response);
  }

  async createPlano(unitId: string, unitName: string, serieAno: string): Promise<PlanoDeAula> {
    const jobId = await enqueueMaterialJob("lesson_plan", {
      unitId,
      unitName,
      serieAno,
      materialType: "plano",
    });
    savePendingMaterialJob(unitId, "lesson_plan", jobId);

    try {
      const response = await waitForMaterialJobResult(jobId);

      const material = mapPlano(unitId, response);
      if (!material) {
        throw new Error("Job retornou plano inválido");
      }
      return material;
    } finally {
      clearPendingMaterialJob(unitId, "lesson_plan");
    }
  }

  async updatePlano(plano: PlanoDeAula): Promise<PlanoDeAula> {
    const token = await this.getAuthToken();
    const response = await requestApi<unknown>(`/v1/materials/lesson-plan/${plano.id}`, "PUT", token, {
      ...plano.conteudo,
      status: plano.status,
      expectedUpdatedAt: plano.updatedAt,
    });

    const material = mapPlano(plano.unidadeId, response);
    if (!material) {
      throw new Error("API retornou plano inválido");
    }
    return { ...material, status: plano.status };
  }

  async deletePlano(planoId: string): Promise<void> {
    const token = await this.getAuthToken();
    await requestApi<unknown>(`/v1/materials/lesson-plan/${planoId}`, "DELETE", token);
  }

  async setPlanoStatus(planoId: string, status: MaterialStatus): Promise<void> {
    const token = await this.getAuthToken();
    await requestApi<unknown>(`/v1/materials/lesson-plan/${planoId}/status`, "PATCH", token, { status });
  }

  async getAtividadeByUnit(unitId: string): Promise<AtividadeAvaliativa | null> {
    const token = await this.getAuthToken();
    const response = await requestApi<unknown>(`/v1/materials/activity/generate/${unitId}`, "GET", token);
    return mapAtividade(unitId, response);
  }

  async createAtividade(unitId: string, unitName: string): Promise<AtividadeAvaliativa> {
    const jobId = await enqueueMaterialJob("activity", {
      unitId,
      unitName,
      materialType: "atividade",
    });
    savePendingMaterialJob(unitId, "activity", jobId);

    try {
      const response = await waitForMaterialJobResult(jobId);

      const material = mapAtividade(unitId, response);
      if (!material) {
        throw new Error("Job retornou atividade inválida");
      }
      return material;
    } finally {
      clearPendingMaterialJob(unitId, "activity");
    }
  }

  async updateAtividade(atividade: AtividadeAvaliativa): Promise<AtividadeAvaliativa> {
    const token = await this.getAuthToken();
    const response = await requestApi<unknown>(`/v1/materials/activity/${atividade.id}`, "PUT", token, {
      ...atividade.conteudo,
      status: atividade.status,
      expectedUpdatedAt: atividade.updatedAt,
    });

    const material = mapAtividade(atividade.unidadeId, response);
    if (!material) {
      throw new Error("API retornou atividade inválida");
    }
    return { ...material, status: atividade.status };
  }

  async deleteAtividade(atividadeId: string): Promise<void> {
    const token = await this.getAuthToken();
    await requestApi<unknown>(`/v1/materials/activity/${atividadeId}`, "DELETE", token);
  }

  async setAtividadeStatus(atividadeId: string, status: MaterialStatus): Promise<void> {
    const token = await this.getAuthToken();
    await requestApi<unknown>(`/v1/materials/activity/${atividadeId}/status`, "PATCH", token, { status });
  }

  async getSlideByUnit(unitId: string): Promise<Slide | null> {
    const token = await this.getAuthToken();
    const response = await requestApi<unknown>(`/v1/materials/slides/generate/${unitId}`, "GET", token);
    return mapSlide(unitId, response);
  }

  async createSlide(unitId: string, unitName: string): Promise<Slide> {
    const jobId = await enqueueMaterialJob("slides", {
      unitId,
      unitName,
      materialType: "slide",
    });
    savePendingMaterialJob(unitId, "slides", jobId);

    try {
      const response = await waitForMaterialJobResult(jobId);

      const material = mapSlide(unitId, response);
      if (!material) {
        throw new Error("Job retornou slide inválido");
      }
      return material;
    } finally {
      clearPendingMaterialJob(unitId, "slides");
    }
  }

  async updateSlide(slide: Slide): Promise<Slide> {
    const token = await this.getAuthToken();
    const response = await requestApi<unknown>(`/v1/materials/slides/${slide.id}`, "PUT", token, {
      title: slide.title || "",
      pptxUrl: slide.pptxUrl || "",
      pdfUrl: slide.pdfUrl || "",
      editUrl: slide.editUrl || "",
      presentationId: slide.presentationId || "",
      status: slide.status,
      expectedUpdatedAt: slide.updatedAt,
    });

    const material = mapSlide(slide.unidadeId, response);
    if (!material) {
      throw new Error("API retornou slide inválido");
    }
    return { ...material, status: slide.status };
  }

  async deleteSlide(slideId: string): Promise<void> {
    const token = await this.getAuthToken();
    await requestApi<unknown>(`/v1/materials/slides/${slideId}`, "DELETE", token);
  }

  async setSlideStatus(slideId: string, status: MaterialStatus): Promise<void> {
    const token = await this.getAuthToken();
    await requestApi<unknown>(`/v1/materials/slides/${slideId}/status`, "PATCH", token, { status });
  }
}
