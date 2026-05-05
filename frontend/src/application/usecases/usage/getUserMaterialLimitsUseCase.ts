import type { MaterialCosts, UsagePort } from "../../ports/usagePort";

export class GetUserMaterialLimitsUseCase {
  private usagePort: UsagePort;

  constructor(usagePort: UsagePort) {
    this.usagePort = usagePort;
  }

  async getUserLimits(userId: string): Promise<MaterialCosts | null> {
    return this.usagePort.getUserMaterialLimits(userId);
  }
}