import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ListUsersUseCase } from '@/application/usecases/user/listUsersUseCase';
import type { UserPort } from '@/application/ports/userPort';
import type { User } from '@/domain/entities/user';
import { Profile } from '@/domain/enums/profile';
import type { PaginatedResult } from '@/application/ports/pagination';

function buildUser(overrides: Partial<User>): User {
  return {
    id: 'user-1',
    name: 'Professor 1',
    email: 'prof1@teste.com',
    phone: undefined,
    address: undefined,
    profile: Profile.PROFESSOR,
    municipalityId: 'mun-1',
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

describe('ListUsersUseCase', () => {
  let userPort: UserPort;
  let listUsersUseCase: ListUsersUseCase;

  beforeEach(() => {
    userPort = {
      createUser: vi.fn(),
      listUsers: vi.fn(),
      updateUser: vi.fn(),
      deactivateUser: vi.fn(),
      getUserById: vi.fn(),
      getUserByEmail: vi.fn(),
    };
    listUsersUseCase = new ListUsersUseCase(userPort);
  });

  describe('US-ADM02 - Listar Usuários', () => {
    it('deve listar todos os usuários sem filtros', async () => {
       
      const mockUsers: User[] = [
        buildUser({}),
        buildUser({
          id: 'user-2',
          name: 'Gestor 1',
          email: 'gestor1@teste.com',
          profile: Profile.MANAGER,
          municipalityId: 'mun-2',
        }),
      ];

      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult(mockUsers));

       
      const result = await listUsersUseCase.list();

       
      expect(userPort.listUsers).toHaveBeenCalledWith(undefined, undefined);
      expect(result.items).toEqual(mockUsers);
      expect(result.items.length).toBe(2);
    });

    it('deve filtrar usuários por perfil', async () => {
       
      const mockProfessors: User[] = [
        buildUser({}),
      ];

      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult(mockProfessors));

       
      const result = await listUsersUseCase.list({ profile: Profile.PROFESSOR });

       
      expect(userPort.listUsers).toHaveBeenCalledWith({ profile: Profile.PROFESSOR }, undefined);
      expect(result.items).toEqual(mockProfessors);
      expect(result.items.every((u) => u.profile === Profile.PROFESSOR)).toBe(true);
    });

    it('deve filtrar usuários por município', async () => {
       
      const municipalityId = 'mun-123';
      const mockUsers: User[] = [
        buildUser({ municipalityId }),
      ];

      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult(mockUsers));

       
      const result = await listUsersUseCase.list({ municipalityId });

       
      expect(userPort.listUsers).toHaveBeenCalledWith({ municipalityId }, undefined);
      expect(result.items).toEqual(mockUsers);
      expect(result.items.every((u) => u.municipalityId === municipalityId)).toBe(true);
    });

    it('deve filtrar por perfil e município simultaneamente', async () => {
       
      const filters = {
        profile: Profile.MANAGER,
        municipalityId: 'mun-456',
      };

      const mockUsers: User[] = [
        buildUser({
          name: 'Gestor 1',
          email: 'gestor1@teste.com',
          profile: Profile.MANAGER,
          municipalityId: 'mun-456',
        }),
      ];

      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult(mockUsers));

       
      const result = await listUsersUseCase.list(filters);

       
      expect(userPort.listUsers).toHaveBeenCalledWith(filters, undefined);
      expect(result.items).toEqual(mockUsers);
    });

    it('deve filtrar usuários por busca', async () => {
       
      const filters = {
        search: 'prof',
      };

      const mockUsers: User[] = [
        buildUser({}),
      ];

      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult(mockUsers));

       
      const result = await listUsersUseCase.list(filters);

       
      expect(userPort.listUsers).toHaveBeenCalledWith(filters, undefined);
      expect(result.items).toEqual(mockUsers);
    });

    it('deve retornar array vazio quando não houver usuários', async () => {
       
      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult([]));

       
      const result = await listUsersUseCase.list();

       
      expect(result.items).toEqual([]);
      expect(result.items.length).toBe(0);
    });

    it('deve propagar erro quando listagem falhar', async () => {
       
      const error = new Error('Erro ao listar usuários');
      vi.mocked(userPort.listUsers).mockRejectedValue(error);

       
      await expect(listUsersUseCase.list()).rejects.toThrow('Erro ao listar usuários');
    });
  });
});