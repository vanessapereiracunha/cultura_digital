import type {
  SubjectPort,
  CreateSubjectDTO,
  UpdateSubjectDTO,
} from "../../application/ports/subjectPort";
import type { PaginationParams } from "../../application/ports/pagination";
import type { Subject } from "../../domain/entities";
import { backendRequest } from "../http/backendApiClient";

export class BackendSubjectRepository implements SubjectPort {
  async list(professorId: string, pagination?: PaginationParams) {
    const page = Math.max(pagination?.page ?? 1, 1);
    const pageSize = Math.min(Math.max(pagination?.pageSize ?? 12, 1), 100);

    const search = new URLSearchParams();
    search.set("professorId", professorId);
    search.set("page", String(page));
    search.set("pageSize", String(pageSize));

    return backendRequest<{
      items: Subject[];
      total: number;
      page: number;
      pageSize: number;
      hasNextPage: boolean;
    }>(`/subjects?${search.toString()}`);
  }

  getById(id: string): Promise<Subject | null> {
    return backendRequest<Subject>(`/subjects/${id}`).catch((error) => {
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      if (message.includes("não encontrada")) {
        return null;
      }
      throw error;
    });
  }

  create(professorId: string, data: CreateSubjectDTO): Promise<Subject> {
    return backendRequest<Subject>("/subjects", {
      method: "POST",
      body: JSON.stringify({
        professorId,
        ...data,
      }),
    });
  }

  update(id: string, data: UpdateSubjectDTO): Promise<Subject> {
    return backendRequest<Subject>(`/subjects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async delete(id: string): Promise<void> {
    await backendRequest(`/subjects/${id}`, {
      method: "DELETE",
    });
  }
}
