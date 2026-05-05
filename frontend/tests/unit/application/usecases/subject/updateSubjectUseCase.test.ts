import { describe, it, expect, vi } from 'vitest';
import { updateSubjectUseCase } from '@/application/usecases/subject/updateSubjectUseCase';
import type { SubjectPort, UpdateSubjectDTO } from '@/application/ports/subjectPort';
import type { Subject } from '@/domain/entities';

describe('updateSubjectUseCase', () => {
  it('deve atualizar uma disciplina com dados válidos', async () => {
     
    const subjectId = 'subject-123';
    const updateData: UpdateSubjectDTO = {
      area_ensino: 'Matemática Avançada',
      serie: '6º Ano',
      descricao: 'Matemática para o 6º ano',
    };

    const mockExistingSubject: Subject = {
      id: subjectId,
      professor_id: 'prof-123',
      nome: 'Matemática',
      area_ensino: 'Matemática',
      serie: '5º Ano',
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUpdatedSubject: Subject = {
      id: subjectId,
      professor_id: 'prof-123',
      nome: 'Matemática',
      area_ensino: updateData.area_ensino!,
      serie: updateData.serie!,
      descricao: updateData.descricao,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockExistingSubject),
      create: vi.fn(),
      update: vi.fn().mockResolvedValue(mockUpdatedSubject),
      delete: vi.fn(),
    };

     
    const result = await updateSubjectUseCase(mockSubjectPort, subjectId, updateData);

     
    expect(result).toEqual(mockUpdatedSubject);
    expect(mockSubjectPort.getById).toHaveBeenCalledWith(subjectId);
    expect(mockSubjectPort.update).toHaveBeenCalledWith(subjectId, updateData);
  });

  it('deve permitir atualizar apenas alguns campos', async () => {
     
    const subjectId = 'subject-123';
    const updateData: UpdateSubjectDTO = {
      descricao: 'Nova descrição',
    };

    const mockExistingSubject: Subject = {
      id: subjectId,
      professor_id: 'prof-123',
      nome: 'Matemática',
      area_ensino: 'Matemática',
      serie: '5º Ano',
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUpdatedSubject: Subject = {
      id: subjectId,
      professor_id: 'prof-123',
      nome: 'Matemática',
      area_ensino: 'Matemática',
      serie: '5º Ano',
      descricao: updateData.descricao,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn().mockResolvedValue(mockExistingSubject),
      create: vi.fn(),
      update: vi.fn().mockResolvedValue(mockUpdatedSubject),
      delete: vi.fn(),
    };

     
    const result = await updateSubjectUseCase(mockSubjectPort, subjectId, updateData);

     
    expect(result).toEqual(mockUpdatedSubject);
    expect(mockSubjectPort.update).toHaveBeenCalledWith(subjectId, updateData);
  });

  it('deve aceitar campos vazios na atualização', async () => {
     
    const subjectId = 'subject-123';
    const updateData: UpdateSubjectDTO = {};

    const mockExistingSubject: Subject = {
      id: subjectId,
      professor_id: 'prof-123',
      nome: 'Matemática',
      area_ensino: 'Matemática',
      serie: '5º Ano',
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockUpdatedSubject: Subject = {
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
      getById: vi.fn().mockResolvedValue(mockExistingSubject),
      create: vi.fn(),
      update: vi.fn().mockResolvedValue(mockUpdatedSubject),
      delete: vi.fn(),
    };

     
    const result = await updateSubjectUseCase(mockSubjectPort, subjectId, updateData);

     
    expect(result).toEqual(mockUpdatedSubject);
  });

  it('deve lançar erro quando disciplina não existe', async () => {
     
    const subjectId = 'subject-inexistente';
    const updateData: UpdateSubjectDTO = {
      area_ensino: 'Nova área',
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn().mockResolvedValue(null),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

       
    await expect(
      updateSubjectUseCase(mockSubjectPort, subjectId, updateData)
    ).rejects.toThrow('Disciplina não encontrada');
    expect(mockSubjectPort.update).not.toHaveBeenCalled();
  });

  it('deve lançar erro ao tentar atualizar área para vazio', async () => {
     
    const subjectId = 'subject-123';
    const updateData: UpdateSubjectDTO = {
      area_ensino: '  ',
    };

    const mockExistingSubject: Subject = {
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
      getById: vi.fn().mockResolvedValue(mockExistingSubject),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

       
    await expect(
      updateSubjectUseCase(mockSubjectPort, subjectId, updateData)
    ).rejects.toThrow('Área de ensino não pode ser vazia');
  });

  it('deve lançar erro ao tentar atualizar série para vazio', async () => {
     
    const subjectId = 'subject-123';
    const updateData: UpdateSubjectDTO = {
      serie: '  ',
    };

    const mockExistingSubject: Subject = {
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
      getById: vi.fn().mockResolvedValue(mockExistingSubject),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

       
    await expect(
      updateSubjectUseCase(mockSubjectPort, subjectId, updateData)
    ).rejects.toThrow('Série não pode ser vazia');
  });
});
