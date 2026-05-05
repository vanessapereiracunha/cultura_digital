import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SignInUseCase } from '@/application/usecases/auth/signInUseCase';
import type { AuthPort } from '@/application/ports/authPort';
import type { User } from '@/domain/entities/user';
import { Profile } from '@/domain/enums/profile';

function buildUser(overrides: Partial<User>): User {
  return {
    id: '123',
    name: 'Professor Teste',
    email: 'professor@teste.com',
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

describe('SignInUseCase', () => {
  let authPort: AuthPort;
  let signInUseCase: SignInUseCase;

  beforeEach(() => {
    authPort = {
      signIn: vi.fn(),
      signOut: vi.fn(),
      recoverPassword: vi.fn(),
      resetPassword: vi.fn(),
      getCurrentUser: vi.fn(),
    };
    signInUseCase = new SignInUseCase(authPort);
  });

  describe('US-AUTH01 - Autenticar no Sistema', () => {
    it('deve autenticar usuário com credenciais válidas', async () => {
       
      const email = 'professor@teste.com';
      const password = 'senha123';
      const mockUser: User = buildUser({ email });

      vi.mocked(authPort.signIn).mockResolvedValue(mockUser);

       
      const result = await signInUseCase.signIn(email, password);

       
      expect(authPort.signIn).toHaveBeenCalledWith(email, password);
      expect(result).toEqual(mockUser);
      expect(result.email).toBe(email);
      expect(result.profile).toBe(Profile.PROFESSOR);
    });

    it('deve identificar senha provisória no retorno', async () => {
       
      const mockUser: User = buildUser({
        name: 'Professor Novo',
        email: 'novo@teste.com',
        mustChangePassword: true,
      });

      vi.mocked(authPort.signIn).mockResolvedValue(mockUser);

       
      const result = await signInUseCase.signIn('novo@teste.com', 'temp123');

       
      expect(result.mustChangePassword).toBe(true);
    });

    it('deve lançar erro com credenciais inválidas', async () => {
       
      const error = new Error('Credenciais inválidas');
      vi.mocked(authPort.signIn).mockRejectedValue(error);

       
      await expect(
        signInUseCase.signIn('invalido@teste.com', 'senhaerrada')
      ).rejects.toThrow('Credenciais inválidas');
    });

    it('deve autenticar diferentes tipos de perfil', async () => {
      const gestorUser: User = buildUser({
        id: '456',
        name: 'Gestor Teste',
        email: 'gestor@teste.com',
        profile: Profile.MANAGER,
        municipalityId: 'mun-456',
      });

      vi.mocked(authPort.signIn).mockResolvedValue(gestorUser);

       
      const result = await signInUseCase.signIn('gestor@teste.com', 'senha123');

       
      expect(result.profile).toBe(Profile.MANAGER);
    });

    it('deve autenticar perfil IPAAGS', async () => {
       
      const ipaagsUser: User = buildUser({
        id: '789',
        name: 'Admin IPAAGS',
        email: 'admin@ipaags.com',
        profile: Profile.IPAAGS,
        municipalityId: 'ipaags-001',
      });

      vi.mocked(authPort.signIn).mockResolvedValue(ipaagsUser);

       
      const result = await signInUseCase.signIn('admin@ipaags.com', 'senha123');

       
      expect(result.profile).toBe(Profile.IPAAGS);
    });
  });
});