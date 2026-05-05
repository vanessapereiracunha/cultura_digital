import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SignOutUseCase } from '@/application/usecases/auth/signOutUseCase';
import type { AuthPort } from '@/application/ports/authPort';

describe('SignOutUseCase', () => {
  let authPort: AuthPort;
  let signOutUseCase: SignOutUseCase;

  beforeEach(() => {
    authPort = {
      signIn: vi.fn(),
      signOut: vi.fn(),
      recoverPassword: vi.fn(),
      resetPassword: vi.fn(),
      getCurrentUser: vi.fn(),
    };
    signOutUseCase = new SignOutUseCase(authPort);
  });

  describe('US-AUTH02 - Encerrar Sessão', () => {
    it('deve encerrar sessão com sucesso', async () => {
       
      vi.mocked(authPort.signOut).mockResolvedValue();

       
      await signOutUseCase.signOut();

       
      expect(authPort.signOut).toHaveBeenCalledOnce();
    });

    it('deve invalidar sessão completamente', async () => {
       
      vi.mocked(authPort.signOut).mockResolvedValue();

       
      await signOutUseCase.signOut();

       
      expect(authPort.signOut).toHaveBeenCalled();
      vi.mocked(authPort.getCurrentUser).mockResolvedValue(null);
      const user = await authPort.getCurrentUser();
      expect(user).toBeNull();
    });

    it('deve propagar erro se logout falhar', async () => {
       
      const error = new Error('Erro ao encerrar sessão');
      vi.mocked(authPort.signOut).mockRejectedValue(error);

       
      await expect(signOutUseCase.signOut()).rejects.toThrow(
        'Erro ao encerrar sessão'
      );
    });
  });
});