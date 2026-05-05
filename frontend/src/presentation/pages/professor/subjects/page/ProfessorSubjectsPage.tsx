import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../hooks/useAuth';
import { useSubjects } from '../hooks/useSubjects';
import { Sidebar } from '../../../../components/layout/Sidebar';
import LoadingState from '../../../../components/feedback/LoadingState';
import { useProfessorSubjectsPage } from '../hooks/useProfessorSubjectsPage';
import ProfessorSubjectsContent from '../components/ProfessorSubjectsContent';
import ProfessorSubjectsModals from '../components/ProfessorSubjectsModals';

export default function ProfessorSubjectsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const {
    subjects,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    createSubject,
    updateSubject,
    deleteSubject,
    isCreating,
    isUpdating,
    isDeleting,
  } = useSubjects(user?.id || '', { page: currentPage, pageSize: 12 });
  const authorizedDisciplines = useMemo(
    () => user?.authorizedDisciplines.map((discipline) => discipline.name) ?? [],
    [user]
  );

  const handleNavigateToUnits = (subject: { id: string; nome: string }) => {
    sessionStorage.setItem(`subject-name-${subject.id}`, subject.nome);
    navigate(`/subjects/${subject.id}/units`, { state: { subjectName: subject.nome } });
  };

  const {
    isCreateModalOpen,
    createFormData,
    createError,
    isEditModalOpen,
    editingSubject,
    editError,
    isDeleteModalOpen,
    deletingSubject,
    deleteError,
    openMenuId,
    setOpenMenuId,
    setIsCreateModalOpen,
    setIsEditModalOpen,
    setIsDeleteModalOpen,
    handleOpenCreate,
    handleCreate,
    handleChangeCreateField,
    handleOpenEdit,
    handleUpdate,
    handleChangeEditField,
    handleOpenDelete,
    handleConfirmDelete,
    handleOpenUnits,
  } = useProfessorSubjectsPage({
    authorizedDisciplines,
    createSubject,
    updateSubject,
    deleteSubject,
    onNavigateToUnits: handleNavigateToUnits,
  });

  if (isLoading) {
    return <LoadingState message="Carregando disciplinas..." />;
  }

  const editAvailableDisciplines = editingSubject
    ? Array.from(new Set([...authorizedDisciplines, editingSubject.nome]))
    : authorizedDisciplines;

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
          <ProfessorSubjectsContent
            subjects={subjects}
            total={total}
            page={page}
            pageSize={pageSize}
            hasNextPage={hasNextPage}
            openMenuId={openMenuId}
            authorizedDisciplines={authorizedDisciplines}
            isDeleting={isDeleting}
            onPrevPage={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            onNextPage={() => setCurrentPage((prev) => prev + 1)}
            onToggleMenu={(subjectId) =>
              setOpenMenuId((current) => (current === subjectId ? null : subjectId))
            }
            onOpenUnits={handleOpenUnits}
            onOpenEdit={(subject) => {
              handleOpenEdit(subject);
              setOpenMenuId(null);
            }}
            onOpenDelete={(subjectId, subjectName) => {
              handleOpenDelete(subjectId, subjectName);
              setOpenMenuId(null);
            }}
            onOpenCreate={handleOpenCreate}
          />
        </main>
      </div>

      <ProfessorSubjectsModals
        isCreateModalOpen={isCreateModalOpen}
        isEditModalOpen={isEditModalOpen}
        isDeleteModalOpen={isDeleteModalOpen}
        createFormData={createFormData}
        editingSubject={editingSubject}
        deletingSubject={deletingSubject}
        createError={createError}
        editError={editError}
        deleteError={deleteError}
        isCreating={isCreating}
        isUpdating={isUpdating}
        isDeleting={isDeleting}
        authorizedDisciplines={authorizedDisciplines}
        editAvailableDisciplines={editAvailableDisciplines}
        onCloseCreate={() => setIsCreateModalOpen(false)}
        onCloseEdit={() => setIsEditModalOpen(false)}
        onCloseDelete={() => setIsDeleteModalOpen(false)}
        onSubmitCreate={handleCreate}
        onSubmitEdit={handleUpdate}
        onConfirmDelete={handleConfirmDelete}
        onChangeCreateField={handleChangeCreateField}
        onChangeEditField={handleChangeEditField}
      />
    </div>
  );
}