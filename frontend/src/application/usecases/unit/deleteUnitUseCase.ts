import type { UnitPort } from '../../ports/unitPort';

export async function deleteUnitUseCase(
  unitRepository: UnitPort,
  id: string
): Promise<void> {
  const unit = await unitRepository.getById(id);

  if (!unit) {
    throw new Error('Unidade não encontrada');
  }

  await unitRepository.delete(id);
}