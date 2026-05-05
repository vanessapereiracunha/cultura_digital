import type { AuthPort } from "../../ports/authPort";

export class ClearProvisionalPasswordFlagUseCase {
  private authPort: AuthPort;

  constructor(authPort: AuthPort) {
    this.authPort = authPort;
  }

  async clear(userId: string): Promise<void> {
    if (!this.authPort.clearProvisionalPasswordFlag) {
      throw new Error("Provisional password flag update is not supported by the configured AuthPort.");
    }

    return this.authPort.clearProvisionalPasswordFlag(userId);
  }
}
