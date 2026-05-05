import type { AuthPort } from "../../ports/authPort";

export class SignOutUseCase {
  private authPort: AuthPort;

  constructor(authPort: AuthPort) {
    this.authPort = authPort;
  }

  async signOut(): Promise<void> {
    return this.authPort.signOut();
  }
}