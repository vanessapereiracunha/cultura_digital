import type { Subject } from '../../../domain/entities';
import type { SubjectPort } from '../../ports';
import type { PaginatedResult, PaginationParams } from '../../ports/pagination';

export async function listSubjectsUseCase(
  subjectRepository: SubjectPort,
  professorId: string,
  pagination?: PaginationParams,
): Promise<PaginatedResult<Subject>> {
  return await subjectRepository.list(professorId, pagination);
}