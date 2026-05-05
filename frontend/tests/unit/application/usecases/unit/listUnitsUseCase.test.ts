import { describe, it, expect, vi } from 'vitest';
import { listUnitsUseCase } from '@/application/usecases/unit/listUnitsUseCase';
import type { UnitPort } from '@/application/ports/unitPort';
import type { Unit } from '@/domain/entities';
import type { PaginatedResult } from '@/application/ports/pagination';

describe('listUnitsUseCase', () => {
  it('deve listar todas as unidades de uma disciplina', async () => {
     
    const subjectId = 'subject-123';
    const mockUnits: Unit[] = [
      {
        id: 'unit-1',
        disciplina_id: subjectId,
        tema: 'Frações',
        descricao: 'Introdução às frações',
        gerado_ia: false,
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
      },
      {
        id: 'unit-2',
        disciplina_id: subjectId,
        tema: 'Números Decimais',
        gerado_ia: true,
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
      },
    ];

    const paginated: PaginatedResult<Unit> = {
      items: mockUnits,
      total: mockUnits.length,
      page: 1,
      pageSize: 12,
      hasNextPage: false,
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn().mockResolvedValue(paginated),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

     
    const result = await listUnitsUseCase(mockUnitPort, subjectId);

     
    expect(result).toEqual(paginated);
    expect(mockUnitPort.listBySubject).toHaveBeenCalledWith(subjectId, undefined);
    expect(result.items).toHaveLength(2);
  });

  it('deve retornar array vazio quando disciplina não tem unidades', async () => {
     
    const subjectId = 'subject-456';
    const paginated: PaginatedResult<Unit> = {
      items: [],
      total: 0,
      page: 1,
      pageSize: 12,
      hasNextPage: false,
    };

    const mockUnitPort: UnitPort = {
      listBySubject: vi.fn().mockResolvedValue(paginated),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

     
    const result = await listUnitsUseCase(mockUnitPort, subjectId);

     
    expect(result).toEqual(paginated);
    expect(result.items).toHaveLength(0);
  });
});
