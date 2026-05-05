import FormError from "../../../../components/forms/FormError";

interface ManagerDashboardFiltersProps {
  startDate: string;
  endDate: string;
  onChangeStartDate: (value: string) => void;
  onChangeEndDate: (value: string) => void;
  onApply: () => void;
  onDownloadPdf: () => void;
  isApplying?: boolean;
  isExportingPdf?: boolean;
  dateError?: string;
}

export function ManagerDashboardFilters({
  startDate,
  endDate,
  onChangeStartDate,
  onChangeEndDate,
  onApply,
  onDownloadPdf,
  isApplying,
  isExportingPdf,
  dateError,
}: ManagerDashboardFiltersProps) {
  return (
    <section className="mb-8">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] lg:items-end">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Data Inicial</label>
            <input
              type="date"
              value={startDate}
              onChange={(event) => onChangeStartDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Data Final</label>
            <input
              type="date"
              value={endDate}
              onChange={(event) => onChangeEndDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
            />
          </div>

          <button
            onClick={onApply}
            disabled={isApplying}
            className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
          >
            Filtrar
          </button>

          <button
            onClick={onDownloadPdf}
            disabled={isExportingPdf}
            className="inline-flex w-full items-center justify-center rounded-lg bg-deep-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-70 md:w-auto"
          >
            {isExportingPdf ? "Gerando PDF..." : "Baixar Relatório PDF"}
          </button>
        </div>

        <div className="mt-3">
          <FormError message={dateError} />
        </div>
      </div>
    </section>
  );
}
