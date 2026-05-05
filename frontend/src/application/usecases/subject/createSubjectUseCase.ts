import type { CreateSubjectDTO, SubjectPort } from '../../ports/subjectPort';
import type { Subject } from '../../../domain/entities';

export async function createSubjectUseCase(
  subjectRepository: SubjectPort,
  professorId: string,
  data: CreateSubjectDTO
): Promise<Subject> {
  if (!data.nome?.trim()) {
    throw new Error('Nome da disciplina é obrigatório');
  }

  if (!data.area_ensino?.trim()) {
    throw new Error('Área de ensino é obrigatória');
  }

  if (!data.serie?.trim()) {
    throw new Error('Série é obrigatória');
  }

  return await subjectRepository.create(professorId, data);
}