import { describe, it, expect, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useLoginForm } from '@/presentation/pages/login/hooks/useLoginForm';
import { Profile } from '@/domain/enums/profile';
import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/presentation/contexts/AuthContext';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@/di/container', () => ({
  signInUseCase: {
    signIn: vi.fn(),
  },
  signOutUseCase: {
    signOut: vi.fn(),
  },
  getCurrentUserUseCase: {
    getCurrentUser: vi.fn().mockResolvedValue(null),
  },
  observeAuthStateUseCase: {
    observe: vi.fn().mockReturnValue(() => undefined),
  },
  recoverPasswordUseCase: {
    recover: vi.fn(),
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>{children}</AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('useLoginForm', () => {
  it('deve inicializar com valores vazios', () => {
     
    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

     
    expect(result.current.email).toBe('');
    expect(result.current.password).toBe('');
    expect(result.current.error).toBe('');
  });

  it('deve atualizar email quando setEmail for chamado', () => {
     
    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

     
    act(() => {
      result.current.setEmail('test@teste.com');
    });

     
    expect(result.current.email).toBe('test@teste.com');
  });

  it('deve atualizar senha quando setPassword for chamado', () => {
     
    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

     
    act(() => {
      result.current.setPassword('senha123');
    });

     
    expect(result.current.password).toBe('senha123');
  });

  it('deve limpar erro ao fazer novo submit', async () => {
     
    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setEmail('test@teste.com');
      result.current.setPassword('senha123');
    });

    const event = { preventDefault: vi.fn() } as any;
    
    await act(async () => {
      await result.current.handleSubmit(event);
    });

     
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('deve redirecionar professor para /subjects', async () => {
    const { signInUseCase } = await import('@/di/container');
    vi.mocked(signInUseCase.signIn).mockResolvedValue({
      id: 'u1',
      name: 'Professor',
      email: 'prof@teste.com',
      profile: Profile.PROFESSOR,
      municipalityId: 'm1',
      active: true,
      mustChangePassword: false,
      authorizedDisciplines: [],
    });

    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setEmail('prof@teste.com');
      result.current.setPassword('senha123');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/subjects');
  });

  it('deve redirecionar para troca de senha provisoria', async () => {
    const { signInUseCase } = await import('@/di/container');
    vi.mocked(signInUseCase.signIn).mockResolvedValue({
      id: 'u2',
      name: 'Professor',
      email: 'prof@teste.com',
      profile: Profile.PROFESSOR,
      municipalityId: 'm1',
      active: true,
      mustChangePassword: true,
      authorizedDisciplines: [],
    });

    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setEmail('prof@teste.com');
      result.current.setPassword('senha123');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/login/change-provisional');
  });

  it('deve exibir erro de autenticação', async () => {
    const { signInUseCase } = await import('@/di/container');
    vi.mocked(signInUseCase.signIn).mockRejectedValue(new Error('Credenciais inválidas'));

    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setEmail('prof@teste.com');
      result.current.setPassword('senha-errada');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe('Credenciais inválidas');
  });

  it('deve redirecionar gestor para /manager/dashboard', async () => {
    const { signInUseCase } = await import('@/di/container');
    vi.mocked(signInUseCase.signIn).mockResolvedValue({
      id: 'u3',
      name: 'Gestor',
      email: 'gestor@teste.com',
      profile: Profile.MANAGER,
      municipalityId: 'm1',
      active: true,
      mustChangePassword: false,
      authorizedDisciplines: [],
    });

    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setEmail('gestor@teste.com');
      result.current.setPassword('senha123');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/manager/dashboard');
  });

  it('deve redirecionar IPAAGS para /admin/professores', async () => {
    const { signInUseCase } = await import('@/di/container');
    vi.mocked(signInUseCase.signIn).mockResolvedValue({
      id: 'u4',
      name: 'IPAAGS',
      email: 'ipaags@teste.com',
      profile: Profile.IPAAGS,
      municipalityId: 'm1',
      active: true,
      mustChangePassword: false,
      authorizedDisciplines: [],
    });

    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setEmail('ipaags@teste.com');
      result.current.setPassword('senha123');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/admin/professores');
  });

  it('deve usar fallback /dashboard para perfil desconhecido', async () => {
    const { signInUseCase } = await import('@/di/container');
    vi.mocked(signInUseCase.signIn).mockResolvedValue({
      id: 'u5',
      name: 'Outro',
      email: 'outro@teste.com',
      profile: 'outro' as Profile,
      municipalityId: 'm1',
      active: true,
      mustChangePassword: false,
      authorizedDisciplines: [],
    });

    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setEmail('outro@teste.com');
      result.current.setPassword('senha123');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  it('deve impedir submit duplicado enquanto isSubmitting está true', async () => {
    const { signInUseCase } = await import('@/di/container');
    const callsBefore = vi.mocked(signInUseCase.signIn).mock.calls.length;
    let resolveSignIn: ((value: any) => void) | null = null;
    const pending = new Promise((resolve) => {
      resolveSignIn = resolve;
    });

    vi.mocked(signInUseCase.signIn).mockReturnValue(pending as any);

    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setEmail('prof@teste.com');
      result.current.setPassword('senha123');
    });

    const event = { preventDefault: vi.fn() } as any;

    act(() => {
      void result.current.handleSubmit(event);
    });

    await waitFor(() => {
      expect(result.current.isSubmitting).toBe(true);
    });

    await act(async () => {
      await result.current.handleSubmit(event);
    });

    expect(vi.mocked(signInUseCase.signIn).mock.calls.length - callsBefore).toBe(1);

    await act(async () => {
      resolveSignIn?.({
        id: 'u6',
        name: 'Professor',
        email: 'prof@teste.com',
        profile: Profile.PROFESSOR,
        municipalityId: 'm1',
        active: true,
        mustChangePassword: false,
        authorizedDisciplines: [],
      });
    });
  });

  it('deve usar mensagem padrão quando erro não for Error', async () => {
    const { signInUseCase } = await import('@/di/container');
    vi.mocked(signInUseCase.signIn).mockRejectedValue('erro-desconhecido' as any);

    const { result } = renderHook(() => useLoginForm(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setEmail('prof@teste.com');
      result.current.setPassword('senha-errada');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe('Erro ao fazer login.');
  });
});
