import { describe, it, expect, vi } from "vitest";
import type { UserPort } from "@/application/ports/userPort";
import { ReactivateUserUseCase } from "@/application/usecases/user/reactivateUserUseCase";

describe("ReactivateUserUseCase", () => {
  it("deve delegar para deactivateUser com flag true", async () => {
    const userPort: UserPort = {
      createUser: vi.fn(),
      listUsers: vi.fn(),
      updateUser: vi.fn(),
      deactivateUser: vi.fn().mockResolvedValue(undefined),
      getUserById: vi.fn(),
      getUserByEmail: vi.fn(),
    };

    const useCase = new ReactivateUserUseCase(userPort);
    await useCase.reactivate("user-1");

    expect(userPort.deactivateUser).toHaveBeenCalledWith("user-1", true);
  });
});
