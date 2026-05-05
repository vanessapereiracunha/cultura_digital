import { describe, it, expect, vi, beforeEach } from "vitest";
import type { UsagePort } from "@/application/ports/usagePort";
import { GetUserUsageUseCase } from "@/application/usecases/usage/getUserUsageUseCase";
import { GetGlobalMonthlyLimitUseCase } from "@/application/usecases/usage/getGlobalMonthlyLimitUseCase";
import { GetMaterialCostsUseCase } from "@/application/usecases/usage/getMaterialCostsUseCase";
import { GetUserMaterialLimitsUseCase } from "@/application/usecases/usage/getUserMaterialLimitsUseCase";
import { SetGlobalMonthlyLimitUseCase } from "@/application/usecases/usage/setGlobalMonthlyLimitUseCase";
import { SetUserMonthlyLimitUseCase } from "@/application/usecases/usage/setUserMonthlyLimitUseCase";
import { SetMaterialCostUseCase } from "@/application/usecases/usage/setMaterialCostUseCase";

describe("Usage additional use cases", () => {
  let usagePort: UsagePort;

  beforeEach(() => {
    usagePort = {
      getUserUsage: vi.fn(),
      getGlobalLimit: vi.fn(),
      getGlobalLimitConfig: vi.fn(),
      setGlobalLimit: vi.fn(),
      getUserLimit: vi.fn(),
      setUserLimit: vi.fn(),
      getUserMaterialLimits: vi.fn(),
      setUserMaterialLimits: vi.fn(),
      getMaterialCosts: vi.fn(),
      setMaterialCost: vi.fn(),
      logGeneration: vi.fn(),
    };
  });

  it("GetUserUsageUseCase deve delegar", async () => {
    vi.mocked(usagePort.getUserUsage).mockResolvedValue({
      limit: 10,
      used: 2,
      percentage: 20,
      details: { unidade: 1, plano: 1, atividade: 0, slide: 0 },
    });

    const useCase = new GetUserUsageUseCase(usagePort);
    const result = await useCase.getUserUsage("u1");

    expect(result.used).toBe(2);
    expect(usagePort.getUserUsage).toHaveBeenCalledWith("u1");
  });

  it("GetGlobalMonthlyLimitUseCase deve delegar", async () => {
    vi.mocked(usagePort.getGlobalLimitConfig).mockResolvedValue({ globalQuantity: 50 });
    const useCase = new GetGlobalMonthlyLimitUseCase(usagePort);

    const result = await useCase.getGlobalLimit();

    expect(result.globalQuantity).toBe(50);
  });

  it("GetMaterialCostsUseCase deve delegar", async () => {
    vi.mocked(usagePort.getMaterialCosts).mockResolvedValue({ unidade: 1, plano: 2, atividade: 3, slide: 4 });
    const useCase = new GetMaterialCostsUseCase(usagePort);

    const result = await useCase.getCosts();

    expect(result.slide).toBe(4);
  });

  it("GetUserMaterialLimitsUseCase deve delegar", async () => {
    vi.mocked(usagePort.getUserMaterialLimits).mockResolvedValue({ unidade: 1, plano: 1, atividade: 1, slide: 1 });
    const useCase = new GetUserMaterialLimitsUseCase(usagePort);

    const result = await useCase.getUserLimits("u1");

    expect(result?.plano).toBe(1);
  });

  it("SetGlobalMonthlyLimitUseCase deve delegar", async () => {
    const useCase = new SetGlobalMonthlyLimitUseCase(usagePort);

    await useCase.setGlobalLimit(20, { unidade: 5, plano: 5, atividade: 5, slide: 5 });

    expect(usagePort.setGlobalLimit).toHaveBeenCalledWith(20, {
      unidade: 5,
      plano: 5,
      atividade: 5,
      slide: 5,
    });
  });

  it("SetUserMonthlyLimitUseCase deve validar limite negativo", async () => {
    const useCase = new SetUserMonthlyLimitUseCase(usagePort);

    await expect(useCase.setLimit("u1", -1)).rejects.toThrow("O limite não pode ser negativo.");
  });

  it("SetUserMonthlyLimitUseCase deve delegar quando válido", async () => {
    const useCase = new SetUserMonthlyLimitUseCase(usagePort);

    await useCase.setLimit("u1", 15);

    expect(usagePort.setUserLimit).toHaveBeenCalledWith("u1", 15);
  });

  it("SetMaterialCostUseCase deve validar custo negativo", async () => {
    const useCase = new SetMaterialCostUseCase(usagePort);

    await expect(useCase.setCost("plano", -2)).rejects.toThrow("O custo não pode ser negativo.");
  });

  it("SetMaterialCostUseCase deve delegar quando válido", async () => {
    const useCase = new SetMaterialCostUseCase(usagePort);

    await useCase.setCost("plano", 2);

    expect(usagePort.setMaterialCost).toHaveBeenCalledWith("plano", 2);
  });
});
