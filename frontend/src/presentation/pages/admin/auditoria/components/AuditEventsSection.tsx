import FormError from "../../../../components/forms/FormError";
import type { AuditLogItem } from "../hooks/useAuditLogs";
import { buildSimpleLogSentence, getStatusColorClasses, profileLabel, summarizeChange, summarizeDetails } from "../utils";

type AuditData = {
  items: AuditLogItem[];
  total: number;
  page: number;
  hasNextPage: boolean;
};

type Props = {
  data: AuditData | undefined;
  pageSize: number;
  page: number;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  error: unknown;
  onSelectLog: (log: AuditLogItem) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
};

export default function AuditEventsSection({
  data,
  pageSize,
  page,
  isLoading,
  isError,
  isFetching,
  error,
  onSelectLog,
  onPrevPage,
  onNextPage,
}: Props) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-semibold text-deep-blue">Eventos de Auditoria</h2>
        <p className="text-xs text-slate-500">{data?.total ?? 0} registros</p>
      </div>

      <p className="mb-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
        Mostrando <strong>{data?.items.length ?? 0}</strong> eventos de <strong>{data?.total ?? 0}</strong>.
      </p>

      {isLoading ? (
        <div className="flex items-center justify-center py-12" aria-live="polite" aria-busy="true">
          <span className="inline-flex items-center justify-center" aria-label="Carregando logs">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-deep-blue" />
          </span>
        </div>
      ) : isError ? (
        <div className="py-6">
          <FormError message={error instanceof Error ? error.message : "Falha ao carregar logs."} />
        </div>
      ) : (
        <>
          <div className="space-y-2.5">
            {(data?.items ?? []).map((item) => {
              const changeSummary = summarizeChange(item.details);
              const colorClasses = getStatusColorClasses(item.details, item.action);
              return (
                <article
                  key={item.id}
                  className={`rounded-lg border ${colorClasses.border} ${colorClasses.bg} p-3 text-sm text-slate-800`}
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[8px_minmax(0,1fr)_auto] sm:items-start sm:gap-3">
                    <span
                      className={`h-1 w-full rounded-full sm:h-full sm:w-1.5 ${
                        colorClasses.bg === "bg-red-50" ? "bg-red-500" : colorClasses.bg === "bg-green-50" ? "bg-green-500" : "bg-yellow-500"
                      }`}
                      aria-hidden="true"
                    />

                    <div className="min-w-0">
                      <p className="leading-relaxed">{buildSimpleLogSentence(item)}</p>
                      <p className="mt-1 text-xs text-slate-600">{changeSummary || summarizeDetails(item.details, item.action)}</p>
                      <p className="mt-1.5 text-[11px] text-slate-500">Perfil: {profileLabel(item.profile)}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectLog(item)}
                      className={`justify-self-start rounded-full border ${colorClasses.button} px-3 py-1 text-xs font-semibold transition-colors sm:justify-self-end`}
                    >
                      Ver detalhes
                    </button>
                  </div>
                </article>
              );
            })}

            {(data?.items.length ?? 0) === 0 ? (
              <div className="rounded-lg border border-slate-200 px-3 py-10 text-center text-sm text-slate-500">
                Nenhum evento encontrado para os filtros selecionados.
              </div>
            ) : null}
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-3 md:flex-row">
            <p className="text-sm text-slate-600">
              Página {data?.page ?? page} de {Math.max(1, Math.ceil((data?.total ?? 0) / pageSize))}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onPrevPage}
                disabled={page <= 1 || isFetching}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={onNextPage}
                disabled={!data?.hasNextPage || isFetching}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Próxima
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
