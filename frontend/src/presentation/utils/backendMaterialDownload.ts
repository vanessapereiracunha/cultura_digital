import { supabaseClient } from "../../infrastructure/http/supabaseClient";

function getApiRootUrl(): string {
  const env = import.meta.env as Record<string, string | undefined>;
  const base = (env.VITE_API_URL || "").trim();
  if (!base) {
    throw new Error("API não configurada. Defina VITE_API_URL.");
  }
  const noSlash = base.endsWith("/") ? base.slice(0, -1) : base;
  const apiRoot = noSlash.endsWith("/api") ? noSlash : `${noSlash}/api`;
  const parsed = new URL(apiRoot);
  const isLocalHttp = parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname);
  if (parsed.protocol !== "https:" && !isLocalHttp) {
    throw new Error("Configuração de API insegura. Use HTTPS.");
  }
  return apiRoot;
}

function sanitizeFilename(rawFilename: string): string {
  const cleaned = rawFilename
    .replace(/[\\/\r\n\t]/g, "_")
    .replace(/[^a-zA-Z0-9._\-\s]/g, "")
    .trim();

  if (!cleaned) {
    return "material.pdf";
  }

  return cleaned.slice(0, 120);
}

async function downloadFromBackend(path: string, fallbackFilename: string): Promise<void> {
  const sessionResult = await supabaseClient.auth.getSession();
  const token = sessionResult.data.session?.access_token;

  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${getApiRootUrl()}${path}`, {
    method: "GET",
    cache: "no-store",
    credentials: "omit",
    headers,
    referrerPolicy: "no-referrer",
  });

  if (!response.ok) {
    throw new Error(`Falha ao baixar material: HTTP ${response.status}`);
  }

  const blob = await response.blob();
  const contentDisposition = response.headers.get("content-disposition") || "";
  const nameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  const filename = sanitizeFilename(nameMatch?.[1] || fallbackFilename);

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export async function downloadPlan(planId: string): Promise<void> {
  await downloadFromBackend(`/v1/materials/lesson-plan/${planId}/download`, `plano_aula_${planId}.pdf`);
}

export async function downloadActivity(activityId: string): Promise<void> {
  await downloadFromBackend(`/v1/materials/activity/${activityId}/download`, `atividade_${activityId}.pdf`);
}

export async function downloadSlidesPdf(slideId: string): Promise<void> {
  await downloadFromBackend(`/v1/materials/slides/${slideId}/download/pdf`, `slides-${slideId}.pdf`);
}

export async function downloadSlidesPptx(slideId: string): Promise<void> {
  await downloadFromBackend(
    `/v1/materials/slides/${slideId}/download/pptx`,
    `slides-${slideId}.pptx`,
  );
}
