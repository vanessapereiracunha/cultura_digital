import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useMaterialCosts } from "@/presentation/pages/professor/units/hooks/useMaterialCosts";

vi.mock("@/di/container", () => ({
  getMaterialCostsUseCase: {
    getCosts: vi.fn(),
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

describe("useMaterialCosts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve carregar custos", async () => {
    const { getMaterialCostsUseCase } = await import("@/di/container");
    vi.mocked(getMaterialCostsUseCase.getCosts).mockResolvedValue({
      unidade: 1,
      plano: 2,
      atividade: 3,
      slide: 4,
    });

    const { result } = renderHook(() => useMaterialCosts(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.costs).toEqual({ unidade: 1, plano: 2, atividade: 3, slide: 4 });
    });
  });

  it("deve expor erro quando query falha", async () => {
    const { getMaterialCostsUseCase } = await import("@/di/container");
    vi.mocked(getMaterialCostsUseCase.getCosts).mockRejectedValue(new Error("falha custos"));

    const { result } = renderHook(() => useMaterialCosts(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeTruthy();
    });
  });
});
