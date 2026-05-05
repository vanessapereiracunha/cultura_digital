import type { UserPort } from "../../ports/userPort";

export class DeactivateUserUseCase {
  private userPort: UserPort;

  constructor(userPort: UserPort) {
    this.userPort = userPort;
  }

  async deactivate(userId: string): Promise<void> {
    return this.userPort.deactivateUser(userId);
  }
}