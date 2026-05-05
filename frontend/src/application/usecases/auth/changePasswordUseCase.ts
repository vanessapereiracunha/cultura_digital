import type { AuthPort } from "../../ports/authPort";

export class ChangePasswordUseCase {
  private authPort: AuthPort;

  constructor(authPort: AuthPort) {
    this.authPort = authPort;
  }

  async changePassword(email: string, currentPassword: string, newPassword: string): Promise<void> {
    if (!this.authPort.changePassword) {
      throw new Error("Password change is not supported by the configured AuthPort.");
    }

    return this.authPort.changePassword(email, currentPassword, newPassword);
  }
}
