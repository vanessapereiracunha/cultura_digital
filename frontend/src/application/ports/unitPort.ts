import type { Unit } from '../../domain/entities';
import type { PaginatedResult, PaginationParams } from './pagination';

export type MaterialStatus = 'pendente' | 'andamento' | 'concluida';
export type UnitStatus = 'pendente' | 'andamento' | 'concluida';

export interface CreateUnitDTO {
  disciplina_id: string;
  tema: string;
  descricao?: string;
  gerado_ia?: boolean;
}

export interface UpdateUnitDTO {
  tema?: string;
  descricao?: string | null;
}

export interface UnitPort {
  listBySubject(subjectId: string, pagination?: PaginationParams): Promise<PaginatedResult<Unit>>;
  getById(id: string): Promise<Unit | null>;
  create(data: CreateUnitDTO): Promise<Unit>;
  update(id: string, data: UpdateUnitDTO): Promise<Unit>;
  delete(id: string): Promise<void>;
  suggestByAI(subjectId: string): Promise<Unit[]>;
  getUnitStatusesByIds?(unitIds: string[]): Promise<Record<string, UnitStatus>>;
}