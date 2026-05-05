import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UpdateUserUseCase } from '@/application/usecases/user/updateUserUseCase';
import type { UserPort, UpdateUserDTO } from '@/application/ports/userPort';
import type { User } from '@/domain/entities/user';
import { Profile } from '@/domain/enums/profile';
import type { PaginatedResult } from '@/application/ports/pagination';

function buildUser(overrides: Partial<User>): User {
  return {
    id: 'user-123',
    name: 'Professor Original',
    email: 'prof@teste.com',
    phone: undefined,
    address: undefined,
    profile: Profile.PROFESSOR,
    municipalityId: 'mun-123',
    active: true,
    mustChangePassword: false,
    authorizedDisciplines: [],
    ...overrides,
  };
}

function buildPaginatedResult(items: User[]): PaginatedResult<User> {
  return {
    items,
    total: items.length,
    page: 1,
    pageSize: Math.max(items.length, 1),
    hasNextPage: false,
  };
}

describe('UpdateUserUseCase', () => {
  let userPort: UserPort;
  let updateUserUseCase: UpdateUserUseCase;

  beforeEach(() => {
    userPort = {
      createUser: vi.fn(),
      listUsers: vi.fn(),
      updateUser: vi.fn(),
      deactivateUser: vi.fn(),
      getUserById: vi.fn(),
      getUserByEmail: vi.fn(),
    };
    updateUserUseCase = new UpdateUserUseCase(userPort);
  });

  describe('US-ADM03 - Atualizar Usuário', () => {
    it('deve atualizar dados do usuário', async () => {
       
      const updateData: UpdateUserDTO = {
        id: 'user-123',
        name: 'Professor Atualizado',
        email: 'prof.atualizado@teste.com',
        phone: '(11) 99999-9999',
      };

      const mockUpdatedUser: User = buildUser({
        name: updateData.name!,
        email: updateData.email!,
        phone: updateData.phone,
      });

      vi.mocked(userPort.getUserById).mockResolvedValue(buildUser({}));
      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);
      vi.mocked(userPort.updateUser).mockResolvedValue(mockUpdatedUser);

       
      const result = await updateUserUseCase.update(updateData);

       
      expect(userPort.updateUser).toHaveBeenCalledWith(updateData);
      expect(result).toEqual(mockUpdatedUser);
      expect(result.name).toBe(updateData.name);
      expect(result.email).toBe(updateData.email);
    });

    it('deve atualizar apenas campos fornecidos', async () => {
       
      const updateData: UpdateUserDTO = {
        id: 'user-456',
        phone: '(22) 98888-7777',
      };

      const mockUpdatedUser: User = buildUser({
        id: 'user-456',
        name: 'Gestor Original',
        email: 'gestor@teste.com',
        phone: updateData.phone,
        profile: Profile.MANAGER,
        municipalityId: 'mun-456',
      });

      vi.mocked(userPort.getUserById).mockResolvedValue(buildUser({
        id: 'user-456',
        name: 'Gestor Original',
        email: 'gestor@teste.com',
        profile: Profile.MANAGER,
        municipalityId: 'mun-456',
      }));
      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);
      vi.mocked(userPort.updateUser).mockResolvedValue(mockUpdatedUser);

       
      const result = await updateUserUseCase.update(updateData);

       
      expect(result.phone).toBe(updateData.phone);
      expect(result.name).toBe('Gestor Original');
      expect(result.email).toBe('gestor@teste.com'); 
    });

    it('deve atualizar município do usuário', async () => {
       
      const updateData: UpdateUserDTO = {
        id: 'user-789',
        municipalityId: 'mun-999',
      };

      const mockUpdatedUser: User = buildUser({
        id: 'user-789',
        name: 'Professor Teste',
        municipalityId: updateData.municipalityId!,
      });

      vi.mocked(userPort.getUserById).mockResolvedValue(buildUser({
        id: 'user-789',
        name: 'Professor Teste',
      }));
      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);
      vi.mocked(userPort.updateUser).mockResolvedValue(mockUpdatedUser);

       
      const result = await updateUserUseCase.update(updateData);

       
      expect(result.municipalityId).toBe('mun-999');
    });

    it('deve atualizar endereço do usuário', async () => {
       
      const updateData: UpdateUserDTO = {
        id: 'user-111',
        address: 'Rua Nova, 456',
      };

      const mockUpdatedUser: User = buildUser({
        id: 'user-111',
        name: 'Professor Teste',
        address: updateData.address,
        municipalityId: 'mun-111',
      });

      vi.mocked(userPort.getUserById).mockResolvedValue(buildUser({
        id: 'user-111',
        name: 'Professor Teste',
        municipalityId: 'mun-111',
      }));
      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);
      vi.mocked(userPort.updateUser).mockResolvedValue(mockUpdatedUser);

       
      const result = await updateUserUseCase.update(updateData);

       
      expect(result.address).toBe('Rua Nova, 456');
    });

    it('deve propagar erro quando atualização falhar', async () => {
       
      const updateData: UpdateUserDTO = {
        id: 'user-inexistente',
        name: 'Nome Atualizado',
      };

      vi.mocked(userPort.getUserById).mockResolvedValue(null);

       
      await expect(updateUserUseCase.update(updateData)).rejects.toThrow('Usuário não encontrado');
    });

    it('deve bloquear atualização com email duplicado', async () => {
      const updateData: UpdateUserDTO = {
        id: 'user-200',
        email: 'dup@teste.com',
      };

      vi.mocked(userPort.getUserById).mockResolvedValue(buildUser({
        id: 'user-200',
        name: 'Usuario Atual',
        email: 'atual@teste.com',
        municipalityId: 'mun-200',
      }));
      vi.mocked(userPort.getUserByEmail).mockResolvedValue(buildUser({
        id: 'user-201',
        name: 'Duplicado',
        email: 'dup@teste.com',
        municipalityId: 'mun-999',
      }));

      await expect(updateUserUseCase.update(updateData)).rejects.toThrow(
        'Já existe um usuário com este email'
      );
    });

    it('deve bloquear disciplina vazia para PROFESSOR', async () => {
      const updateData: UpdateUserDTO = {
        id: 'user-123',
        authorizedDisciplines: [],
      };

      vi.mocked(userPort.getUserById).mockResolvedValue(buildUser({
        id: 'user-123',
        profile: Profile.PROFESSOR,
      }));

      await expect(updateUserUseCase.update(updateData)).rejects.toThrow(
        'Informe ao menos uma disciplina autorizada para o professor'
      );
    });

    it('deve bloquear mudança de municipio para gestor quando já existe gestor', async () => {
      const updateData: UpdateUserDTO = {
        id: 'gestor-1',
        municipalityId: 'mun-300',
      };

      vi.mocked(userPort.getUserById).mockResolvedValue(buildUser({
        id: 'gestor-1',
        name: 'Gestor Atual',
        email: 'gestor@teste.com',
        profile: Profile.MANAGER,
        municipalityId: 'mun-100',
      }));
      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult([
        buildUser({
          id: 'gestor-2',
          name: 'Gestor Existente',
          email: 'existente@teste.com',
          profile: Profile.MANAGER,
          municipalityId: 'mun-300',
        }),
      ]));
      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);

      await expect(updateUserUseCase.update(updateData)).rejects.toThrow(
        'Este município já possui um gestor cadastrado'
      );
    });
  });
});