import type { UpdateUnitDTO, UnitPort } from '../../ports/unitPort';
import type { Unit } from '../../../domain/entities';

export async function updateUnitUseCase(
  unitRepository: UnitPort,
  id: string,
  data: UpdateUnitDTO
): Promise<Unit> {
  const unit = await unitRepository.getById(id);

  if (!unit) {
    throw new Error('Unidade não encontrada');
  }

  if (data.tema !== undefined && !data.tema.trim()) {
    throw new Error('Tema não pode ser vazio');
  }

  return await unitRepository.update(id, data);
}