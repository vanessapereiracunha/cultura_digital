import type { GlobalLimitConfig, UsagePort } from "../../ports/usagePort";

export class GetGlobalMonthlyLimitUseCase {
  private usagePort: UsagePort;

  constructor(usagePort: UsagePort) {
    this.usagePort = usagePort;
  }

  async getGlobalLimit(): Promise<GlobalLimitConfig> {
    return this.usagePort.getGlobalLimitConfig();
  }
}