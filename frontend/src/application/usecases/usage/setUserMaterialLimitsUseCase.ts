import type { MaterialCosts, UsagePort } from "../../ports/usagePort";

export class SetUserMaterialLimitsUseCase {
  private usagePort: UsagePort;

  constructor(usagePort: UsagePort) {
    this.usagePort = usagePort;
  }

  async setLimits(userId: string, limits: MaterialCosts): Promise<void> {
    if (
      limits.unidade < 0 ||
      limits.plano < 0 ||
      limits.atividade < 0 ||
      limits.slide < 0
    ) {
      throw new Error("O limite não pode ser negativo.");
    }
    return this.usagePort.setUserMaterialLimits(userId, limits);
  }
}