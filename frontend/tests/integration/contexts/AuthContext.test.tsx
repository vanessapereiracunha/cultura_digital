import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { AuthProvider } from "@/presentation/contexts/AuthContext";
import { useAuth } from "@/presentation/hooks/useAuth";
import { Profile } from "@/domain/enums/profile";

type AuthStateCallback = (isAuthenticated: boolean) => void;
let authStateCallback: AuthStateCallback | null = null;

vi.mock("@/di/container", () => ({
  signInUseCase: {
    signIn: vi.fn(),
  },
  signOutUseCase: {
    signOut: vi.fn(),
  },
  getCurrentUserUseCase: {
    getCurrentUser: vi.fn(),
  },
  observeAuthStateUseCase: {
    observe: vi.fn((callback: AuthStateCallback) => {
      authStateCallback = callback;
      return () => {
        authStateCallback = null;
      };
    }),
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
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}

describe("AuthContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authStateCallback = null;
  });

  it("deve carregar usuário atual", async () => {
    const { getCurrentUserUseCase } = await import("@/di/container");
    vi.mocked(getCurrentUserUseCase.getCurrentUser).mockResolvedValue({
      id: "u1",
      name: "Professor",
      email: "prof@teste.com",
      profile: Profile.PROFESSOR,
      municipalityId: "m1",
      active: true,
      mustChangePassword: false,
      authorizedDisciplines: [],
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.user?.id).toBe("u1");
    });
  });

  it("deve fazer signIn e atualizar usuário no contexto", async () => {
    const { getCurrentUserUseCase, signInUseCase } = await import("@/di/container");
    vi.mocked(getCurrentUserUseCase.getCurrentUser).mockResolvedValue(null);
    vi.mocked(signInUseCase.signIn).mockResolvedValue({
      id: "u2",
      name: "Gestor",
      email: "gestor@teste.com",
      profile: Profile.MANAGER,
      municipalityId: "m1",
      active: true,
      mustChangePassword: false,
      authorizedDisciplines: [],
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.signIn("gestor@teste.com", "senha123");
    });

    await waitFor(() => {
      expect(result.current.user?.id).toBe("u2");
    });
  });

  it("deve limpar usuário quando observer informar logout", async () => {
    const { getCurrentUserUseCase, signInUseCase } = await import("@/di/container");
    vi.mocked(getCurrentUserUseCase.getCurrentUser).mockResolvedValue(null);
    vi.mocked(signInUseCase.signIn).mockResolvedValue({
      id: "u3",
      name: "Professor",
      email: "prof@teste.com",
      profile: Profile.PROFESSOR,
      municipalityId: "m1",
      active: true,
      mustChangePassword: false,
      authorizedDisciplines: [],
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.signIn("prof@teste.com", "senha123");
    });

    await waitFor(() => {
      expect(result.current.user?.id).toBe("u3");
    });

    await act(async () => {
      authStateCallback?.(false);
    });

    await waitFor(() => {
      expect(result.current.user).toBeNull();
    });
  });

  it("deve executar signOut", async () => {
    const { getCurrentUserUseCase, signOutUseCase } = await import("@/di/container");
    vi.mocked(getCurrentUserUseCase.getCurrentUser).mockResolvedValue({
      id: "u4",
      name: "Professor",
      email: "prof@teste.com",
      profile: Profile.PROFESSOR,
      municipalityId: "m1",
      active: true,
      mustChangePassword: false,
      authorizedDisciplines: [],
    });
    vi.mocked(signOutUseCase.signOut).mockResolvedValue(undefined);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.signOut();
    });

    expect(signOutUseCase.signOut).toHaveBeenCalledTimes(1);
  });

  it("deve invalidar currentUser quando observer informar autenticação ativa", async () => {
    const { getCurrentUserUseCase } = await import("@/di/container");
    vi.mocked(getCurrentUserUseCase.getCurrentUser).mockResolvedValue(null);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      authStateCallback?.(true);
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it("deve executar refreshUser sem erro", async () => {
    const { getCurrentUserUseCase } = await import("@/di/container");
    vi.mocked(getCurrentUserUseCase.getCurrentUser).mockResolvedValue(null);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await expect(result.current.refreshUser()).resolves.toBeUndefined();
  });

  it("deve lançar erro ao usar useAuth sem provider", () => {
    expect(() => renderHook(() => useAuth())).toThrow("useAuth must be used within AuthProvider");
  });
});
