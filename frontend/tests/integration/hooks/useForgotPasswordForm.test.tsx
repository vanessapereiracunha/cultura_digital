import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useForgotPasswordForm } from "@/presentation/pages/auth/forgot-password/hooks/useForgotPasswordForm";

vi.mock("@/di/container", () => ({
  recoverPasswordUseCase: {
    recover: vi.fn(),
  },
}));

describe("useForgotPasswordForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve validar e-mail obrigatório", async () => {
    const { result } = renderHook(() => useForgotPasswordForm());

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("Informe um e-mail.");
  });

  it("deve validar formato de e-mail", async () => {
    const { result } = renderHook(() => useForgotPasswordForm());

    act(() => {
      result.current.setEmail("invalido");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("Informe um e-mail válido.");
  });

  it("deve normalizar e-mail e marcar sucesso", async () => {
    const { recoverPasswordUseCase } = await import("@/di/container");
    vi.mocked(recoverPasswordUseCase.recover).mockResolvedValue(undefined);

    const { result } = renderHook(() => useForgotPasswordForm());

    act(() => {
      result.current.setEmail("  TESTE@Email.Com ");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(recoverPasswordUseCase.recover).toHaveBeenCalledWith("teste@email.com");
    expect(result.current.success).toBe(true);
    expect(result.current.error).toBe("");
  });

  it("deve mapear erro de rate limit", async () => {
    const { recoverPasswordUseCase } = await import("@/di/container");
    vi.mocked(recoverPasswordUseCase.recover).mockRejectedValue(new Error("too many requests"));

    const { result } = renderHook(() => useForgotPasswordForm());

    act(() => {
      result.current.setEmail("teste@teste.com");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("Muitas tentativas de recuperação. Aguarde alguns minutos e tente novamente.");
  });

  it("deve mapear erro de e-mail inválido vindo do backend", async () => {
    const { recoverPasswordUseCase } = await import("@/di/container");
    vi.mocked(recoverPasswordUseCase.recover).mockRejectedValue(new Error("email is invalid"));

    const { result } = renderHook(() => useForgotPasswordForm());

    act(() => {
      result.current.setEmail("teste@teste.com");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("Informe um e-mail válido.");
  });

  it("deve usar mensagem padrão quando erro não for Error", async () => {
    const { recoverPasswordUseCase } = await import("@/di/container");
    vi.mocked(recoverPasswordUseCase.recover).mockRejectedValue("falha" as any);

    const { result } = renderHook(() => useForgotPasswordForm());

    act(() => {
      result.current.setEmail("teste@teste.com");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("Erro ao enviar e-mail de recuperação.");
  });

  it("deve propagar mensagem de erro genérico", async () => {
    const { recoverPasswordUseCase } = await import("@/di/container");
    vi.mocked(recoverPasswordUseCase.recover).mockRejectedValue(new Error("erro inesperado"));

    const { result } = renderHook(() => useForgotPasswordForm());

    act(() => {
      result.current.setEmail("teste@teste.com");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.error).toBe("erro inesperado");
  });
});
