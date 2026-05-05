import type { UserPort, UpdateUserDTO } from "../../ports/userPort";
import type { User } from "../../../domain/entities/user";
import { Profile } from "../../../domain/enums/profile";

export class UpdateUserUseCase {
  private userPort: UserPort;

  constructor(userPort: UserPort) {
    this.userPort = userPort;
  }

  async update(data: UpdateUserDTO): Promise<User> {
    const existingUser = await this.userPort.getUserById(data.id);
    if (!existingUser) {
      throw new Error("Usuário não encontrado");
    }

    if (data.email && data.email.trim().toLowerCase() !== existingUser.email.toLowerCase()) {
      const existingByEmail = await this.userPort.getUserByEmail(
        data.email.trim().toLowerCase()
      );

      if (existingByEmail && existingByEmail.id !== existingUser.id) {
        throw new Error("Já existe um usuário com este email");
      }
    }

    if (
      existingUser.profile === Profile.MANAGER &&
      data.municipalityId &&
      data.municipalityId !== existingUser.municipalityId
    ) {
      const existingManagers = await this.userPort.listUsers({
        profile: Profile.MANAGER,
        municipalityId: data.municipalityId,
      });

      if (existingManagers.items.some((manager) => manager.id !== existingUser.id)) {
        throw new Error("Este município já possui um gestor cadastrado");
      }
    }

    if (
      existingUser.profile === Profile.PROFESSOR &&
      data.authorizedDisciplines !== undefined &&
      data.authorizedDisciplines.length === 0
    ) {
      throw new Error("Informe ao menos uma disciplina autorizada para o professor");
    }

    return this.userPort.updateUser(data);
  }
}