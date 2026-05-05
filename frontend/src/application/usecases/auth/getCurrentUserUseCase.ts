import type { AuthPort } from "../../ports/authPort";
import type { User } from "../../../domain/entities/user";

export class GetCurrentUserUseCase {
  private authPort: AuthPort;

  constructor(authPort: AuthPort) {
    this.authPort = authPort;
  }

  async getCurrentUser(): Promise<User | null> {
    return this.authPort.getCurrentUser();
  }
}
