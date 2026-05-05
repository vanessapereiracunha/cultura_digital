import { useMemo, useState } from "react";

import { AdminSidebar } from "../../components/AdminSidebar";
import { type AuditLogItem, useAuditLogs } from "../hooks/useAuditLogs";
import AuditDetailsModal from "../components/AuditDetailsModal";
import AuditEventsSection from "../components/AuditEventsSection";
import AuditFiltersPanel from "../components/AuditFiltersPanel";
import { buildGroupedActionOptions } from "../utils";

export default function AdminAuditoriaPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  const [draftAction, setDraftAction] = useState("all");
  const [draftEntity, setDraftEntity] = useState("all");
  const [draftProfile, setDraftProfile] = useState("all");

  const [action, setAction] = useState("all");
  const [entity, setEntity] = useState("all");
  const [profile, setProfile] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const filters = useMemo(() => ({
    page,
    pageSize,
    action: action !== "all" ? action : undefined,
    entity: entity !== "all" ? entity : undefined,
    profile: profile !== "all" ? profile : undefined,
  }), [action, entity, page, profile]);

  const { data, isLoading, isFetching, isError, error } = useAuditLogs(filters);

  const groupedActionOptions = useMemo(() => buildGroupedActionOptions(data?.items ?? []), [data?.items]);

  const applyFilters = () => {
    setAction(draftAction);
    setEntity(draftEntity);
    setProfile(draftProfile);
    setPage(1);
  };

  const clearFilters = () => {
    setDraftAction("all");
    setDraftEntity("all");
    setDraftProfile("all");
    setAction("all");
    setEntity("all");
    setProfile("all");
    setPage(1);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <AdminSidebar activeItem="auditoria" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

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
            <div className="mb-8 flex flex-col justify-between gap-6 md:mb-10 xl:flex-row xl:items-end">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-deep-blue md:text-4xl">Auditoria do Sistema</h1>
                <p className="mt-1 max-w-2xl text-slate-500">
                  Acompanhe quem fez cada ação, quando aconteceu e em qual entidade do sistema
                </p>
              </div>
            </div>

            <AuditFiltersPanel
              draftEntity={draftEntity}
              draftAction={draftAction}
              draftProfile={draftProfile}
              groupedActionOptions={groupedActionOptions}
              isFetching={isFetching}
              onChangeDraftEntity={setDraftEntity}
              onChangeDraftAction={setDraftAction}
              onChangeDraftProfile={setDraftProfile}
              onClearFilters={clearFilters}
              onApplyFilters={applyFilters}
            />

            <AuditEventsSection
              data={data}
              page={page}
              pageSize={pageSize}
              isLoading={isLoading}
              isError={isError}
              isFetching={isFetching}
              error={error}
              onSelectLog={setSelectedLog}
              onPrevPage={() => setPage((prev) => Math.max(prev - 1, 1))}
              onNextPage={() => setPage((prev) => prev + 1)}
            />

            <AuditDetailsModal selectedLog={selectedLog} onClose={() => setSelectedLog(null)} />
          </div>
        </main>
      </div>
    </div>
  );
}
