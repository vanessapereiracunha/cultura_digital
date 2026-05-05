import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SetUserMaterialLimitsUseCase } from '@/application/usecases/usage/setUserMaterialLimitsUseCase';
import type { UsagePort, MaterialCosts } from '@/application/ports/usagePort';

describe('SetUserMaterialLimitsUseCase', () => {
  let useCase: SetUserMaterialLimitsUseCase;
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
    useCase = new SetUserMaterialLimitsUseCase(usagePort);
  });

  it('should call usagePort.setUserMaterialLimits with correct arguments', async () => {
    const userId = 'user-123';
    const limits: MaterialCosts = {
      unidade: 10,
      plano: 5,
      atividade: 3,
      slide: 20
    };

    await useCase.setLimits(userId, limits);

    expect(usagePort.setUserMaterialLimits).toHaveBeenCalledWith(userId, limits);
  });

  it('should throw error if any limit is negative', async () => {
    const userId = 'user-123';
    const limits: MaterialCosts = {
      unidade: -1,
      plano: 5,
      atividade: 3,
      slide: 20
    };

    await expect(useCase.setLimits(userId, limits)).rejects.toThrow('O limite não pode ser negativo.');
    expect(usagePort.setUserMaterialLimits).not.toHaveBeenCalled();
  });

  it('should throw error if any other limit is negative', async () => {
    const userId = 'user-123';
    const limits: MaterialCosts = {
      unidade: 10,
      plano: 5,
      atividade: -3,
      slide: 20
    };

    await expect(useCase.setLimits(userId, limits)).rejects.toThrow('O limite não pode ser negativo.');
    expect(usagePort.setUserMaterialLimits).not.toHaveBeenCalled();
  });
});
