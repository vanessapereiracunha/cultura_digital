import { describe, it, expect, vi, beforeEach } from 'vitest';
import { suggestUnitsUseCase } from '@/application/usecases/unit/suggestUnitsUseCase';
import type { UnitPort } from '@/application/ports/unitPort';
import type { UsagePort } from '@/application/ports/usagePort';
import type { Unit } from '@/domain/entities';

describe('suggestUnitsUseCase', () => {
  const mockUsagePort: UsagePort = {
    getUserUsage: vi.fn().mockResolvedValue({
      limit: 10,
      used: 0,
      percentage: 0,
      details: { unidade: 0, plano: 0, atividade: 0, slide: 0 }
    }),
    getGlobalLimit: vi.fn(),
    getGlobalLimitConfig: vi.fn(),
    setGlobalLimit: vi.fn(),
    getMaterialCosts: vi.fn().mockResolvedValue({
      unidade: 1,
      plano: 1,
      atividade: 1,
      slide: 1
    }),
    logGeneration: vi.fn(),
    getUserLimit: vi.fn(),
    setUserLimit: vi.fn(),
    getUserMaterialLimits: vi.fn(),
    setUserMaterialLimits: vi.fn(),
    setMaterialCost: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve retornar sugestões de unidades geradas por IA', async () => {
     
    const subjectId = 'subject-123';
    const userId = 'user-123';
    const mockSuggestions: Unit[] = [
      {
        id: 'unit-1',
        disciplina_id: subjectId,
        tema: 'Introdução ao Tema',
        descricao: 'Conceitos fundamentais',
        gerado_ia: true,
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
      },
      {
        id: 'unit-2',
        disciplina_id: subjectId,
        tema: 'Desenvolvimento',
        descricao: 'Aplicação prática',
        gerado_ia: true,
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
      },
    ];

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn().mockResolvedValue(mockSuggestions),
    };

     
    const result = await suggestUnitsUseCase(mockUnitPort, mockUsagePort, subjectId, userId);

     
    expect(result).toEqual(mockSuggestions);
    expect(mockUnitPort.suggestByAI).toHaveBeenCalledWith(subjectId);
    expect(mockUsagePort.getUserUsage).toHaveBeenCalledWith(userId);
    expect(mockUsagePort.logGeneration).toHaveBeenCalledWith(userId, 'unidade');
    expect(result.every(unit => unit.gerado_ia)).toBe(true);
  });

  it('deve impedir geração se limite excedido', async () => {
     
    const subjectId = 'subject-123';
    const userId = 'user-123';
    
    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

    const limitExceededUsagePort: UsagePort = {
      ...mockUsagePort,
      getUserUsage: vi.fn().mockResolvedValue({
        limit: 10,
        used: 10,
        percentage: 100,
        details: { unidade: 0, plano: 0, atividade: 1, slide: 0 }
      }),
    };

       
    await expect(
      suggestUnitsUseCase(mockUnitPort, limitExceededUsagePort, subjectId, userId)
    ).rejects.toThrow(/Limite de gerações excedido/);
    
    expect(mockUnitPort.suggestByAI).not.toHaveBeenCalled();
  });

  it('deve lançar erro se usuário não for identificado', async () => {
    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };
    await expect(suggestUnitsUseCase(mockUnitPort, mockUsagePort, 'subject-123', '')).rejects.toThrow('Usuário não identificado');
  });

  it('deve lançar erro se disciplina não for passada', async () => {
    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };
    await expect(suggestUnitsUseCase(mockUnitPort, mockUsagePort, '', 'user-1')).rejects.toThrow('Disciplina é obrigatória');
  });

  it('deve falhar se os limites do tipo unidade foram atingidos', async () => {
    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

    const usagePort: UsagePort = {
      ...mockUsagePort,
      getUserUsage: vi.fn().mockResolvedValue({
        limit: 10,
        used: 5,
        percentage: 50,
        details: { unidade: 2, plano: 0, atividade: 0, slide: 0 },
        typeLimits: { unidade: 2 },
      }),
    };

    await expect(suggestUnitsUseCase(mockUnitPort, usagePort, 'subject-123', 'u1'))
      .rejects.toThrow(/Limite específico de gerações de Unidades excedido/);
  });

  it('deve retornar array vazio quando IA não gera sugestões', async () => {
     
    const subjectId = 'subject-456';
    const userId = 'user-456';
    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn().mockResolvedValue([]),
    };

     
    const result = await suggestUnitsUseCase(mockUnitPort, mockUsagePort, subjectId, userId);

     
    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
    expect(mockUsagePort.logGeneration).not.toHaveBeenCalled(); 
  });

  it('deve propagar erro quando sugestão falha', async () => {
     
    const subjectId = 'subject-123';
    const userId = 'user-123';
    const mockError = new Error('Erro ao gerar sugestões');
    
    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn().mockRejectedValue(mockError),
    };

       
    await expect(
      suggestUnitsUseCase(mockUnitPort, mockUsagePort, subjectId, userId)
    ).rejects.toThrow('Erro ao gerar sugestões');
  });
});
