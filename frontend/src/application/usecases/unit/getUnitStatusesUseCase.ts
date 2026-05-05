import type { UnitPort, UnitStatus } from "../../ports/unitPort";

export async function getUnitStatusesUseCase(
  unitRepository: UnitPort,
  unitIds: string[],
): Promise<Record<string, UnitStatus>> {
  if (unitIds.length === 0) {
    return {};
  }

  if (!unitRepository.getUnitStatusesByIds) {
    return {};
  }

  return unitRepository.getUnitStatusesByIds(unitIds);
}
