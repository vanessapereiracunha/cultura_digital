import { describe, it, expect, vi } from 'vitest';
import { updateUnitUseCase } from '@/application/usecases/unit/updateUnitUseCase';
import type { UnitPort, UpdateUnitDTO } from '@/application/ports/unitPort';
import type { Unit } from '@/domain/entities';

describe('updateUnitUseCase', () => {
  it('deve atualizar uma unidade com dados válidos', async () => {
     
    const unitId = 'unit-123';
    const updateData: UpdateUnitDTO = {
      tema: 'Frações Avançadas',
      descricao: 'Operações complexas com frações',
    };

    const mockExistingUnit: Unit = {
      id: unitId,
      disciplina_id: 'subject-123',
      tema: 'Frações',
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUpdatedUnit: Unit = {
      id: unitId,
      disciplina_id: 'subject-123',
      tema: updateData.tema!,
      descricao: updateData.descricao ?? undefined,
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockExistingUnit),
      create: vi.fn(),
      update: vi.fn().mockResolvedValue(mockUpdatedUnit),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

     
    const result = await updateUnitUseCase(mockUnitPort, unitId, updateData);

     
    expect(result).toEqual(mockUpdatedUnit);
    expect(mockUnitPort.getById).toHaveBeenCalledWith(unitId);
    expect(mockUnitPort.update).toHaveBeenCalledWith(unitId, updateData);
  });

  it('deve permitir atualizar apenas o tema', async () => {
     
    const unitId = 'unit-123';
    const updateData: UpdateUnitDTO = {
      tema: 'Novo Tema',
    };

    const mockExistingUnit: Unit = {
      id: unitId,
      disciplina_id: 'subject-123',
      tema: 'Tema Antigo',
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUpdatedUnit: Unit = {
      id: unitId,
      disciplina_id: 'subject-123',
      tema: updateData.tema!,
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockExistingUnit),
      create: vi.fn(),
      update: vi.fn().mockResolvedValue(mockUpdatedUnit),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

     
    const result = await updateUnitUseCase(mockUnitPort, unitId, updateData);

     
    expect(result).toEqual(mockUpdatedUnit);
  });

  it('deve permitir atualizar apenas a descrição', async () => {
     
    const unitId = 'unit-123';
    const updateData: UpdateUnitDTO = {
      descricao: 'Nova descrição',
    };

    const mockExistingUnit: Unit = {
      id: unitId,
      disciplina_id: 'subject-123',
      tema: 'Frações',
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUpdatedUnit: Unit = {
      id: unitId,
      disciplina_id: 'subject-123',
      tema: 'Frações',
      descricao: updateData.descricao ?? undefined,
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockExistingUnit),
      create: vi.fn(),
      update: vi.fn().mockResolvedValue(mockUpdatedUnit),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

     
    const result = await updateUnitUseCase(mockUnitPort, unitId, updateData);

     
    expect(result).toEqual(mockUpdatedUnit);
  });

  it('deve lançar erro quando unidade não existe', async () => {
     
    const unitId = 'unit-inexistente';
    const updateData: UpdateUnitDTO = {
      tema: 'Novo Tema',
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn().mockResolvedValue(null),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

       
    await expect(
      updateUnitUseCase(mockUnitPort, unitId, updateData)
    ).rejects.toThrow('Unidade não encontrada');
    expect(mockUnitPort.update).not.toHaveBeenCalled();
  });

  it('deve lançar erro ao tentar atualizar tema para vazio', async () => {
     
    const unitId = 'unit-123';
    const updateData: UpdateUnitDTO = {
      tema: '  ',
    };

    const mockExistingUnit: Unit = {
      id: unitId,
      disciplina_id: 'subject-123',
      tema: 'Frações',
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockExistingUnit),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

       
    await expect(
      updateUnitUseCase(mockUnitPort, unitId, updateData)
    ).rejects.toThrow('Tema não pode ser vazio');
  });
});
