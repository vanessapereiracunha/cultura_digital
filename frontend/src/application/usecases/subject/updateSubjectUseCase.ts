import type { UpdateSubjectDTO, SubjectPort } from '../../ports/subjectPort';
import type { Subject } from '../../../domain/entities';

export async function updateSubjectUseCase(
  subjectRepository: SubjectPort,
  id: string,
  data: UpdateSubjectDTO
): Promise<Subject> {
  const subject = await subjectRepository.getById(id);

  if (!subject) {
    throw new Error('Disciplina não encontrada');
  }

  if (data.area_ensino !== undefined && !data.area_ensino.trim()) {
    throw new Error('Área de ensino não pode ser vazia');
  }

  if (data.serie !== undefined && !data.serie.trim()) {
    throw new Error('Série não pode ser vazia');
  }

  return await subjectRepository.update(id, data);
}