import type { UnitPort, CreateUnitDTO, UpdateUnitDTO } from "../../application/ports/unitPort";
import type { PaginationParams } from "../../application/ports/pagination";
import type { Unit } from "../../domain/entities";
import { backendRequest } from "../http/backendApiClient";

export class BackendUnitRepository implements UnitPort {
  async listBySubject(subjectId: string, pagination?: PaginationParams) {
    const page = Math.max(pagination?.page ?? 1, 1);
    const pageSize = Math.min(Math.max(pagination?.pageSize ?? 12, 1), 100);

    const search = new URLSearchParams();
    search.set("subjectId", subjectId);
    search.set("page", String(page));
    search.set("pageSize", String(pageSize));

    return backendRequest<{
      items: Unit[];
      total: number;
      page: number;
      pageSize: number;
      hasNextPage: boolean;
    }>(`/units?${search.toString()}`);
  }

  getById(id: string): Promise<Unit | null> {
    return backendRequest<Unit>(`/units/${id}`).catch((error) => {
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      if (message.includes("não encontrada")) {
        return null;
      }
      throw error;
    });
  }

  create(data: CreateUnitDTO): Promise<Unit> {
    return backendRequest<Unit>("/units", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  update(id: string, data: UpdateUnitDTO): Promise<Unit> {
    return backendRequest<Unit>(`/units/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async delete(id: string): Promise<void> {
    await backendRequest(`/units/${id}`, {
      method: "DELETE",
    });
  }

  suggestByAI(subjectId: string): Promise<Unit[]> {
    const search = new URLSearchParams();
    search.set("subjectId", subjectId);

    return backendRequest<Unit[]>(`/units/suggestions?${search.toString()}`, {
      method: "POST",
    });
  }

  getUnitStatusesByIds(unitIds: string[]): Promise<Record<string, "pendente" | "andamento" | "concluida">> {
    return backendRequest<Record<string, "pendente" | "andamento" | "concluida">>("/units/statuses", {
      method: "POST",
      body: JSON.stringify(unitIds),
    });
  }
}
