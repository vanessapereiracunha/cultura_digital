import { useState } from "react";
import { AdminSidebar } from "../../components/AdminSidebar";
import { AdminUsersLoadingState } from "../../components/AdminUsersLoadingState";
import type { AdminUsersProfileFilter } from "../../types/AdminUsersTypes";
import { useAdminUsersPage } from "../hooks/useAdminUsersPage";
import AdminUsersMainContent from "../components/AdminUsersMainContent";
import AdminUsersModals from "../components/AdminUsersModals";

export default function AdminUsersPage({ forcedProfile }: { forcedProfile?: AdminUsersProfileFilter }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    profile,
    municipalityId,
    search,
    isCreateUserOpen,
    createUserModalKey,
    isCreditsOpen,
    isImportOpen,
    userToDeactivate,
    deactivateError,
    userToEditId,
    editUserModalKey,
    municipalities,
    users,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    createUser,
    isCreating,
    updateUser,
    isUpdating,
    isDeactivating,
    isReactivating,
    municipalityById,
    userToEdit,
    activeItem,
    pageConfig,
    setCurrentPage,
    setIsCreateUserOpen,
    setIsCreditsOpen,
    setIsImportOpen,
    setUserToDeactivate,
    setDeactivateError,
    setUserToEditId,
    setMunicipalityId,
    setSearch,
    handleChangeProfile,
    handleOpenCreateUser,
    handleOpenEditUser,
    handleOpenDeactivateUser,
    handleImportUsers,
    handleConfirmToggleStatus,
  } = useAdminUsersPage(forcedProfile);

  if (isLoading) {
    return <AdminUsersLoadingState message="Carregando usuários..." activeItem={activeItem} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <AdminSidebar activeItem={activeItem} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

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
          <AdminUsersMainContent
            profile={profile}
            municipalityId={municipalityId}
            search={search}
            municipalities={municipalities}
            users={users}
            municipalityById={municipalityById}
            page={page}
            pageSize={pageSize}
            total={total}
            hasNextPage={hasNextPage}
            pageConfig={pageConfig}
            onChangeProfile={handleChangeProfile}
            onChangeMunicipalityId={(value) => {
              setCurrentPage(1);
              setMunicipalityId(value);
            }}
            onChangeSearch={(value) => {
              setCurrentPage(1);
              setSearch(value);
            }}
            onOpenCredits={() => setIsCreditsOpen(true)}
            onOpenImport={() => setIsImportOpen(true)}
            onOpenCreateUser={handleOpenCreateUser}
            onOpenEditUser={handleOpenEditUser}
            onOpenDeactivateUser={handleOpenDeactivateUser}
            onPrevPage={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            onNextPage={() => setCurrentPage((prev) => prev + 1)}
          />
        </main>
      </div>

      <AdminUsersModals
        isCreateUserOpen={isCreateUserOpen}
        createUserModalKey={createUserModalKey}
        isCreditsOpen={isCreditsOpen}
        isImportOpen={isImportOpen}
        userToDeactivate={userToDeactivate}
        deactivateError={deactivateError}
        userToEditId={userToEditId}
        userToEdit={userToEdit}
        editUserModalKey={editUserModalKey}
        municipalities={municipalities}
        pageConfig={pageConfig}
        isCreating={isCreating}
        isUpdating={isUpdating}
        isDeactivating={isDeactivating}
        isReactivating={isReactivating}
        onCloseCreateUser={() => setIsCreateUserOpen(false)}
        onCloseCredits={() => setIsCreditsOpen(false)}
        onCloseImport={() => setIsImportOpen(false)}
        onCloseEditUser={() => setUserToEditId(null)}
        onCloseDeactivateConfirm={() => {
          setUserToDeactivate(null);
          setDeactivateError("");
        }}
        onCreateUser={(data) => createUser.mutateAsync(data)}
        onUpdateUser={(data) => updateUser.mutateAsync({ userId: data.id, data })}
        onImportUsers={handleImportUsers}
        onConfirmToggleStatus={handleConfirmToggleStatus}
      />
    </div>
  );
}
