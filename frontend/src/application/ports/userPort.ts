import type { User } from "../../domain/entities/user";
import type { Profile } from "../../domain/enums/profile";
import type { PaginatedResult, PaginationParams } from "./pagination";

export interface CreateUserDTO {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  profile: Profile;
  municipalityId: string;
  schoolId?: string;
  schoolName?: string;
  authorizedDisciplines?: string[];
  provisionalPassword?: string;
}

export interface CreateUserResult {
  user: User;
  provisionalPassword: string;
}

export interface UpdateUserDTO {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  municipalityId?: string;
  authorizedDisciplines?: string[];
}

export interface ListUsersFilters {
  municipalityId?: string;
  profile?: Profile;
  search?: string;
  active?: boolean;
}

export interface UserPort {
  createUser(data: CreateUserDTO): Promise<CreateUserResult>;
  listUsers(filters?: ListUsersFilters, pagination?: PaginationParams): Promise<PaginatedResult<User>>;
  updateUser(data: UpdateUserDTO): Promise<User>;
  deactivateUser(userId: string, activate?: boolean): Promise<void>;
  getUserById(userId: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
}
