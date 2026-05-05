import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useUsersManagement } from '@/presentation/hooks/useUsersManagement';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { User } from '@/domain/entities/user';
import { Profile } from '@/domain/enums/profile';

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

function buildPaginatedResult(items: User[]) {
  return {
    items,
    total: items.length,
    page: 1,
    pageSize: Math.max(items.length, 1),
    hasNextPage: false,
  };
}

vi.mock('@/di/container', () => ({
  listUsersUseCase: {
    list: vi.fn(),
  },
  createUserUseCase: {
    create: vi.fn(),
  },
  updateUserUseCase: {
    update: vi.fn(),
  },
  deactivateUserUseCase: {
    deactivate: vi.fn(),
  },
  reactivateUserUseCase: {
    reactivate: vi.fn(),
  },
  getUserUsageUseCase: {
    getUserUsage: vi.fn(),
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
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useUsersManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Listagem de Usuários', () => {
    it('deve carregar lista de usuários', async () => {
       
      const mockUsers: User[] = [
        buildUser({}),
      ];

      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult(mockUsers));

       
      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

       
      await waitFor(() => {
        expect(result.current.users).toEqual(mockUsers);
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('deve filtrar usuários por perfil', async () => {
       
      const mockProfessors: User[] = [
        buildUser({}),
      ];

      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult(mockProfessors));

       
      const { result } = renderHook(
        () => useUsersManagement({ profile: Profile.PROFESSOR }),
        { wrapper: createWrapper() }
      );

       
      await waitFor(() => {
        expect(listUsersUseCase.list).toHaveBeenCalledWith(
          { profile: Profile.PROFESSOR },
          { page: 1, pageSize: 10 },
        );
        expect(result.current.users).toEqual(mockProfessors);
      });
    });

    it('deve iniciar com loading true', async () => {
       
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

       
      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

       
      expect(result.current.isLoading).toBe(true);
    });
  });

  describe('Criação de Usuário', () => {
    it('deve ter propriedade createUser disponível', async () => {
       
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

       
      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

       
      await waitFor(() => {
        expect(result.current.createUser).toBeDefined();
        expect(typeof result.current.createUser.mutate).toBe('function');
      });
    });

    it('deve indicar que não está criando por padrão', async () => {
       
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

       
      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

       
      await waitFor(() => {
        expect(result.current.isCreating).toBe(false);
      });
    });

    it('deve executar createUser mutation', async () => {
      const { listUsersUseCase, createUserUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));
      vi.mocked(createUserUseCase.create).mockResolvedValue({
        user: buildUser({ id: 'u-created' }),
        provisionalPassword: 'Senha123!'
      });

      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await result.current.createUser.mutateAsync({
        name: 'Novo',
        email: 'novo@teste.com',
        profile: Profile.PROFESSOR,
        municipalityId: 'mun-1',
      });

      expect(createUserUseCase.create).toHaveBeenCalledWith(expect.objectContaining({
        email: 'novo@teste.com'
      }));
    });
  });

  describe('Atualização de Usuário', () => {
    it('deve ter propriedade updateUser disponível', async () => {
       
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

       
      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

       
      await waitFor(() => {
        expect(result.current.updateUser).toBeDefined();
        expect(typeof result.current.updateUser.mutate).toBe('function');
      });
    });

    it('deve indicar que não está atualizando por padrão', async () => {
       
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

       
      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

       
      await waitFor(() => {
        expect(result.current.isUpdating).toBe(false);
      });
    });

    it('deve atualizar usuário e tentar materializar uso mensal', async () => {
      const { listUsersUseCase, updateUserUseCase, getUserUsageUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));
      vi.mocked(updateUserUseCase.update).mockResolvedValue(buildUser({ id: 'user-1', name: 'Atualizado' }));
      vi.mocked(getUserUsageUseCase.getUserUsage).mockResolvedValue({
        limit: 10,
        used: 1,
        percentage: 10,
        details: { unidade: 1, plano: 0, atividade: 0, slide: 0 },
      } as any);

      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await result.current.updateUser.mutateAsync({
        userId: 'user-1',
        data: { name: 'Atualizado' },
      });

      expect(updateUserUseCase.update).toHaveBeenCalledWith({ id: 'user-1', name: 'Atualizado' });
      expect(getUserUsageUseCase.getUserUsage).toHaveBeenCalledWith('user-1');
    });

    it('não deve quebrar update se refresh de uso falhar', async () => {
      const { listUsersUseCase, updateUserUseCase, getUserUsageUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));
      vi.mocked(updateUserUseCase.update).mockResolvedValue(buildUser({ id: 'user-1', name: 'Atualizado' }));
      vi.mocked(getUserUsageUseCase.getUserUsage).mockRejectedValue(new Error('falha refresh')); 

      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await expect(result.current.updateUser.mutateAsync({
        userId: 'user-1',
        data: { name: 'Atualizado' },
      })).resolves.toEqual(expect.objectContaining({ id: 'user-1' }));
    });
  });

  describe('Desativação de Usuário', () => {
    it('deve ter propriedade deactivateUser disponível', async () => {
       
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

       
      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

       
      await waitFor(() => {
        expect(result.current.deactivateUser).toBeDefined();
        expect(typeof result.current.deactivateUser.mutate).toBe('function');
      });
    });

    it('deve indicar que não está desativando por padrão', async () => {
       
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

       
      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

       
      await waitFor(() => {
        expect(result.current.isDeactivating).toBe(false);
      });
    });

    it('deve executar deactivateUser mutation', async () => {
      const { listUsersUseCase, deactivateUserUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));
      vi.mocked(deactivateUserUseCase.deactivate).mockResolvedValue(undefined);

      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await result.current.deactivateUser.mutateAsync('user-1');

      expect(deactivateUserUseCase.deactivate).toHaveBeenCalledWith('user-1');
    });

    it('deve ter propriedade reactivateUser disponível', async () => {
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.reactivateUser).toBeDefined();
        expect(typeof result.current.reactivateUser.mutate).toBe('function');
        expect(result.current.isReactivating).toBe(false);
      });
    });

    it('deve executar reactivateUser mutation', async () => {
      const { listUsersUseCase, reactivateUserUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));
      vi.mocked(reactivateUserUseCase.reactivate).mockResolvedValue(undefined);

      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await result.current.reactivateUser.mutateAsync('user-1');

      expect(reactivateUserUseCase.reactivate).toHaveBeenCalledWith('user-1');
    });
  });

  describe('Refresh de Dados', () => {
    it('deve ter método refetchUsers disponível', async () => {
       
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

       
      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

       
      await waitFor(() => {
        expect(result.current.refetchUsers).toBeDefined();
        expect(typeof result.current.refetchUsers).toBe('function');
      });
    });

    it('deve executar refetchUsers sem erro', async () => {
      const { listUsersUseCase } = await import('@/di/container');
      vi.mocked(listUsersUseCase.list).mockResolvedValue(buildPaginatedResult([]));

      const { result } = renderHook(() => useUsersManagement(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await expect(result.current.refetchUsers()).resolves.toBeUndefined();
    });
  });
});

