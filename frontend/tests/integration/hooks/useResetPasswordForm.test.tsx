import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useResetPasswordForm } from "@/presentation/pages/auth/reset-password/hooks/useResetPasswordForm";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("@/di/container", () => ({
  resetPasswordUseCase: {
    resetPassword: vi.fn(),
  },
}));

function wrapper({ children }: { children: ReactNode }) {
  return <MemoryRouter>{children}</MemoryRouter>;
}

describe("useResetPasswordForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("deve validar divergencia de senha", async () => {
    const { result } = renderHook(() => useResetPasswordForm(), { wrapper });

    act(() => {
      result.current.setPassword("senha1234");
      result.current.setConfirmPassword("senha4321");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("As senhas não coincidem.");
  });

  it("deve validar tamanho minimo", async () => {
    const { result } = renderHook(() => useResetPasswordForm(), { wrapper });

    act(() => {
      result.current.setPassword("123");
      result.current.setConfirmPassword("123");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("A senha deve ter pelo menos 12 caracteres.");
  });

  it("deve resetar senha e redirecionar para login", async () => {
    const { resetPasswordUseCase } = await import("@/di/container");
    vi.mocked(resetPasswordUseCase.resetPassword).mockResolvedValue(undefined);

    const { result } = renderHook(() => useResetPasswordForm(), { wrapper });

    act(() => {
      result.current.setPassword("SenhaForte123!");
      result.current.setConfirmPassword("SenhaForte123!");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.success).toBe(true);
    expect(resetPasswordUseCase.resetPassword).toHaveBeenCalledWith("SenhaForte123!");

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  it("deve mapear erro de token invalido", async () => {
    const { resetPasswordUseCase } = await import("@/di/container");
    vi.mocked(resetPasswordUseCase.resetPassword).mockRejectedValue(new Error("token expired"));

    const { result } = renderHook(() => useResetPasswordForm(), { wrapper });

    act(() => {
      result.current.setPassword("SenhaForte123!");
      result.current.setConfirmPassword("SenhaForte123!");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("O link de redefinição é inválido ou expirou. Solicite um novo e-mail de recuperação.");
  });

  it("deve usar erro padrão quando exceção não for Error", async () => {
    const { resetPasswordUseCase } = await import("@/di/container");
    vi.mocked(resetPasswordUseCase.resetPassword).mockRejectedValue("falha" as any);

    const { result } = renderHook(() => useResetPasswordForm(), { wrapper });

    act(() => {
      result.current.setPassword("SenhaForte123!");
      result.current.setConfirmPassword("SenhaForte123!");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("Erro ao redefinir senha.");
  });

  it("deve propagar mensagem de erro genérico", async () => {
    const { resetPasswordUseCase } = await import("@/di/container");
    vi.mocked(resetPasswordUseCase.resetPassword).mockRejectedValue(new Error("erro inesperado"));

    const { result } = renderHook(() => useResetPasswordForm(), { wrapper });

    act(() => {
      result.current.setPassword("SenhaForte123!");
      result.current.setConfirmPassword("SenhaForte123!");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("erro inesperado");
  });
});
