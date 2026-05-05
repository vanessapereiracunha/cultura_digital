import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useMonthlyLimit } from "@/presentation/pages/professor/subjects/hooks/useMonthlyLimit";
import type { AuthContextValue } from "@/presentation/contexts/AuthContext";
import type { User } from "@/domain/entities/user";
import { Profile } from "@/domain/enums/profile";

vi.mock("@/presentation/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/di/container", () => ({
  getUserUsageUseCase: {
    getUserUsage: vi.fn(),
  },
  setGlobalMonthlyLimitUseCase: {
    setGlobalLimit: vi.fn(),
  },
}));

function buildUser(overrides: Partial<User> = {}): User {
  return {
    id: "u1",
    name: "Prof",
    email: "prof@teste.com",
    profile: Profile.PROFESSOR,
    municipalityId: "m1",
    active: true,
    mustChangePassword: false,
    authorizedDisciplines: [],
    ...overrides,
  };
}

function buildAuthValue(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: buildUser(),
    isLoading: false,
    signIn: vi.fn(),
    signOut: vi.fn(),
    refreshUser: vi.fn(),
    ...overrides,
  };
}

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

describe("useMonthlyLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve retornar zeros quando usuario nao autenticado", async () => {
    const { useAuth } = await import("@/presentation/hooks/useAuth");
    const { getUserUsageUseCase } = await import("@/di/container");

    vi.mocked(useAuth).mockReturnValue(buildAuthValue({ user: null }));

    const { result } = renderHook(() => useMonthlyLimit(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.limit).toBe(0);
      expect(result.current.used).toBe(0);
      expect(result.current.percentage).toBe(0);
    });

    expect(getUserUsageUseCase.getUserUsage).not.toHaveBeenCalled();
  });

  it("deve carregar uso e expor dados calculados", async () => {
    const { useAuth } = await import("@/presentation/hooks/useAuth");
    const { getUserUsageUseCase } = await import("@/di/container");

    vi.mocked(useAuth).mockReturnValue({
      ...buildAuthValue(),
      user: buildUser({ id: "u1" }),
    });
    vi.mocked(getUserUsageUseCase.getUserUsage).mockResolvedValue({
      limit: 40,
      used: 10,
      percentage: 25,
      baseLimit: 20,
      assignedDisciplinesCount: 2,
      details: { unidade: 2, plano: 3, atividade: 4, slide: 1 },
      typeLimits: { unidade: 10, plano: 10, atividade: 10, slide: 10 },
    });

    const { result } = renderHook(() => useMonthlyLimit(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.limit).toBe(40);
      expect(result.current.used).toBe(10);
      expect(result.current.assignedDisciplinesCount).toBe(2);
      expect(result.current.details.plano).toBe(3);
    });

    expect(getUserUsageUseCase.getUserUsage).toHaveBeenCalledWith("u1");
  });

  it("deve delegar setGlobalLimit", async () => {
    const { useAuth } = await import("@/presentation/hooks/useAuth");
    const { getUserUsageUseCase, setGlobalMonthlyLimitUseCase } = await import("@/di/container");

    vi.mocked(useAuth).mockReturnValue({
      ...buildAuthValue(),
      user: buildUser({ id: "u1" }),
    });
    vi.mocked(getUserUsageUseCase.getUserUsage).mockResolvedValue({
      limit: 10,
      used: 1,
      percentage: 10,
      details: { unidade: 1, plano: 0, atividade: 0, slide: 0 },
    });
    vi.mocked(setGlobalMonthlyLimitUseCase.setGlobalLimit).mockResolvedValue(undefined);

    const { result } = renderHook(() => useMonthlyLimit(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.setGlobalLimit(99);
    });

    expect(setGlobalMonthlyLimitUseCase.setGlobalLimit).toHaveBeenCalledWith(99);
  });

  it("deve executar branch de erro ao falhar setGlobalLimit", async () => {
    const { useAuth } = await import("@/presentation/hooks/useAuth");
    const { getUserUsageUseCase, setGlobalMonthlyLimitUseCase } = await import("@/di/container");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    vi.mocked(useAuth).mockReturnValue({
      ...buildAuthValue(),
      user: buildUser({ id: "u1" }),
    });
    vi.mocked(getUserUsageUseCase.getUserUsage).mockResolvedValue({
      limit: 10,
      used: 1,
      percentage: 10,
      details: { unidade: 1, plano: 0, atividade: 0, slide: 0 },
    });
    vi.mocked(setGlobalMonthlyLimitUseCase.setGlobalLimit).mockRejectedValue(new Error("falha set"));

    const { result } = renderHook(() => useMonthlyLimit(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await expect(result.current.setGlobalLimit(77)).rejects.toThrow("falha set");
    expect(errorSpy).toHaveBeenCalled();

    errorSpy.mockRestore();
  });
});
