import { QUICK_ENTITIES, type GroupedActionOption } from "../constants";

type Props = {
  draftEntity: string;
  draftAction: string;
  draftProfile: string;
  groupedActionOptions: GroupedActionOption[];
  isFetching: boolean;
  onChangeDraftEntity: (value: string) => void;
  onChangeDraftAction: (value: string) => void;
  onChangeDraftProfile: (value: string) => void;
  onClearFilters: () => void;
  onApplyFilters: () => void;
};

export default function AuditFiltersPanel({
  draftEntity,
  draftAction,
  draftProfile,
  groupedActionOptions,
  isFetching,
  onChangeDraftEntity,
  onChangeDraftAction,
  onChangeDraftProfile,
  onClearFilters,
  onApplyFilters,
}: Props) {
  return (
    <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:mb-8 md:p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-deep-blue">Filtros</h2>
        <p className="mt-1 text-sm text-slate-500">Escolha a área, a ação e o perfil para filtrar os registros.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Área</label>
          <select
            value={draftEntity}
            onChange={(event) => onChangeDraftEntity(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
          >
            <option value="all">Todas as áreas</option>
            {QUICK_ENTITIES.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Ação</label>
          <select
            value={draftAction}
            onChange={(event) => onChangeDraftAction(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
          >
            <optgroup label="Geral">
              <option value="all">Todas as ações</option>
            </optgroup>
            {groupedActionOptions.map((group) => (
              <optgroup key={group.entityKey} label={group.label}>
                {group.options.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Perfil</label>
          <select
            value={draftProfile}
            onChange={(event) => onChangeDraftProfile(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
          >
            <option value="all">Todos</option>
            <option value="ipaags">IPAAGS</option>
            <option value="gestor">Gestor</option>
            <option value="professor">Professor</option>
          </select>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2 lg:flex lg:justify-end">
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 lg:w-auto"
        >
          Limpar filtros
        </button>

        <button
          type="button"
          onClick={onApplyFilters}
          disabled={isFetching}
          className="inline-flex w-full items-center justify-center rounded-lg bg-deep-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-60 lg:w-auto"
        >
          Buscar
        </button>
      </div>
    </section>
  );
}
