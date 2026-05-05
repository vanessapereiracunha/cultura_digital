import type { MaterialCosts, UsagePort } from "../../ports/usagePort";

export class SetGlobalMonthlyLimitUseCase {
  private usagePort: UsagePort;

  constructor(usagePort: UsagePort) {
    this.usagePort = usagePort;
  }

  async setGlobalLimit(globalQuantity: number, typeQuantities?: MaterialCosts): Promise<void> {
    return this.usagePort.setGlobalLimit(globalQuantity, typeQuantities);
  }
}