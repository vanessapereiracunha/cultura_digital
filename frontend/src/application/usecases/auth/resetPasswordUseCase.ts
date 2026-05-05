import type { AuthPort } from "../../ports/authPort";

export class ResetPasswordUseCase {
  private authPort: AuthPort;

  constructor(authPort: AuthPort) {
    this.authPort = authPort;
  }

  async resetPassword(newPassword: string): Promise<void> {
    return this.authPort.resetPassword(newPassword);
  }
}
