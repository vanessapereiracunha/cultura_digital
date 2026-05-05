import type { AuthPort } from "../../ports/authPort";

export class RecoverPasswordUseCase {
  private authPort: AuthPort;

  constructor(authPort: AuthPort) {
    this.authPort = authPort;
  }

  async recover(email: string): Promise<void> {
    return this.authPort.recoverPassword(email);
  }
}