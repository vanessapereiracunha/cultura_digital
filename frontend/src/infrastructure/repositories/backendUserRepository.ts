import type {
  UserPort,
  CreateUserDTO,
  CreateUserResult,
  ListUsersFilters,
  UpdateUserDTO,
} from "../../application/ports/userPort";
import type { PaginationParams } from "../../application/ports/pagination";
import type { User } from "../../domain/entities/user";
import { supabaseClient } from "../http/supabaseClient";

type BackendSuccess<T> = {
  status: "success";
  statusCode: number;
  data: T;
};

type BackendError = {
  status: "error";
  statusCode?: number;
  error?: {
    message?: string;
  };
};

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

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizeDisciplines(values?: string[]): string[] {
  return Array.from(new Set((values ?? []).map((item) => item.trim()).filter(Boolean)));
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

export class BackendUserRepository implements UserPort {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = getApiBaseUrl();
  }

  private async getAuthToken(): Promise<string> {
    const sessionResult = await supabaseClient.auth.getSession();
    const token = sessionResult.data.session?.access_token;

    if (!token) {
      throw new Error("Sessão expirada. Faça login novamente.");
    }

    return token;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    if (!path.startsWith("/")) {
      throw new Error("Caminho da API inválido.");
    }

    const token = await this.getAuthToken();
    const headers = new Headers(init?.headers);
    headers.set("Authorization", `Bearer ${token}`);
    headers.set("Accept", "application/json");

    if (isJsonBody(init?.body) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      cache: "no-store",
      credentials: "omit",
      headers,
      referrerPolicy: "no-referrer",
    });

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
      throw new Error(parseErrorMessage(body, response.status));
    }

    const success = body as BackendSuccess<T>;
    return success.data;
  }

  async createUser(data: CreateUserDTO): Promise<CreateUserResult> {
    const response = await this.request<{ user: User; provisionalPassword: string }>("/users", {
      method: "POST",
      body: JSON.stringify({
        name: data.name,
        email: normalizeEmail(data.email),
        phone: data.phone,
        address: data.address,
        profile: data.profile,
        municipalityId: data.municipalityId,
        schoolId: data.schoolId,
        schoolName: data.schoolName,
        authorizedDisciplines: normalizeDisciplines(data.authorizedDisciplines),
        provisionalPassword: data.provisionalPassword,
      }),
    });

    return {
      user: response.user,
      provisionalPassword: response.provisionalPassword,
    };
  }

  async listUsers(filters?: ListUsersFilters, pagination?: PaginationParams) {
    const page = Math.max(pagination?.page ?? 1, 1);
    const pageSize = Math.min(Math.max(pagination?.pageSize ?? 10, 1), 100);

    const search = new URLSearchParams();
    search.set("page", String(page));
    search.set("pageSize", String(pageSize));

    if (filters?.municipalityId) {
      search.set("municipalityId", filters.municipalityId);
    }

    if (filters?.profile) {
      search.set("profile", filters.profile);
    }

    if (filters?.search?.trim()) {
      search.set("search", filters.search.trim());
    }

    if (filters?.active !== undefined) {
      search.set("active", String(filters.active));
    }

    return this.request<{
      items: User[];
      total: number;
      page: number;
      pageSize: number;
      hasNextPage: boolean;
    }>(`/users?${search.toString()}`);
  }

  async updateUser(data: UpdateUserDTO): Promise<User> {
    return this.request<User>(`/users/${data.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        name: data.name,
        email: data.email ? normalizeEmail(data.email) : undefined,
        phone: data.phone,
        address: data.address,
        municipalityId: data.municipalityId,
        authorizedDisciplines: data.authorizedDisciplines
          ? normalizeDisciplines(data.authorizedDisciplines)
          : undefined,
      }),
    });
  }

  async deactivateUser(userId: string, activate = false): Promise<void> {
    await this.request(`/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({
        active: activate,
      }),
    });
  }

  async getUserById(userId: string): Promise<User | null> {
    try {
      return await this.request<User>(`/users/${userId}`);
    } catch (error) {
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      if (message.includes("não encontrado")) {
        return null;
      }
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const normalizedEmail = normalizeEmail(email);
    const search = new URLSearchParams();
    search.set("email", normalizedEmail);

    return this.request<User | null>(`/users/lookup/by-email?${search.toString()}`);
  }
}
