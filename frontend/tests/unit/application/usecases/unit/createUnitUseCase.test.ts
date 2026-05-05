import { describe, it, expect, vi } from 'vitest';
import { createUnitUseCase } from '@/application/usecases/unit/createUnitUseCase';
import type { UnitPort, CreateUnitDTO } from '@/application/ports/unitPort';
import type { Unit } from '@/domain/entities';

describe('createUnitUseCase', () => {
  it('deve criar uma unidade com dados válidos', async () => {
     
    const createData: CreateUnitDTO = {
      disciplina_id: 'subject-123',
      tema: 'Frações e Números Decimais',
      descricao: 'Introdução às frações e operações básicas',
    };

    const mockUnit: Unit = {
      id: 'unit-123',
      disciplina_id: createData.disciplina_id,
      tema: createData.tema,
      descricao: createData.descricao,
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn().mockResolvedValue(mockUnit),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

     
    const result = await createUnitUseCase(mockUnitPort, createData);

     
    expect(result).toEqual(mockUnit);
    expect(mockUnitPort.create).toHaveBeenCalledWith(createData);
  });

  it('deve lançar erro quando tema está vazio', async () => {
     
    const createData: CreateUnitDTO = {
      disciplina_id: 'subject-123',
      tema: '',
      descricao: 'Teste',
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

       
    await expect(
      createUnitUseCase(mockUnitPort, createData)
    ).rejects.toThrow('Tema é obrigatório');
  });

  it('deve lançar erro quando subject_id está vazio', async () => {
     
    const createData: CreateUnitDTO = {
      disciplina_id: '',
      tema: 'Frações',
      descricao: 'Teste',
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

       
    await expect(
      createUnitUseCase(mockUnitPort, createData)
    ).rejects.toThrow('Disciplina é obrigatória');
  });

  it('deve criar unidade sem descrição', async () => {
     
    const createData: CreateUnitDTO = {
      disciplina_id: 'subject-123',
      tema: 'Geometria Básica',
    };

    const mockUnit: Unit = {
      id: 'unit-456',
      disciplina_id: createData.disciplina_id,
      tema: createData.tema,
      gerado_ia: false,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn().mockResolvedValue(mockUnit),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

     
    const result = await createUnitUseCase(mockUnitPort, createData);

     
    expect(result).toEqual(mockUnit);
    expect(result.descricao).toBeUndefined();
  });

  it('deve criar unidade marcada como gerada por IA', async () => {
     
    const createData: CreateUnitDTO = {
      disciplina_id: 'subject-123',
      tema: 'Álgebra Elementar',
      descricao: 'Introdução à álgebra',
      gerado_ia: true,
    };

    const mockUnit: Unit = {
      id: 'unit-789',
      disciplina_id: createData.disciplina_id,
      tema: createData.tema,
      descricao: createData.descricao,
      gerado_ia: true,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn().mockResolvedValue(mockUnit),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

     
    const result = await createUnitUseCase(mockUnitPort, createData);

     
    expect(result.gerado_ia).toBe(true);
  });
});
