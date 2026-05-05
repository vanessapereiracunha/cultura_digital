import ConfirmModal from '../../../../components/common/ConfirmModal';
import { UnitFormModal } from './UnitFormModal';
import { UnitSuggestionsModal } from './UnitSuggestionsModal';

interface UnitFormData {
  tema: string;
  descricao: string;
}

interface EditableUnit extends UnitFormData {
  id: string;
}

interface ProfessorUnitsModalsProps {
  isCreateModalOpen: boolean;
  isEditModalOpen: boolean;
  isSuggestionsModalOpen: boolean;
  isDeleteModalOpen: boolean;
  createFormData: UnitFormData;
  editingUnit: EditableUnit | null;
  deletingUnit: { id: string; tema: string } | null;
  selectedSuggestions: Set<string>;
  suggestions: Array<{ id: string; tema: string; descricao?: string }>;
  formError: string;
  deleteError: string;
  suggestionsError: string;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  isImportingSuggestions: boolean;
  onCloseCreate: () => void;
  onCloseEdit: () => void;
  onCloseSuggestions: () => void;
  onCloseDelete: () => void;
  onSubmitCreate: () => Promise<void>;
  onSubmitEdit: (unit: EditableUnit) => Promise<void>;
  onConfirmDelete: (unit: { id: string; tema: string }) => Promise<void>;
  onChangeCreateField: (field: keyof UnitFormData, value: string) => void;
  onChangeEditField: (field: keyof UnitFormData, value: string) => void;
  onImportSuggestions: () => Promise<void>;
  onToggleSuggestion: (id: string) => void;
}

export default function ProfessorUnitsModals({
  isCreateModalOpen,
  isEditModalOpen,
  isSuggestionsModalOpen,
  isDeleteModalOpen,
  createFormData,
  editingUnit,
  deletingUnit,
  selectedSuggestions,
  suggestions,
  formError,
  deleteError,
  suggestionsError,
  isCreating,
  isUpdating,
  isDeleting,
  isImportingSuggestions,
  onCloseCreate,
  onCloseEdit,
  onCloseSuggestions,
  onCloseDelete,
  onSubmitCreate,
  onSubmitEdit,
  onConfirmDelete,
  onChangeCreateField,
  onChangeEditField,
  onImportSuggestions,
  onToggleSuggestion,
}: ProfessorUnitsModalsProps) {
  return (
    <>
      <UnitFormModal
        isOpen={isCreateModalOpen}
        onClose={onCloseCreate}
        onSubmit={onSubmitCreate}
        formData={createFormData}
        onChange={onChangeCreateField}
        isLoading={isCreating}
        error={formError}
        mode="create"
      />

      {editingUnit ? (
        <UnitFormModal
          isOpen={isEditModalOpen}
          onClose={onCloseEdit}
          onSubmit={() => onSubmitEdit(editingUnit)}
          formData={{ tema: editingUnit.tema, descricao: editingUnit.descricao }}
          onChange={onChangeEditField}
          isLoading={isUpdating}
          error={formError}
          mode="edit"
        />
      ) : null}

      <UnitSuggestionsModal
        isOpen={isSuggestionsModalOpen}
        onClose={onCloseSuggestions}
        onImport={onImportSuggestions}
        suggestions={suggestions}
        selectedSuggestions={selectedSuggestions}
        onToggleSuggestion={onToggleSuggestion}
        isImporting={isImportingSuggestions}
        error={suggestionsError}
      />

      {deletingUnit ? (
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={onCloseDelete}
          onConfirm={() => onConfirmDelete(deletingUnit)}
          title="Excluir Unidade"
          message={`Tem certeza que deseja excluir a unidade "${deletingUnit.tema}"? Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          variant="danger"
          isLoading={isDeleting}
          error={deleteError}
        />
      ) : null}
    </>
  );
}
