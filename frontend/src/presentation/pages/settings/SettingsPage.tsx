import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useMunicipalities } from "../../hooks/useMunicipalities";
import { SettingsSidebar } from "./components/SettingsSidebar";

export default function SettingsPage() {
  const { user } = useAuth();
  const { data: municipalities = [] } = useMunicipalities();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const municipalityName = municipalities.find(m => m.id === user?.municipalityId)?.name || "-";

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
        <div className="mx-auto max-w-7xl">
          <header className="mb-10">
            <h1 className="text-3xl font-bold tracking-tight text-deep-blue">Configurações</h1>
            <p className="mt-2 text-slate-500">Gerencie seus dados pessoais, segurança e preferências</p>
          </header>

          <div className="space-y-6">
            <article className="rounded-xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
                <h2 className="text-lg font-semibold text-deep-blue">Dados Pessoais</h2>
              </div>
              <div className="grid grid-cols-1 gap-x-8 gap-y-4 p-6 sm:grid-cols-2">
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">Nome</span>
                  <p className="mt-1 text-sm text-slate-800">{user?.name || "-"}</p>
                </div>
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">E-mail</span>
                  <p className="mt-1 text-sm text-slate-800">{user?.email || "-"}</p>
                </div>
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">Telefone</span>
                  <p className="mt-1 text-sm text-slate-800">{user?.phone || "-"}</p>
                </div>
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">Município</span>
                  <p className="mt-1 text-sm text-slate-800">{municipalityName}</p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">Endereço</span>
                  <p className="mt-1 text-sm text-slate-800">{user?.address || "-"}</p>
                </div>
              </div>
            </article>

            <article className="rounded-xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
                <h2 className="text-lg font-semibold text-deep-blue">Segurança</h2>
              </div>
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-800">Senha da conta</p>
                  <p className="mt-0.5 text-xs text-slate-400">Altere sua senha de acesso ao sistema.</p>
                </div>
                <Link
                  to="/login/change-password"
                  className="inline-flex items-center justify-center rounded-lg bg-deep-blue px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-deep-blue/90"
                >
                  Alterar senha
                </Link>
              </div>
            </article>
          </div>
        </div>
        </main>
      </div>
    </div>
  );
}
