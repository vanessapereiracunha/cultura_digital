import { ManagerSidebar } from "../../components/ManagerSidebar";
import {
  ManagerTeachersActionsBar,
  ManagerTeachersHeader,
  ManagerTeachersLoadingState,
  ManagerTeachersPagination,
} from "../components/ManagerTeachersLayout";
import { useManagerTeachersPage } from "../hooks/useManagerTeachersPage";
import { ManagerTeachersTable } from "../components/ManagerTeachersTable";
import { ManagerTeacherProfileModal } from "../components/ManagerTeacherProfileModal";

export default function ManagerTeachersPage() {
  const {
    search,
    statusFilter,
    page,
    pageSize,
    total,
    hasNextPage,
    users,
    isLoading,
    sidebarOpen,
    municipalityById,
    selectedTeacher,
    selectedTeacherMunicipality,
    setSearch,
    setStatusFilter,
    setCurrentPage,
    setSidebarOpen,
    setSelectedTeacherId,
  } = useManagerTeachersPage();

  if (isLoading) {
    return <ManagerTeachersLoadingState message="Carregando professores..." />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <ManagerSidebar activeItem="professores" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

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
        <div className="mx-auto flex max-w-7xl flex-col">
          <ManagerTeachersHeader />
          <ManagerTeachersActionsBar
            search={search}
            onChangeSearch={(value) => {
              setCurrentPage(1);
              setSearch(value);
            }}
            statusFilter={statusFilter}
            onChangeStatusFilter={(value) => {
              setCurrentPage(1);
              setStatusFilter(value);
            }}
          />
          <ManagerTeachersTable
            users={users}
            municipalityById={municipalityById}
            onViewProfile={(teacherId) => setSelectedTeacherId(teacherId)}
          />
          <ManagerTeachersPagination
            page={page}
            pageSize={pageSize}
            total={total}
            hasNextPage={hasNextPage}
            onPrev={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            onNext={() => setCurrentPage((prev) => prev + 1)}
          />
        </div>
        </main>
      </div>

      <ManagerTeacherProfileModal
        teacher={selectedTeacher}
        municipalityLabel={selectedTeacherMunicipality}
        onClose={() => setSelectedTeacherId(null)}
      />
    </div>
  );
}
