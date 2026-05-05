import { describe, it, expect, vi } from 'vitest';
import { deleteSubjectUseCase } from '@/application/usecases/subject/deleteSubjectUseCase';
import type { SubjectPort } from '@/application/ports/subjectPort';

describe('deleteSubjectUseCase', () => {
  it('deve excluir uma disciplina existente', async () => {
     
    const subjectId = 'subject-123';
    const mockSubject = {
      id: subjectId,
      professor_id: 'prof-123',
      nome: 'Matemática',
      area_ensino: 'Matemática',
      serie: '5º Ano',
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };
    
    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockSubject),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn().mockResolvedValue(undefined),
    };

     
    await deleteSubjectUseCase(mockSubjectPort, subjectId);

     
    expect(mockSubjectPort.getById).toHaveBeenCalledWith(subjectId);
    expect(mockSubjectPort.delete).toHaveBeenCalledWith(subjectId);
    expect(mockSubjectPort.delete).toHaveBeenCalledTimes(1);
  });

  it('deve lançar erro quando disciplina não existe', async () => {
     
    const subjectId = 'subject-inexistente';
    
    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn().mockResolvedValue(null),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

       
    await expect(
      deleteSubjectUseCase(mockSubjectPort, subjectId)
    ).rejects.toThrow('Disciplina não encontrada');
    expect(mockSubjectPort.delete).not.toHaveBeenCalled();
  });

  it('deve propagar erro quando exclusão falha', async () => {
     
    const subjectId = 'subject-123';
    const mockSubject = {
      id: subjectId,
      professor_id: 'prof-123',
      nome: 'Matemática',
      area_ensino: 'Matemática',
      serie: '5º Ano',
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };
    const mockError = new Error('Erro ao excluir disciplina');
    
    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockSubject),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn().mockRejectedValue(mockError),
    };

       
    await expect(
      deleteSubjectUseCase(mockSubjectPort, subjectId)
    ).rejects.toThrow('Erro ao excluir disciplina');
  });
});
