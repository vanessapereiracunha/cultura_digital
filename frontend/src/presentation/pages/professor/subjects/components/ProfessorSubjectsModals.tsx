import { SubjectDeleteModal } from './SubjectDeleteModal';
import { SubjectFormModal } from './SubjectFormModal';

interface SubjectFormData {
  nome: string;
  area_ensino: string;
  serie: string;
  descricao: string;
}

interface ProfessorSubjectsModalsProps {
  isCreateModalOpen: boolean;
  isEditModalOpen: boolean;
  isDeleteModalOpen: boolean;
  createFormData: SubjectFormData;
  editingSubject: SubjectFormData | null;
  deletingSubject: { id: string; nome: string } | null;
  createError: string;
  editError: string;
  deleteError: string;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  authorizedDisciplines: string[];
  editAvailableDisciplines: string[];
  onCloseCreate: () => void;
  onCloseEdit: () => void;
  onCloseDelete: () => void;
  onSubmitCreate: () => Promise<void>;
  onSubmitEdit: () => Promise<void>;
  onConfirmDelete: () => Promise<void>;
  onChangeCreateField: (field: keyof SubjectFormData, value: string) => void;
  onChangeEditField: (field: keyof SubjectFormData, value: string) => void;
}

export default function ProfessorSubjectsModals({
  isCreateModalOpen,
  isEditModalOpen,
  isDeleteModalOpen,
  createFormData,
  editingSubject,
  deletingSubject,
  createError,
  editError,
  deleteError,
  isCreating,
  isUpdating,
  isDeleting,
  authorizedDisciplines,
  editAvailableDisciplines,
  onCloseCreate,
  onCloseEdit,
  onCloseDelete,
  onSubmitCreate,
  onSubmitEdit,
  onConfirmDelete,
  onChangeCreateField,
  onChangeEditField,
}: ProfessorSubjectsModalsProps) {
  return (
    <>
      <SubjectFormModal
        isOpen={isCreateModalOpen}
        onClose={onCloseCreate}
        onSubmit={onSubmitCreate}
        formData={createFormData}
        onChange={onChangeCreateField}
        availableDisciplines={authorizedDisciplines}
        isLoading={isCreating}
        error={createError}
        mode="create"
      />

      {editingSubject ? (
        <SubjectFormModal
          isOpen={isEditModalOpen}
          onClose={onCloseEdit}
          onSubmit={onSubmitEdit}
          formData={editingSubject}
          onChange={onChangeEditField}
          availableDisciplines={editAvailableDisciplines}
          isLoading={isUpdating}
          error={editError}
          mode="edit"
        />
      ) : null}

      {deletingSubject ? (
        <SubjectDeleteModal
          isOpen={isDeleteModalOpen}
          onClose={onCloseDelete}
          onConfirm={onConfirmDelete}
          subjectName={deletingSubject.nome}
          isDeleting={isDeleting}
          error={deleteError}
        />
      ) : null}
    </>
  );
}
