import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Sidebar } from '../../../../components/layout/Sidebar';
import LoadingState from '../../../../components/feedback/LoadingState';
import { useProfessorUnitsPage } from '../hooks/useProfessorUnitsPage';
import ProfessorUnitsHeader from '../components/ProfessorUnitsHeader';
import ProfessorUnitsListSection from '../components/ProfessorUnitsListSection';
import ProfessorUnitsModals from '../components/ProfessorUnitsModals';

export default function ProfessorUnitsPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pagination, setPagination] = useState({
    subjectId: subjectId || '',
    page: 1,
  });

  const locationSubjectName = (location.state as { subjectName?: string } | undefined)?.subjectName;
  const cachedSubjectName = subjectId ? sessionStorage.getItem(`subject-name-${subjectId}`) : null;
  const subjectName = locationSubjectName || cachedSubjectName || 'Disciplina';

  const currentPage = pagination.subjectId === (subjectId || '') ? pagination.page : 1;

  const {
    units,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    unitStatusById,
    isCreating,
    isUpdating,
    isDeleting,
    isSuggesting,
    suggestions,
    effectiveSubjectId,
    isCreateModalOpen,
    isEditModalOpen,
    isSuggestionsModalOpen,
    isDeleteModalOpen,
    selectedSuggestions,
    editingUnit,
    deletingUnit,
    createFormData,
    formError,
    globalError,
    suggestionsError,
    deleteError,
    costFeedback,
    isImportingSuggestions,
    isManualCreationBlocked,
    setIsCreateModalOpen,
    setIsEditModalOpen,
    setIsSuggestionsModalOpen,
    setIsDeleteModalOpen,
    setSelectedSuggestions,
    setSuggestionsError,
    handleOpenCreate,
    handleChangeCreateField,
    handleChangeEditField,
    handleCreate,
    handleOpenEdit,
    handleUpdate,
    handleOpenDelete,
    handleConfirmDelete,
    handleSuggest,
    toggleSuggestion,
    handleSaveSuggestions,
  } = useProfessorUnitsPage({
    subjectId: subjectId || '',
    currentPage,
  });
  if (isLoading) {
    return <LoadingState message="Carregando unidades..." />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <Sidebar activeItem="disciplinas" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            aria-label="Abrir menu"
          >
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <span className="text-sm font-semibold text-deep-blue">IPAAGS Digital</span>
        </header>

        <main className="flex-1 overflow-y-auto bg-background-light p-6 md:p-10">
        <div className="mx-auto max-w-7xl">
          <ProfessorUnitsHeader
            subjectName={subjectName}
            globalError={globalError}
            isSuggesting={isSuggesting}
            isCreating={isCreating}
            isUpdating={isUpdating}
            isDeleting={isDeleting}
            isCreateModalOpen={isCreateModalOpen}
            isEditModalOpen={isEditModalOpen}
            isImportingSuggestions={isImportingSuggestions}
            isManualCreationBlocked={isManualCreationBlocked}
            costFeedback={costFeedback}
            onSuggest={handleSuggest}
            onCreate={handleOpenCreate}
          />

          <ProfessorUnitsListSection
            units={units}
            page={page}
            pageSize={pageSize}
            total={total}
            hasNextPage={hasNextPage}
            subjectId={subjectId || ''}
            effectiveSubjectId={effectiveSubjectId}
            isDeleting={isDeleting}
            unitStatusById={unitStatusById}
            onPrevPage={() =>
              setPagination((prev) => ({
                subjectId: subjectId || '',
                page: Math.max((prev.subjectId === (subjectId || '') ? prev.page : 1) - 1, 1),
              }))
            }
            onNextPage={() =>
              setPagination((prev) => ({
                subjectId: subjectId || '',
                page: (prev.subjectId === (subjectId || '') ? prev.page : 1) + 1,
              }))
            }
            onNavigateToMaterials={navigate}
            onOpenEdit={handleOpenEdit}
            onOpenDelete={handleOpenDelete}
          />
        </div>
        </main>
      </div>

      <ProfessorUnitsModals
        isCreateModalOpen={isCreateModalOpen}
        isEditModalOpen={isEditModalOpen}
        isSuggestionsModalOpen={isSuggestionsModalOpen}
        isDeleteModalOpen={isDeleteModalOpen}
        createFormData={createFormData}
        editingUnit={editingUnit}
        deletingUnit={deletingUnit}
        selectedSuggestions={selectedSuggestions}
        suggestions={suggestions}
        formError={formError}
        deleteError={deleteError}
        suggestionsError={suggestionsError}
        isCreating={isCreating}
        isUpdating={isUpdating}
        isDeleting={isDeleting}
        isImportingSuggestions={isImportingSuggestions}
        onCloseCreate={() => setIsCreateModalOpen(false)}
        onCloseEdit={() => setIsEditModalOpen(false)}
        onCloseSuggestions={() => {
          setIsSuggestionsModalOpen(false);
          setSelectedSuggestions(new Set());
          setSuggestionsError('');
        }}
        onCloseDelete={() => setIsDeleteModalOpen(false)}
        onSubmitCreate={handleCreate}
        onSubmitEdit={handleUpdate}
        onConfirmDelete={handleConfirmDelete}
        onChangeCreateField={handleChangeCreateField}
        onChangeEditField={handleChangeEditField}
        onImportSuggestions={handleSaveSuggestions}
        onToggleSuggestion={toggleSuggestion}
      />
    </div>
  );
}
