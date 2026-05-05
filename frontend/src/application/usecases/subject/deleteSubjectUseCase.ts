import type { SubjectPort } from '../../ports/subjectPort';

export async function deleteSubjectUseCase(
  subjectRepository: SubjectPort,
  id: string
): Promise<void> {
  const subject = await subjectRepository.getById(id);

  if (!subject) {
    throw new Error('Disciplina não encontrada');
  }

  await subjectRepository.delete(id);
}