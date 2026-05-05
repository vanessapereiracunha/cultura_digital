import type { CreateUnitDTO, UnitPort } from '../../ports/unitPort';
import type { Unit } from '../../../domain/entities';

export async function createUnitUseCase(
  unitRepository: UnitPort,
  data: CreateUnitDTO
): Promise<Unit> {
  if (!data.tema?.trim()) {
    throw new Error('Tema é obrigatório');
  }

  if (!data.disciplina_id?.trim()) {
    throw new Error('Disciplina é obrigatória');
  }

  return await unitRepository.create(data);
}