import type { AuthPort } from "../../ports/authPort";
import type { User } from "../../../domain/entities/user";

export class SignInUseCase {
  private authPort: AuthPort;

  constructor(authPort: AuthPort) {
    this.authPort = authPort;
  }

  async signIn(email: string, password: string): Promise<User> {
    return this.authPort.signIn(email, password);
  }
}