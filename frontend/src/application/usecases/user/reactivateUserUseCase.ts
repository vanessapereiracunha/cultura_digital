import type { UserPort } from "../../ports/userPort";

export class ReactivateUserUseCase {
  private userPort: UserPort;

  constructor(userPort: UserPort) {
    this.userPort = userPort;
  }

  async reactivate(userId: string): Promise<void> {
    return this.userPort.deactivateUser(userId, true);
  }
}
