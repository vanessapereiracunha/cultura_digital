import type { MaterialCosts, UsagePort } from "../../ports/usagePort";

export class SetMaterialCostUseCase {
  private usagePort: UsagePort;

  constructor(usagePort: UsagePort) {
    this.usagePort = usagePort;
  }

  async setCost(type: keyof MaterialCosts, cost: number): Promise<void> {
    if (cost < 0) {
      throw new Error("O custo não pode ser negativo.");
    }
    return this.usagePort.setMaterialCost(type, cost);
  }
}