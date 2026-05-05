import type { UsageData, UsagePort } from "../../ports/usagePort";

export class GetUserUsageUseCase {
  private usagePort: UsagePort;

  constructor(usagePort: UsagePort) {
    this.usagePort = usagePort;
  }

  async getUserUsage(userId: string): Promise<UsageData> {
    return this.usagePort.getUserUsage(userId);
  }
}