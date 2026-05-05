import { useState } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import { SettingsSidebar } from "../../../settings/components/SettingsSidebar";
import { useChangePasswordForm } from "../hooks/useChangePasswordForm";
import ChangePasswordFormPanel from "../components/ChangePasswordFormPanel";
import ChangePasswordSuccessPanel from "../components/ChangePasswordSuccessPanel";

export default function ChangePasswordPage() {
  const { user } = useAuth();
  const {
    currentPassword,
    newPassword,
    confirmPassword,
    isLoading,
    error,
    success,
    setCurrentPassword,
    setNewPassword,
    setConfirmPassword,
    handleSubmit,
  } = useChangePasswordForm();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (success) {
    return (
      <div className="flex h-screen w-full overflow-hidden bg-background-light">
        <SettingsSidebar profile={user?.profile} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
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
            <ChangePasswordSuccessPanel />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <SettingsSidebar profile={user?.profile} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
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
          <ChangePasswordFormPanel
            currentPassword={currentPassword}
            newPassword={newPassword}
            confirmPassword={confirmPassword}
            isLoading={isLoading}
            error={error}
            onSubmit={handleSubmit}
            onChangeCurrentPassword={setCurrentPassword}
            onChangeNewPassword={setNewPassword}
            onChangeConfirmPassword={setConfirmPassword}
          />
        </main>
      </div>
    </div>
  );
}