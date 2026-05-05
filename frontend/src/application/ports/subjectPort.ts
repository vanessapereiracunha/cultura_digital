import type { Subject } from '../../domain/entities';
import type { PaginatedResult, PaginationParams } from './pagination';

export interface CreateSubjectDTO {
  nome: string;
  area_ensino: string;
  serie: string;
  descricao?: string;
}

export interface UpdateSubjectDTO {
  nome?: string;
  area_ensino?: string;
  serie?: string;
  descricao?: string;
}

export interface SubjectPort {
  list(professorId: string, pagination?: PaginationParams): Promise<PaginatedResult<Subject>>;
  getById(id: string): Promise<Subject | null>;
  create(professorId: string, data: CreateSubjectDTO): Promise<Subject>;
  update(id: string, data: UpdateSubjectDTO): Promise<Subject>;
  delete(id: string): Promise<void>;
}