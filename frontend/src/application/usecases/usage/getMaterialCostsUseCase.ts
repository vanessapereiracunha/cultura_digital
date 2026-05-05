import type { MaterialCosts, UsagePort } from "../../ports/usagePort";

export class GetMaterialCostsUseCase {
  private usagePort: UsagePort;

  constructor(usagePort: UsagePort) {
    this.usagePort = usagePort;
  }

  async getCosts(): Promise<MaterialCosts> {
    return this.usagePort.getMaterialCosts();
  }
}