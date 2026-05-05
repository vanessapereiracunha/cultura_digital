import type { UserPort, CreateUserDTO, CreateUserResult } from "../../ports/userPort";
import { Profile } from "../../../domain/enums/profile";

export class CreateUserUseCase {
  private userPort: UserPort;

  constructor(userPort: UserPort) {
    this.userPort = userPort;
  }

  async create(data: CreateUserDTO): Promise<CreateUserResult> {
    if (data.profile === Profile.IPAAGS) {
      throw new Error("Não é permitido criar usuários IPAAGS pelo painel");
    }

    if (data.profile === Profile.PROFESSOR && (data.authorizedDisciplines?.length ?? 0) === 0) {
      throw new Error("Informe ao menos uma disciplina autorizada para o professor");
    }

    const normalizedEmail = data.email.trim().toLowerCase();
    const existingByEmail = await this.userPort.getUserByEmail(normalizedEmail);
    if (existingByEmail) {
      throw new Error("Já existe um usuário com este email");
    }

    if (data.profile === Profile.MANAGER) {
      const existingManagers = await this.userPort.listUsers({
        profile: Profile.MANAGER,
        municipalityId: data.municipalityId,
      });

      if (existingManagers.items.length > 0) {
        throw new Error("Este município já possui um gestor cadastrado");
      }
    }
    return this.userPort.createUser(data);
  }
}