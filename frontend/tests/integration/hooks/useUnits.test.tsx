import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useUnits } from "@/presentation/pages/professor/units/hooks/useUnits";
import type { AuthContextValue } from "@/presentation/contexts/AuthContext";
import type { User } from "@/domain/entities/user";
import { Profile } from "@/domain/enums/profile";

const listUnitsMock = vi.fn();
const getStatusesMock = vi.fn();
const createMock = vi.fn();
const updateMock = vi.fn();
const deleteMock = vi.fn();
const suggestMock = vi.fn();

vi.mock("@/application/usecases/unit", () => ({
  listUnitsUseCase: (...args: unknown[]) => listUnitsMock(...args),
  getUnitStatusesUseCase: (...args: unknown[]) => getStatusesMock(...args),
  createUnitUseCase: (...args: unknown[]) => createMock(...args),
  updateUnitUseCase: (...args: unknown[]) => updateMock(...args),
  deleteUnitUseCase: (...args: unknown[]) => deleteMock(...args),
  suggestUnitsUseCase: (...args: unknown[]) => suggestMock(...args),
}));

vi.mock("@/di/container", () => ({
  unitPort: { _tag: "unit-port" },
  usagePort: { _tag: "usage-port" },
}));

vi.mock("@/presentation/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

function buildUser(overrides: Partial<User> = {}): User {
  return {
    id: "u1",
    name: "Professor",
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

describe("useUnits", () => {
  const paginated = (items: Array<{ id: string; tema: string }>) => ({
    items,
    total: items.length,
    page: 1,
    pageSize: 12,
    hasNextPage: false,
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve listar unidades e status por unidade", async () => {
    const { useAuth } = await import("@/presentation/hooks/useAuth");
    vi.mocked(useAuth).mockReturnValue(buildAuthValue({ user: buildUser({ id: "u1" }) }));

    listUnitsMock.mockResolvedValue(paginated([
      { id: "unit-1", tema: "Frações" },
      { id: "unit-2", tema: "Decimais" },
    ]));
    getStatusesMock.mockResolvedValue({
      "unit-1": "concluida",
      "unit-2": "pendente",
    });

    const { result } = renderHook(() => useUnits("subject-1"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.units).toHaveLength(2);
      expect(result.current.unitStatusById["unit-1"]).toBe("concluida");
    });

    expect(listUnitsMock).toHaveBeenCalled();
    expect(getStatusesMock).toHaveBeenCalled();
  });

  it("deve delegar create, update e delete", async () => {
    const { useAuth } = await import("@/presentation/hooks/useAuth");
    vi.mocked(useAuth).mockReturnValue(buildAuthValue({ user: buildUser({ id: "u1" }) }));

    listUnitsMock.mockResolvedValue(paginated([]));
    getStatusesMock.mockResolvedValue({});
    createMock.mockResolvedValue({ id: "new-1" });
    updateMock.mockResolvedValue({ id: "unit-1" });
    deleteMock.mockResolvedValue(undefined);

    const { result } = renderHook(() => useUnits("subject-1"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.createUnit({
        disciplina_id: "subject-1",
        tema: "Nova",
        descricao: "Desc",
      });
      await result.current.updateUnit({ id: "unit-1", data: { tema: "Atualizada" } });
      await result.current.deleteUnit("unit-1");
    });

    expect(createMock).toHaveBeenCalled();
    expect(updateMock).toHaveBeenCalled();
    expect(deleteMock).toHaveBeenCalledWith(expect.anything(), "unit-1");
  });

  it("deve usar userId do contexto ao sugerir unidades", async () => {
    const { useAuth } = await import("@/presentation/hooks/useAuth");
    vi.mocked(useAuth).mockReturnValue(buildAuthValue({ user: buildUser({ id: "u42" }) }));

    listUnitsMock.mockResolvedValue(paginated([]));
    getStatusesMock.mockResolvedValue({});
    suggestMock.mockResolvedValue([{ id: "s1", tema: "Sugestão" }]);

    const { result } = renderHook(() => useUnits("subject-1"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.suggestUnits();
    });

    expect(suggestMock).toHaveBeenCalledWith(expect.anything(), expect.anything(), "subject-1", "u42");
  });

  it("deve usar userId vazio ao sugerir sem usuário autenticado", async () => {
    const { useAuth } = await import("@/presentation/hooks/useAuth");
    vi.mocked(useAuth).mockReturnValue(buildAuthValue({ user: null as any }));

    listUnitsMock.mockResolvedValue(paginated([]));
    getStatusesMock.mockResolvedValue({});
    suggestMock.mockResolvedValue([{ id: "s1", tema: "Sugestão" }]);

    const { result } = renderHook(() => useUnits("subject-1"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.suggestUnits();
    });

    expect(suggestMock).toHaveBeenCalledWith(expect.anything(), expect.anything(), "subject-1", "");
  });

  it("deve suportar chamadas em lote (createUnitsBatch e refreshUnits)", async () => {
    const { useAuth } = await import("@/presentation/hooks/useAuth");
    vi.mocked(useAuth).mockReturnValue(buildAuthValue({ user: buildUser({ id: "u1" }) }));

    listUnitsMock.mockResolvedValue(paginated([]));
    getStatusesMock.mockResolvedValue({});
    createMock.mockResolvedValue({ id: "batch-1" });

    const { result } = renderHook(() => useUnits("subject-1"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.createUnitsBatch([
        { disciplina_id: "subject-1", tema: "T1", descricao: "" },
        { disciplina_id: "subject-1", tema: "T2", descricao: "" },
      ]);
    });

    expect(createMock).toHaveBeenCalledTimes(2);

    listUnitsMock.mockClear();
    await act(async () => {
      await result.current.refreshUnits();
    });
  });
});
