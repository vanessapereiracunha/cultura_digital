import type { Unit } from '../../../domain/entities';
import type { UnitPort } from '../../ports';
import type { PaginatedResult, PaginationParams } from '../../ports/pagination';

export async function listUnitsUseCase(
  unitRepository: UnitPort,
  subjectId: string,
  pagination?: PaginationParams,
): Promise<PaginatedResult<Unit>> {
  return await unitRepository.listBySubject(subjectId, pagination);
}