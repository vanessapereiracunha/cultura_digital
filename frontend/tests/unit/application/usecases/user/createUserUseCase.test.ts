import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CreateUserUseCase } from '@/application/usecases/user/createUserUseCase';
import type { UserPort, CreateUserDTO, CreateUserResult } from '@/application/ports/userPort';
import { Profile } from '@/domain/enums/profile';
import type { User } from '@/domain/entities/user';
import type { PaginatedResult } from '@/application/ports/pagination';

function buildAuthorizedDisciplines(names: string[] = []) {
  return names.map((name) => ({ name }));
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

describe('CreateUserUseCase', () => {
  let userPort: UserPort;
  let createUserUseCase: CreateUserUseCase;

  beforeEach(() => {
    userPort = {
      createUser: vi.fn(),
      listUsers: vi.fn(),
      updateUser: vi.fn(),
      deactivateUser: vi.fn(),
      getUserById: vi.fn(),
      getUserByEmail: vi.fn(),
    };
    createUserUseCase = new CreateUserUseCase(userPort);
  });

  describe('US-ADM01 - Criar Usuário', () => {
    it('deve criar usuário com dados válidos', async () => {
       
      const createData: CreateUserDTO = {
        name: 'Professor Teste',
        email: 'professor@teste.com',
        phone: '(11) 98765-4321',
        address: 'Rua Teste, 123',
        profile: Profile.PROFESSOR,
        municipalityId: 'mun-123',
        authorizedDisciplines: ['Matemática'],
      };

      const mockResult: CreateUserResult = {
        user: {
          id: 'user-123',
          name: createData.name,
          email: createData.email,
          phone: createData.phone,
          address: createData.address,
          profile: createData.profile,
          municipalityId: createData.municipalityId,
          active: true,
          mustChangePassword: true,
          authorizedDisciplines: buildAuthorizedDisciplines(['Matemática']),
        },
        provisionalPassword: 'TempPass123!',
      };

      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);
      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult([]));
      vi.mocked(userPort.createUser).mockResolvedValue(mockResult);

       
      const result = await createUserUseCase.create(createData);

       
      expect(userPort.createUser).toHaveBeenCalledWith(createData);
      expect(result.user).toEqual(mockResult.user);
      expect(result.provisionalPassword).toBe('TempPass123!');
      expect(result.user.mustChangePassword).toBe(true);
      expect(result.user.active).toBe(true);
    });

    it('deve criar usuário sem telefone e endereço', async () => {
       
      const createData: CreateUserDTO = {
        name: 'Gestor Teste',
        email: 'gestor@teste.com',
        profile: Profile.MANAGER,
        municipalityId: 'mun-456',
      };

      const mockResult: CreateUserResult = {
        user: {
          id: 'user-456',
          name: createData.name,
          email: createData.email,
          profile: createData.profile,
          municipalityId: createData.municipalityId,
          active: true,
          mustChangePassword: true,
          authorizedDisciplines: buildAuthorizedDisciplines(),
        },
        provisionalPassword: 'AnotherPass456!',
      };

      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);
      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult([]));
      vi.mocked(userPort.createUser).mockResolvedValue(mockResult);

       
      const result = await createUserUseCase.create(createData);

       
      expect(result.user.phone).toBeUndefined();
      expect(result.user.address).toBeUndefined();
      expect(result.provisionalPassword).toBeDefined();
    });

    it('deve gerar senha provisória automaticamente', async () => {
       
      const createData: CreateUserDTO = {
        name: 'Professor Teste',
        email: 'professor@teste.com',
        profile: Profile.PROFESSOR,
        municipalityId: 'mun-789',
        authorizedDisciplines: ['Ciências'],
      };

      const mockResult: CreateUserResult = {
        user: {
          id: 'user-789',
          name: createData.name,
          email: createData.email,
          profile: createData.profile,
          municipalityId: createData.municipalityId,
          active: true,
          mustChangePassword: true,
          authorizedDisciplines: buildAuthorizedDisciplines(['Ciências']),
        },
        provisionalPassword: 'GeneratedPass789!',
      };

      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);
      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult([]));
      vi.mocked(userPort.createUser).mockResolvedValue(mockResult);

       
      const result = await createUserUseCase.create(createData);

       
      expect(result.provisionalPassword).toBeDefined();
      expect(result.provisionalPassword.length).toBeGreaterThan(0);
    });

    it('deve bloquear criação de usuário IPAAGS', async () => {
       
      const createData: CreateUserDTO = {
        name: 'IPAAGS Teste',
        email: 'ipaags@teste.com',
        profile: Profile.IPAAGS,
        municipalityId: 'mun-789',
      };

       
      await expect(createUserUseCase.create(createData)).rejects.toThrow(
        'Não é permitido criar usuários IPAAGS pelo painel'
      );
    });

    it('deve bloquear criação de PROFESSOR sem disciplinas', async () => {
      const createData: CreateUserDTO = {
        name: 'Professor Teste',
        email: 'professor@teste.com',
        profile: Profile.PROFESSOR,
        municipalityId: 'mun-123',
        authorizedDisciplines: [],
      };

      await expect(createUserUseCase.create(createData)).rejects.toThrow(
        'Informe ao menos uma disciplina autorizada para o professor'
      );
    });

    it('deve bloquear criação com email duplicado', async () => {
      const createData: CreateUserDTO = {
        name: 'Professor Teste',
        email: 'duplicado@teste.com',
        profile: Profile.PROFESSOR,
        municipalityId: 'mun-123',
        authorizedDisciplines: ['Matemática'],
      };

      vi.mocked(userPort.getUserByEmail).mockResolvedValue({
        id: 'user-dup',
        name: 'Duplicado',
        email: 'duplicado@teste.com',
        profile: Profile.PROFESSOR,
        municipalityId: 'mun-999',
        active: true,
        mustChangePassword: false,
        authorizedDisciplines: buildAuthorizedDisciplines(),
      });

      await expect(createUserUseCase.create(createData)).rejects.toThrow(
        'Já existe um usuário com este email'
      );
    });

    it('deve bloquear criação de gestor em município já associado', async () => {
      const createData: CreateUserDTO = {
        name: 'Gestor Teste',
        email: 'gestor@teste.com',
        profile: Profile.MANAGER,
        municipalityId: 'mun-123',
      };

      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);
      vi.mocked(userPort.listUsers).mockResolvedValue(buildPaginatedResult([
        {
          id: 'gestor-existente',
          name: 'Gestor Existente',
          email: 'existente@teste.com',
          profile: Profile.MANAGER,
          municipalityId: 'mun-123',
          active: true,
          mustChangePassword: false,
          authorizedDisciplines: buildAuthorizedDisciplines(),
        },
      ]));

      await expect(createUserUseCase.create(createData)).rejects.toThrow(
        'Este município já possui um gestor cadastrado'
      );
    });

    it('deve propagar erro quando criação falhar', async () => {
       
      const createData: CreateUserDTO = {
        name: 'Professor Teste',
        email: 'duplicado@teste.com',
        profile: Profile.PROFESSOR,
        municipalityId: 'mun-123',
        authorizedDisciplines: ['Matemática'],
      };

      const error = new Error('Email já cadastrado');
      vi.mocked(userPort.getUserByEmail).mockResolvedValue(null);
      vi.mocked(userPort.createUser).mockRejectedValue(error);

       
      await expect(createUserUseCase.create(createData)).rejects.toThrow('Email já cadastrado');
    });
  });
});