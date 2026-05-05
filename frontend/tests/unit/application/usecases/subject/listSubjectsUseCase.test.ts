import { describe, it, expect, vi } from 'vitest';
import { listSubjectsUseCase } from '@/application/usecases/subject/listSubjectsUseCase';
import type { SubjectPort } from '@/application/ports/subjectPort';
import type { Subject } from '@/domain/entities';
import type { PaginatedResult } from '@/application/ports/pagination';

describe('listSubjectsUseCase', () => {
  it('deve listar todas as disciplinas de um professor', async () => {
     
    const professorId = 'prof-123';
    const mockSubjects: Subject[] = [
      {
        id: 'subject-1',
        professor_id: professorId,
        nome: 'Matemática',
        area_ensino: 'Matemática',
        serie: '5º Ano',
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
      },
      {
        id: 'subject-2',
        professor_id: professorId,
        nome: 'Português',
        area_ensino: 'Português',
        serie: '5º Ano',
        descricao: 'Língua Portuguesa',
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
      },
    ];

    const paginated: PaginatedResult<Subject> = {
      items: mockSubjects,
      total: mockSubjects.length,
      page: 1,
      pageSize: 12,
      hasNextPage: false,
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn().mockResolvedValue(paginated),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

     
    const result = await listSubjectsUseCase(mockSubjectPort, professorId);

     
    expect(result).toEqual(paginated);
    expect(mockSubjectPort.list).toHaveBeenCalledWith(professorId, undefined);
    expect(result.items).toHaveLength(2);
  });

  it('deve retornar array vazio quando professor não tem disciplinas', async () => {
     
    const professorId = 'prof-456';
    const paginated: PaginatedResult<Subject> = {
      items: [],
      total: 0,
      page: 1,
      pageSize: 12,
      hasNextPage: false,
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn().mockResolvedValue(paginated),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

     
    const result = await listSubjectsUseCase(mockSubjectPort, professorId);

     
    expect(result).toEqual(paginated);
    expect(result.items).toHaveLength(0);
  });
});
