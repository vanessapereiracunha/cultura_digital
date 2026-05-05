import type { UserPort, ListUsersFilters } from "../../ports/userPort";
import type { User } from "../../../domain/entities/user";
import type { PaginatedResult, PaginationParams } from "../../ports/pagination";

export class ListUsersUseCase {
  private userPort: UserPort;

  constructor(userPort: UserPort) {
    this.userPort = userPort;
  }

  async list(filters?: ListUsersFilters, pagination?: PaginationParams): Promise<PaginatedResult<User>> {
    return this.userPort.listUsers(filters, pagination);
  }
}