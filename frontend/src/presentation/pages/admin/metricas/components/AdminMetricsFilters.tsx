import FormError from "../../../../components/forms/FormError";

type GroupedMunicipality = {
  key: string;
  label: string;
  items: Array<{ id: string; name: string; state: string }>;
};

type Props = {
  draftMunicipalityId: string;
  draftStartDate: string;
  draftEndDate: string;
  groupedMunicipalities: GroupedMunicipality[];
  isFetching: boolean;
  isExportingPdf?: boolean;
  dateError: string;
  onChangeMunicipality: (value: string) => void;
  onChangeStartDate: (value: string) => void;
  onChangeEndDate: (value: string) => void;
  onApplyFilters: () => void;
  onDownloadPdf: () => void;
};

export default function AdminMetricsFilters({
  draftMunicipalityId,
  draftStartDate,
  draftEndDate,
  groupedMunicipalities,
  isFetching,
  isExportingPdf,
  dateError,
  onChangeMunicipality,
  onChangeStartDate,
  onChangeEndDate,
  onApplyFilters,
  onDownloadPdf,
}: Props) {
  return (
    <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:mb-8 md:p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-deep-blue">Filtros de Relatório</h2>
        <p className="mt-1 text-sm text-slate-500">Escolha o município e o período para atualizar os gráficos.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,0.8fr)]">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Município</label>
          <select
            value={draftMunicipalityId}
            onChange={(event) => onChangeMunicipality(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
          >
            <option value="all">Todos os Municípios</option>
            {groupedMunicipalities.map((group) => (
              <optgroup key={group.key} label={group.label}>
                {group.items.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} - {m.state}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Data Inicial</label>
          <input
            type="date"
            value={draftStartDate}
            onChange={(event) => onChangeStartDate(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Data Final</label>
          <input
            type="date"
            value={draftEndDate}
            onChange={(event) => onChangeEndDate(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2 lg:flex lg:justify-end">
        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={isExportingPdf}
          className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 lg:w-auto"
        >
          {isExportingPdf ? "Gerando PDF..." : "Exportar Relatório"}
        </button>

        <button
          type="button"
          onClick={onApplyFilters}
          disabled={isFetching}
          className="inline-flex w-full items-center justify-center rounded-lg bg-deep-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-60 lg:w-auto"
        >
          Filtrar
        </button>
      </div>

      <div className="mt-3">
        <FormError message={dateError} />
      </div>
    </section>
  );
}
