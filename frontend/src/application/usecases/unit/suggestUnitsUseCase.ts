import type { Unit } from '../../../domain/entities';
import type { UnitPort } from '../../ports';
import type { UsagePort } from '../../ports/usagePort';

export async function suggestUnitsUseCase(
  unitRepository: UnitPort,
  usageRepository: UsagePort,
  subjectId: string,
  userId: string
): Promise<Unit[]> {
  if (!subjectId?.trim()) {
    throw new Error('Disciplina é obrigatória para sugerir unidades');
  }

  if (!userId) {
    throw new Error('Usuário não identificado');
  }

  const usage = await usageRepository.getUserUsage(userId);
  const costs = await usageRepository.getMaterialCosts();
  const cost = costs.unidade;

  if (usage.used + cost > usage.limit) {
    throw new Error(`Limite de gerações excedido. Custo: ${cost}, Disponível: ${usage.limit - usage.used}`);
  }

  if (usage.typeLimits && usage.typeLimits.unidade !== undefined && usage.typeLimits.unidade > 0) {
    if (usage.details.unidade >= usage.typeLimits.unidade) {
      throw new Error(`Limite específico de gerações de Unidades excedido (${usage.details.unidade}/${usage.typeLimits.unidade}).`);
    }
  }

  const units = await unitRepository.suggestByAI(subjectId);

  if (units.length > 0) {
    await usageRepository.logGeneration(userId, 'unidade');
  }

  return units;
}
