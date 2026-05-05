import type { AuthPort } from "../../ports/authPort";

export class ObserveAuthStateUseCase {
  private authPort: AuthPort;

  constructor(authPort: AuthPort) {
    this.authPort = authPort;
  }

  observe(callback: (isAuthenticated: boolean) => void): () => void {
    if (!this.authPort.onAuthStateChange) {
      throw new Error("Auth state observation is not supported by the configured AuthPort.");
    }

    return this.authPort.onAuthStateChange(callback);
  }
}
