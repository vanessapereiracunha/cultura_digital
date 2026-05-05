import type { UsagePort } from "../../ports/usagePort";

export class SetUserMonthlyLimitUseCase {
  private usagePort: UsagePort;

  constructor(usagePort: UsagePort) {
    this.usagePort = usagePort;
  }

  async setLimit(userId: string, limit: number): Promise<void> {
    if (limit < 0) {
      throw new Error("O limite não pode ser negativo.");
    }
    return this.usagePort.setUserLimit(userId, limit);
  }
}