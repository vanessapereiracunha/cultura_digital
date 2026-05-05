import ConfirmModal from '../../../../components/common/ConfirmModal';

interface SubjectDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  subjectName: string;
  isDeleting?: boolean;
  error?: string;
}

export function SubjectDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  subjectName,
  isDeleting = false,
  error,
}: SubjectDeleteModalProps) {
  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Excluir Disciplina"
      message={`Tem certeza que deseja excluir a disciplina "${subjectName}"? Esta ação não pode ser desfeita e todas as unidades e materiais relacionados serão removidos.`}
      confirmLabel="Sim, excluir"
      isLoading={isDeleting}
      variant="danger"
      error={error}
    />
  );
}