import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SupabaseAuthAdapter } from '@/infrastructure/auth/supabaseAuthAdapter';
import { backendRequest } from '@/infrastructure/http/backendApiClient';
import { AuthError } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Profile } from '@/domain/enums/profile';

vi.mock('@/infrastructure/http/backendApiClient', () => ({
  backendRequest: vi.fn(),
}));

describe('SupabaseAuthAdapter', () => {
  let supabaseClient: SupabaseClient;
  let adapter: SupabaseAuthAdapter;

  beforeEach(() => {
    supabaseClient = {
      auth: {
        signInWithPassword: vi.fn(),
        signOut: vi.fn(),
        resetPasswordForEmail: vi.fn(),
        updateUser: vi.fn(),
        getUser: vi.fn(),
        onAuthStateChange: vi.fn(),
      },
      from: vi.fn(),
    } as any;

    adapter = new SupabaseAuthAdapter(supabaseClient);
    vi.mocked(backendRequest).mockReset();
  });

  describe('signIn', () => {
    it('deve autenticar e retornar dados do usuário', async () => {
       
      const mockAuthResponse = {
        data: { user: { id: '123', email: 'professor@teste.com' } },
        error: null,
      };

      const mockUserRow = {
        id: '123',
        name: 'Professor Teste',
        email: 'professor@teste.com',
        phone: null,
        address: null,
        profile: 'professor',
        municipalityId: 'mun-123',
        active: true,
        mustChangePassword: false,
        authorizedDisciplines: [],
      };

      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue(mockAuthResponse as any);
      
      vi.mocked(backendRequest).mockResolvedValue(mockUserRow as any);

       
      const result = await adapter.signIn('professor@teste.com', 'senha123');

       
      expect(result.id).toBe('123');
      expect(result.name).toBe('Professor Teste');
      expect(result.email).toBe('professor@teste.com');
      expect(result.profile).toBe(Profile.PROFESSOR);
      expect(result.active).toBe(true);
      expect(result.mustChangePassword).toBe(false);
    });

    it('deve mapear senha_provisoria para mustChangePassword', async () => {
       
      const mockAuthResponse = {
        data: { user: { id: '456', email: 'novo@teste.com' } },
        error: null,
      };

      const mockUserRow = {
        id: '456',
        name: 'Novo Professor',
        email: 'novo@teste.com',
        phone: null,
        address: null,
        profile: 'professor',
        municipalityId: 'mun-456',
        active: true,
        mustChangePassword: true,
        authorizedDisciplines: [],
      };

      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue(mockAuthResponse as any);
      
      vi.mocked(backendRequest).mockResolvedValue(mockUserRow as any);

       
      const result = await adapter.signIn('novo@teste.com', 'temp123');

       
      expect(result.mustChangePassword).toBe(true);
    });

    it('deve traduzir erro de credenciais inválidas do Supabase', async () => {
       
      const mockError = new AuthError('Invalid login credentials', 400, 'invalid_credentials');
      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue({
        data: { user: null },
        error: mockError,
      } as any);

       
      await expect(
        adapter.signIn('invalido@teste.com', 'senhaerrada')
      ).rejects.toThrow('Email ou senha inválidos.');
    });
  });

  describe('signOut', () => {
    it('deve encerrar sessão com sucesso', async () => {
       
      vi.mocked(supabaseClient.auth.signOut).mockResolvedValue({ error: null } as any);

       
      await adapter.signOut();

       
      expect(supabaseClient.auth.signOut).toHaveBeenCalledOnce();
    });

    it('deve lançar erro se logout falhar', async () => {
       
      const mockError = new AuthError('Logout failed', 400, 'logout_failed');
      vi.mocked(supabaseClient.auth.signOut).mockResolvedValue({ error: mockError } as any);

       
      await expect(adapter.signOut()).rejects.toThrow('Logout failed');
    });
  });

  describe('recoverPassword', () => {
    it('deve enviar email de recuperação', async () => {
       
      vi.mocked(supabaseClient.auth.resetPasswordForEmail).mockResolvedValue({ 
        data: {} as any, 
        error: null 
      });

       
      await adapter.recoverPassword('usuario@teste.com');

       
      expect(supabaseClient.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'usuario@teste.com',
        expect.objectContaining({ redirectTo: expect.stringContaining('/login/reset') }),
      );
    });

    it('deve lançar erro se envio falhar', async () => {
       
      const mockError = new AuthError('Email not found', 404, 'email_not_found');
      vi.mocked(supabaseClient.auth.resetPasswordForEmail).mockResolvedValue({ 
        data: {} as any, 
        error: mockError 
      });

       
      await expect(
        adapter.recoverPassword('naoexiste@teste.com')
      ).rejects.toThrow('Email not found');
    });
  });

  describe('resetPassword e changePassword', () => {
    it('resetPassword deve chamar updateUser', async () => {
      vi.mocked(supabaseClient.auth.updateUser).mockResolvedValue({ error: null } as any);
      await adapter.resetPassword('new-pass');
      expect(supabaseClient.auth.updateUser).toHaveBeenCalledWith({ password: 'new-pass' });
    });

    it('resetPassword deve lancar erro se supabase falhar', async () => {
      vi.mocked(supabaseClient.auth.updateUser).mockResolvedValue({ error: { message: 'err' } } as any);
      await expect(adapter.resetPassword('new-pass')).rejects.toThrow('err');
    });

    it('changePassword deve lançar erro se a senha atual for incorreta', async () => {
      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue({ error: { message: 'err' } } as any);
      await expect(adapter.changePassword('test@test', 'bad', 'new')).rejects.toThrow('Senha atual incorreta');
    });

    it('changePassword deve chamar resetPassword se tudo estiver ok', async () => {
      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue({ error: null } as any);
      vi.mocked(supabaseClient.auth.updateUser).mockResolvedValue({ error: null } as any);
      
      await adapter.changePassword('test@test', 'old', 'new');
      expect(supabaseClient.auth.updateUser).toHaveBeenCalledWith({ password: 'new' });
    });
  });

  describe('clearProvisionalPasswordFlag', () => {
    it('deve chamar backend request para limpar', async () => {
      vi.mocked(backendRequest).mockResolvedValue({});
      await adapter.clearProvisionalPasswordFlag('u1');
      expect(backendRequest).toHaveBeenCalledWith('/users/u1/clear-provisional-password', { method: 'PATCH' });
    });
  });

  describe('getCurrentUser', () => {
    it('retornar null se nao tiver usuario', async () => {
      vi.mocked(supabaseClient.auth.getUser).mockResolvedValue({ data: { user: null } } as any);
      const res = await adapter.getCurrentUser();
      expect(res).toBeNull();
    });

    it('retornar null e deslogar se for inativo', async () => {
      vi.mocked(supabaseClient.auth.getUser).mockResolvedValue({ data: { user: { id: 'u1' } } } as any);
      vi.mocked(backendRequest).mockResolvedValue({ id: 'u1', active: false });
      vi.mocked(supabaseClient.auth.signOut).mockResolvedValue({} as any);

      const res = await adapter.getCurrentUser();
      expect(res).toBeNull();
      expect(supabaseClient.auth.signOut).toHaveBeenCalled();
    });

    it('retornar o usuario atual', async () => {
      vi.mocked(supabaseClient.auth.getUser).mockResolvedValue({ data: { user: { id: 'u1' } } } as any);
      vi.mocked(backendRequest).mockResolvedValue({ id: 'u1', active: true });

      const res = await adapter.getCurrentUser();
      expect(res).toEqual({ id: 'u1', active: true });
    });
  });

  describe('onAuthStateChange', () => {
    it('deve se inscrever na mudanca de estado', () => {
      const mockUnsubscribe = vi.fn();
      let capturedCallback: any;

      vi.mocked(supabaseClient.auth.onAuthStateChange).mockImplementation((cb: any) => {
        capturedCallback = cb;
        return {
          data: { subscription: { unsubscribe: mockUnsubscribe } }
        } as any;
      });

      const callback = vi.fn();
      const unsub = adapter.onAuthStateChange(callback);

      expect(supabaseClient.auth.onAuthStateChange).toHaveBeenCalled();
      
      capturedCallback('SIGNED_IN', { user: { id: '1' } });
      expect(callback).toHaveBeenCalledWith(true);

      unsub();
      expect(mockUnsubscribe).toHaveBeenCalled();
    });
  });
  describe('signIn edges e get user', () => {
    it('deve formatar mensagens que nao sao credenciais invalidas com a mensagem original', async () => {
      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue({
        data: { user: null },
        error: { message: 'Some other error' },
      } as any);

      await expect(adapter.signIn('a@b.com', 'pwd')).rejects.toThrow('Some other error');
    });

    it('deve tratar fallback no getUser se der erro nao nativo', async () => {
      const mockAuthResponse = {
        data: { user: { id: '123' } },
        error: null,
      };
      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue(mockAuthResponse as any);
      vi.mocked(backendRequest).mockRejectedValue('nao eh instance de erro');

      await expect(adapter.signIn('a@b', 'senha')).rejects.toThrow('nao eh instance de erro');
    });
    it('obter usuario lanca erro original diferente de nao encontrado', async () => {
      const mockAuthResponse = {
        data: { user: { id: '123' } },
        error: null,
      };
      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue(mockAuthResponse as any);
      vi.mocked(backendRequest).mockRejectedValue(new Error('banco off'));

      await expect(adapter.signIn('a@b', 'senha')).rejects.toThrow('banco off');
    });

    it('falhar se usuario ativo falso', async () => {
      const mockAuthResponse = {
        data: { user: { id: '123' } },
        error: null,
      };
      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue(mockAuthResponse as any);
      vi.mocked(backendRequest).mockResolvedValue({ id: '123', active: false });
      vi.mocked(supabaseClient.auth.signOut).mockResolvedValue({} as any);

      await expect(adapter.signIn('a@b', 'senha')).rejects.toThrow('Usuário desativado');
    });
    
    it('falhar se usuario nao existir depois de autenticado', async () => {
      const mockAuthResponse = {
        data: { user: { id: '123' } },
        error: null,
      };
      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue(mockAuthResponse as any);
      vi.mocked(backendRequest).mockRejectedValue(new Error('usuário não encontrado'));
      
      await expect(adapter.signIn('a@b', 'senha')).rejects.toThrow('Usuário não encontrado');
    });
  });

  describe('US-AUD02 - Isolamento de Dados', () => {
    it('deve buscar apenas dados do usuário autenticado', async () => {
       
      const userId = '123';
      const mockAuthResponse = {
        data: { user: { id: userId, email: 'professor@teste.com' } },
        error: null,
      };

      const mockUserRow = {
        id: userId,
        name: 'Professor Teste',
        email: 'professor@teste.com',
        phone: null,
        address: null,
        profile: 'professor',
        municipalityId: 'mun-123',
        active: true,
        mustChangePassword: false,
        authorizedDisciplines: [],
      };

      vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue(mockAuthResponse as any);
      
      vi.mocked(backendRequest).mockResolvedValue(mockUserRow as any);

       
      await adapter.signIn('professor@teste.com', 'senha123');

       
      expect(backendRequest).toHaveBeenCalledWith(`/users/${userId}`);
    });
  });
});
