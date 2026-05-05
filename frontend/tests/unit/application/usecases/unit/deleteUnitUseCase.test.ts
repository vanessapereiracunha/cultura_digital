import { describe, it, expect, vi } from 'vitest';
import { deleteUnitUseCase } from '@/application/usecases/unit/deleteUnitUseCase';
import type { UnitPort } from '@/application/ports/unitPort';

describe('deleteUnitUseCase', () => {
  it('deve excluir uma unidade existente', async () => {
     
    const unitId = 'unit-123';
    const mockUnit = {
      id: unitId,
      disciplina_id: 'subject-123',
      tema: 'Frações',
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };
    
    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockUnit),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn().mockResolvedValue(undefined),
      suggestByAI: vi.fn(),
    };

     
    await deleteUnitUseCase(mockUnitPort, unitId);

     
    expect(mockUnitPort.getById).toHaveBeenCalledWith(unitId);
    expect(mockUnitPort.delete).toHaveBeenCalledWith(unitId);
    expect(mockUnitPort.delete).toHaveBeenCalledTimes(1);
  });

  it('deve lançar erro quando unidade não existe', async () => {
     
    const unitId = 'unit-inexistente';
    
    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn().mockResolvedValue(null),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

       
    await expect(
      deleteUnitUseCase(mockUnitPort, unitId)
    ).rejects.toThrow('Unidade não encontrada');
    expect(mockUnitPort.delete).not.toHaveBeenCalled();
  });

  it('deve propagar erro quando exclusão falha', async () => {
     
    const unitId = 'unit-123';
    const mockUnit = {
      id: unitId,
      disciplina_id: 'subject-123',
      tema: 'Frações',
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };
    const mockError = new Error('Erro ao excluir unidade');
    
    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockUnit),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn().mockRejectedValue(mockError),
      suggestByAI: vi.fn(),
    };

       
    await expect(
      deleteUnitUseCase(mockUnitPort, unitId)
    ).rejects.toThrow('Erro ao excluir unidade');
  });
});
