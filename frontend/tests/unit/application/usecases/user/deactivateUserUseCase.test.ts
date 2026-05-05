import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DeactivateUserUseCase } from '@/application/usecases/user/deactivateUserUseCase';
import type { UserPort } from '@/application/ports/userPort';

describe('DeactivateUserUseCase', () => {
  let userPort: UserPort;
  let deactivateUserUseCase: DeactivateUserUseCase;

  beforeEach(() => {
    userPort = {
      createUser: vi.fn(),
      listUsers: vi.fn(),
      updateUser: vi.fn(),
      deactivateUser: vi.fn(),
      getUserById: vi.fn(),
      getUserByEmail: vi.fn(),
    };
    deactivateUserUseCase = new DeactivateUserUseCase(userPort);
  });

  describe('US-ADM04 - Desativar Usuário', () => {
    it('deve desativar usuário com sucesso', async () => {
       
      const userId = 'user-123';
      vi.mocked(userPort.deactivateUser).mockResolvedValue(undefined);

       
      await deactivateUserUseCase.deactivate(userId);

       
      expect(userPort.deactivateUser).toHaveBeenCalledWith(userId);
      expect(userPort.deactivateUser).toHaveBeenCalledTimes(1);
    });

    it('deve desativar diferentes usuários', async () => {
       
      const userId1 = 'user-456';
      const userId2 = 'user-789';
      vi.mocked(userPort.deactivateUser).mockResolvedValue(undefined);

       
      await deactivateUserUseCase.deactivate(userId1);
      await deactivateUserUseCase.deactivate(userId2);

       
      expect(userPort.deactivateUser).toHaveBeenCalledWith(userId1);
      expect(userPort.deactivateUser).toHaveBeenCalledWith(userId2);
      expect(userPort.deactivateUser).toHaveBeenCalledTimes(2);
    });

    it('deve propagar erro quando desativação falhar', async () => {
       
      const userId = 'user-inexistente';
      const error = new Error('Usuário não encontrado');
      vi.mocked(userPort.deactivateUser).mockRejectedValue(error);

       
      await expect(deactivateUserUseCase.deactivate(userId)).rejects.toThrow('Usuário não encontrado');
    });

    it('deve propagar erro quando usuário já está inativo', async () => {
       
      const userId = 'user-inativo';
      const error = new Error('Usuário já está inativo');
      vi.mocked(userPort.deactivateUser).mockRejectedValue(error);

       
      await expect(deactivateUserUseCase.deactivate(userId)).rejects.toThrow('Usuário já está inativo');
    });

    it('deve desativar usuário e não retornar valor', async () => {
       
      const userId = 'user-999';
      vi.mocked(userPort.deactivateUser).mockResolvedValue(undefined);

       
      const result = await deactivateUserUseCase.deactivate(userId);

       
      expect(result).toBeUndefined();
    });
  });
});