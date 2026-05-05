import { describe, it, expect, vi, beforeEach } from "vitest";
import type { AuthPort } from "@/application/ports/authPort";
import { GetCurrentUserUseCase } from "@/application/usecases/auth/getCurrentUserUseCase";
import { ObserveAuthStateUseCase } from "@/application/usecases/auth/observeAuthStateUseCase";
import { ChangePasswordUseCase } from "@/application/usecases/auth/changePasswordUseCase";
import { ResetPasswordUseCase } from "@/application/usecases/auth/resetPasswordUseCase";
import { ClearProvisionalPasswordFlagUseCase } from "@/application/usecases/auth/clearProvisionalPasswordFlagUseCase";
import { Profile } from "@/domain/enums/profile";
import type { User } from "@/domain/entities/user";

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    name: "Teste",
    email: "teste@teste.com",
    profile: Profile.PROFESSOR,
    municipalityId: "m1",
    active: true,
    mustChangePassword: false,
    authorizedDisciplines: [],
    ...overrides,
  };
}

describe("Auth additional use cases", () => {
  let authPort: AuthPort;

  beforeEach(() => {
    authPort = {
      signIn: vi.fn(),
      signOut: vi.fn(),
      recoverPassword: vi.fn(),
      resetPassword: vi.fn(),
      changePassword: vi.fn(),
      clearProvisionalPasswordFlag: vi.fn(),
      getCurrentUser: vi.fn(),
      onAuthStateChange: vi.fn(),
    };
  });

  it("GetCurrentUserUseCase deve delegar para authPort", async () => {
    const useCase = new GetCurrentUserUseCase(authPort);
    const user = makeUser();
    vi.mocked(authPort.getCurrentUser).mockResolvedValue(user);

    const result = await useCase.getCurrentUser();

    expect(result).toEqual(user);
    expect(authPort.getCurrentUser).toHaveBeenCalledTimes(1);
  });

  it("ObserveAuthStateUseCase deve retornar função de unsubscribe", () => {
    const useCase = new ObserveAuthStateUseCase(authPort);
    const unsubscribe = vi.fn();
    vi.mocked(authPort.onAuthStateChange!).mockReturnValue(unsubscribe);

    const result = useCase.observe(() => undefined);

    expect(result).toBe(unsubscribe);
    expect(authPort.onAuthStateChange).toHaveBeenCalledTimes(1);
  });

  it("ObserveAuthStateUseCase deve falhar sem suporte no port", () => {
    const useCase = new ObserveAuthStateUseCase({ ...authPort, onAuthStateChange: undefined });

    expect(() => useCase.observe(() => undefined)).toThrow(
      "Auth state observation is not supported by the configured AuthPort.",
    );
  });

  it("ChangePasswordUseCase deve delegar com argumentos corretos", async () => {
    const useCase = new ChangePasswordUseCase(authPort);

    await useCase.changePassword("a@a.com", "old", "new");

    expect(authPort.changePassword).toHaveBeenCalledWith("a@a.com", "old", "new");
  });

  it("ChangePasswordUseCase deve falhar sem suporte no port", async () => {
    const useCase = new ChangePasswordUseCase({ ...authPort, changePassword: undefined });

    await expect(useCase.changePassword("a@a.com", "old", "new")).rejects.toThrow(
      "Password change is not supported by the configured AuthPort.",
    );
  });

  it("ResetPasswordUseCase deve delegar para resetPassword", async () => {
    const useCase = new ResetPasswordUseCase(authPort);

    await useCase.resetPassword("NovaSenha123");

    expect(authPort.resetPassword).toHaveBeenCalledWith("NovaSenha123");
  });

  it("ClearProvisionalPasswordFlagUseCase deve delegar para authPort", async () => {
    const useCase = new ClearProvisionalPasswordFlagUseCase(authPort);

    await useCase.clear("user-1");

    expect(authPort.clearProvisionalPasswordFlag).toHaveBeenCalledWith("user-1");
  });

  it("ClearProvisionalPasswordFlagUseCase deve falhar sem suporte no port", async () => {
    const useCase = new ClearProvisionalPasswordFlagUseCase({
      ...authPort,
      clearProvisionalPasswordFlag: undefined,
    });

    await expect(useCase.clear("user-1")).rejects.toThrow(
      "Provisional password flag update is not supported by the configured AuthPort.",
    );
  });
});
