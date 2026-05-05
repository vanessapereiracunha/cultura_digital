import { ManagerSidebar } from "../../components/ManagerSidebar";
import PaginationBar from "../../../../components/common/PaginationBar";

export function ManagerTeachersHeader() {
  return (
    <header className="mb-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight text-deep-blue md:text-4xl">Professores</h2>
        <p className="mt-1 max-w-2xl text-slate-500">Gerencie e consulte os docentes cadastrados no município.</p>
      </div>
    </header>
  );
}

interface ManagerTeachersActionsBarProps {
  search: string;
  onChangeSearch: (value: string) => void;
  statusFilter: "all" | "active" | "inactive";
  onChangeStatusFilter: (value: "all" | "active" | "inactive") => void;
}

export function ManagerTeachersActionsBar({
  search,
  onChangeSearch,
  statusFilter,
  onChangeStatusFilter,
}: ManagerTeachersActionsBarProps) {
  return (
    <section className="mb-8">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,220px)] md:items-end">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Buscar</label>
          <input
            value={search}
            onChange={(event) => onChangeSearch(event.target.value)}
            placeholder="Buscar por nome ou email..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Status</label>
          <select
            value={statusFilter}
            onChange={(event) => onChangeStatusFilter(event.target.value as "all" | "active" | "inactive")}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
          >
            <option value="all">Todos</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
          </select>
        </div>

        </div>
      </div>
    </section>
  );
}

export function ManagerTeachersPagination({
  page,
  pageSize,
  total,
  hasNextPage,
  onPrev,
  onNext,
}: {
  page: number;
  pageSize: number;
  total: number;
  hasNextPage: boolean;
  onPrev: () => void;
  onNext: () => void;
}) {
  const label = total === 1 ? "professor" : "professores";

  return (
    <footer className="pb-2">
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <PaginationBar
          page={page}
          pageSize={pageSize}
          total={total}
          hasNextPage={hasNextPage}
          onPrev={onPrev}
          onNext={onNext}
          itemLabel={label}
          verb="Exibindo"
          containerClassName="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
          textClassName="text-sm text-slate-600"
          valueClassName="font-bold text-deep-blue"
          buttonClassName="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:text-slate-400"
        />
      </div>
    </footer>
  );
}

export function ManagerTeachersLoadingState({ message }: { message: string }) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <ManagerSidebar activeItem="professores" />
      <main className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <div className="relative mx-auto mb-4 h-12 w-12">
            <div className="absolute h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-primary"></div>
          </div>
          <p className="text-sm font-medium text-slate-600">{message}</p>
        </div>
      </main>
    </div>
  );
}
