import { describe, it, expect, vi } from 'vitest';
import { createSubjectUseCase } from '@/application/usecases/subject/createSubjectUseCase';
import type { SubjectPort, CreateSubjectDTO } from '@/application/ports/subjectPort';
import type { Subject } from '@/domain/entities';

describe('createSubjectUseCase', () => {
  it('deve criar uma disciplina com dados válidos', async () => {
     
    const professorId = 'prof-123';
    const createData: CreateSubjectDTO = {
      nome: 'Matemática',
      area_ensino: 'Matemática',
      serie: '5º Ano',
      descricao: 'Disciplina de matemática para o 5º ano',
    };

    const mockSubject: Subject = {
      id: 'subject-123',
      professor_id: professorId,
      nome: createData.nome,
      area_ensino: createData.area_ensino,
      serie: createData.serie,
      descricao: createData.descricao,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn(),
      create: vi.fn().mockResolvedValue(mockSubject),
      update: vi.fn(),
      delete: vi.fn(),
    };

     
    const result = await createSubjectUseCase(
      mockSubjectPort,
      professorId,
      createData
    );

     
    expect(result).toEqual(mockSubject);
    expect(mockSubjectPort.create).toHaveBeenCalledWith(professorId, createData);
  });

  it('deve lançar erro quando nome está vazio', async () => {
     
    const professorId = 'prof-123';
    const createData: CreateSubjectDTO = {
      nome: '',
      area_ensino: 'Matemática',
      serie: '5º Ano',
      descricao: 'Teste',
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

       
    await expect(
      createSubjectUseCase(mockSubjectPort, professorId, createData)
    ).rejects.toThrow('Nome da disciplina é obrigatório');
  });

  it('deve lançar erro quando área de ensino está vazia', async () => {
     
    const professorId = 'prof-123';
    const createData: CreateSubjectDTO = {
      nome: 'Matemática',
      area_ensino: '',
      serie: '5º Ano',
      descricao: 'Teste',
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

       
    await expect(
      createSubjectUseCase(mockSubjectPort, professorId, createData)
    ).rejects.toThrow('Área de ensino é obrigatória');
  });

  it('deve lançar erro quando série está vazia', async () => {
     
    const professorId = 'prof-123';
    const createData: CreateSubjectDTO = {
      nome: 'Matemática',
      area_ensino: 'Matemática',
      serie: '',
      descricao: 'Teste',
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

       
    await expect(
      createSubjectUseCase(mockSubjectPort, professorId, createData)
    ).rejects.toThrow('Série é obrigatória');
  });

  it('deve criar disciplina sem descrição', async () => {
     
    const professorId = 'prof-123';
    const createData: CreateSubjectDTO = {
      nome: 'Português',
      area_ensino: 'Português',
      serie: '3º Ano',
    };

    const mockSubject: Subject = {
      id: 'subject-456',
      professor_id: professorId,
      nome: createData.nome,
      area_ensino: createData.area_ensino,
      serie: createData.serie,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    };

    const mockSubjectPort: SubjectPort = {
      list: vi.fn(),
      getById: vi.fn(),
      create: vi.fn().mockResolvedValue(mockSubject),
      update: vi.fn(),
      delete: vi.fn(),
    };

     
    const result = await createSubjectUseCase(
      mockSubjectPort,
      professorId,
      createData
    );

     
    expect(result).toEqual(mockSubject);
    expect(result.descricao).toBeUndefined();
  });
});
