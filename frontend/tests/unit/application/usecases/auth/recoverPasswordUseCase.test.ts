import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RecoverPasswordUseCase } from '@/application/usecases/auth/recoverPasswordUseCase';
import type { AuthPort } from '@/application/ports/authPort';

describe('RecoverPasswordUseCase', () => {
  let authPort: AuthPort;
  let recoverPasswordUseCase: RecoverPasswordUseCase;

  beforeEach(() => {
    authPort = {
      signIn: vi.fn(),
      signOut: vi.fn(),
      recoverPassword: vi.fn(),
      resetPassword: vi.fn(),
      getCurrentUser: vi.fn(),
    };
    recoverPasswordUseCase = new RecoverPasswordUseCase(authPort);
  });

  describe('US-AUTH03 - Recuperar Senha', () => {
    it('deve enviar email de recuperação com sucesso', async () => {
       
      const email = 'professor@teste.com';
      vi.mocked(authPort.recoverPassword).mockResolvedValue();

       
      await recoverPasswordUseCase.recover(email);

       
      expect(authPort.recoverPassword).toHaveBeenCalledWith(email);
      expect(authPort.recoverPassword).toHaveBeenCalledOnce();
    });

    it('deve enviar link de redefinição para email cadastrado', async () => {
       
      const validEmail = 'usuario@cadastrado.com';
      vi.mocked(authPort.recoverPassword).mockResolvedValue();

       
      await recoverPasswordUseCase.recover(validEmail);

       
      expect(authPort.recoverPassword).toHaveBeenCalledWith(validEmail);
    });

    it('deve propagar erro se email não cadastrado', async () => {
       
      const error = new Error('Email não encontrado');
      vi.mocked(authPort.recoverPassword).mockRejectedValue(error);

       
      await expect(
        recoverPasswordUseCase.recover('naocadastrado@teste.com')
      ).rejects.toThrow('Email não encontrado');
    });

    it('deve lidar com erro de envio de email', async () => {
       
      const error = new Error('Erro ao enviar email');
      vi.mocked(authPort.recoverPassword).mockRejectedValue(error);

       
      await expect(
        recoverPasswordUseCase.recover('teste@teste.com')
      ).rejects.toThrow('Erro ao enviar email');
    });
  });
});