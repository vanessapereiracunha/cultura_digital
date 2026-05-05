import { useMemo, useRef, useState } from "react";
import { AdminSidebar } from "../../components/AdminSidebar";
import { useMetrics } from "../../../../hooks/useMetrics";
import { useMunicipalities } from "../../../../hooks/useMunicipalities";
import MetricsTrendChart from "../../../../components/metrics/MetricsTrendChart";
import MetricsMaterialsPie from "../../../../components/metrics/MetricsMaterialsPie";
import MetricsAreaPie from "../../../../components/metrics/MetricsAreaPie";
import { groupMunicipalitiesForSelect } from "../../../../../shared/piauiMunicipalityMesorregion";
import AdminMetricsFilters from "../components/AdminMetricsFilters";
import AdminMetricsSummaryCards from "../components/AdminMetricsSummaryCards";
import { exportMetricsReportPdf } from "../../../../utils/metricsPdfExport";
import { emitFriendlyError } from "../../../../utils/friendlyErrorBus";

function formatDateLabel(dateValue: string) {
  if (!dateValue) return "-";
  const [year, month, day] = dateValue.split("-");
  if (!year || !month || !day) return dateValue;
  return `${day}/${month}/${year}`;
}

export default function AdminMetricasPage() {
  const defaultEnd = useMemo(() => new Date(), []);
  const defaultStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 29);
    return d;
  }, []);

  const toDateInputValue = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const { data: municipalities = [] } = useMunicipalities();
  const groupedMunicipalities = useMemo(() => groupMunicipalitiesForSelect(municipalities), [municipalities]);

  const [draftMunicipalityId, setDraftMunicipalityId] = useState<string | "all">("all");
  const [draftStartDate, setDraftStartDate] = useState(() => toDateInputValue(defaultStart));
  const [draftEndDate, setDraftEndDate] = useState(() => toDateInputValue(defaultEnd));

  const [appliedMunicipalityId, setAppliedMunicipalityId] = useState<string | "all">("all");
  const [appliedStartDate, setAppliedStartDate] = useState(() => toDateInputValue(defaultStart));
  const [appliedEndDate, setAppliedEndDate] = useState(() => toDateInputValue(defaultEnd));
  const [dateError, setDateError] = useState("");
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const reportRef = useRef<HTMLDivElement | null>(null);

  const filters = useMemo(() => {
    const start = appliedStartDate ? new Date(`${appliedStartDate}T00:00:00`) : undefined;
    const end = appliedEndDate ? new Date(`${appliedEndDate}T23:59:59`) : undefined;

    return {
      municipalityId: appliedMunicipalityId !== "all" ? appliedMunicipalityId : undefined,
      startDate: start,
      endDate: end,
    };
  }, [appliedEndDate, appliedMunicipalityId, appliedStartDate]);

  const { data: metrics, isLoading, isFetching, isError } = useMetrics(filters);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleApplyFilters = () => {
    if (draftStartDate && draftEndDate && new Date(draftStartDate) > new Date(draftEndDate)) {
      setDateError("A data inicial deve ser menor ou igual a data final.");
      return;
    }

    setDateError("");
    setAppliedMunicipalityId(draftMunicipalityId);
    setAppliedStartDate(draftStartDate);
    setAppliedEndDate(draftEndDate);
  };

  const handleDownloadPdf = () => {
    if (!reportRef.current || isExportingPdf || !metrics) return;

    setIsExportingPdf(true);
    void exportMetricsReportPdf({
      rootElement: reportRef.current,
      title: "Relatório de Métricas - Administração",
      periodLabel: `Período: ${formatDateLabel(appliedStartDate)} até ${formatDateLabel(appliedEndDate)}`,
      metrics,
      trendSelector: "[data-pdf-export-trend]",
    })
      .catch(() => {
        emitFriendlyError({
          title: "Falha ao gerar relatório",
          message: "Não foi possível gerar o PDF agora. Tente novamente em alguns instantes.",
        });
      })
      .finally(() => {
        setIsExportingPdf(false);
      });
  };

  const normalizeAreaData = (data: Array<{ [key: string]: unknown; count: number }>) => {
    return data
      .map((item) => {
        const area =
          (item as { area?: string }).area ??
          (item as { area_ensino?: string }).area_ensino ??
          (item as { disciplina?: string }).disciplina ??
          (item as { nome?: string }).nome ??
          "Outro";
        return { area, count: item.count };
      })
      .filter((item) => item.count > 0);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <AdminSidebar activeItem="metricas" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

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
              <h1 className="text-3xl font-bold tracking-tight text-deep-blue md:text-4xl">Métricas de Uso</h1>
              <p className="mt-1 max-w-2xl text-slate-500">
                Acompanhe os principais indicadores do sistema com filtros por período e município
              </p>
            </div>
          </div>

          <AdminMetricsFilters
            draftMunicipalityId={draftMunicipalityId}
            draftStartDate={draftStartDate}
            draftEndDate={draftEndDate}
            groupedMunicipalities={groupedMunicipalities}
            isFetching={isFetching}
            isExportingPdf={isExportingPdf}
            dateError={dateError}
            onChangeMunicipality={setDraftMunicipalityId}
            onChangeStartDate={setDraftStartDate}
            onChangeEndDate={setDraftEndDate}
            onApplyFilters={handleApplyFilters}
            onDownloadPdf={handleDownloadPdf}
          />

          <div ref={reportRef} className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm" data-pdf-export-section data-pdf-title="Período Analisado">
              Período analisado: <span className="font-semibold text-deep-blue">{formatDateLabel(appliedStartDate)}</span> até{" "}
              <span className="font-semibold text-deep-blue">{formatDateLabel(appliedEndDate)}</span>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <div className="relative mx-auto mb-4 h-12 w-12">
                    <div className="absolute h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-primary"></div>
                  </div>
                  <p className="text-sm font-medium text-slate-600">Carregando métricas...</p>
                </div>
              </div>
            ) : isError || !metrics ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <h2 className="text-lg font-semibold text-deep-blue">Falha ao carregar métricas</h2>
                <p className="mt-2 text-sm text-slate-600">Tente novamente em alguns instantes.</p>
              </div>
            ) : (
              <>
                <div data-pdf-export-section data-pdf-title="Resumo Geral">
                  <AdminMetricsSummaryCards
                    totalProfessors={metrics.totalProfessors}
                    totalDisciplines={metrics.totalDisciplines}
                    totalUnits={metrics.totalUnits}
                    totalPlans={metrics.totalPlans}
                    totalActivities={metrics.totalActivities}
                    totalSlides={metrics.totalSlides}
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-3" data-pdf-export-section data-pdf-title="Tendência de Geração" data-pdf-export-trend>
                    <MetricsTrendChart
                      data={metrics.generationTrend}
                      title={`Tendência de Geração (${formatDateLabel(appliedStartDate)} a ${formatDateLabel(appliedEndDate)})`}
                      subtitle="Acompanhamento das gerações no intervalo selecionado nos filtros."
                    />
                  </div>

                  <div data-pdf-export-section data-pdf-title="Distribuição por Tipo de Material" data-pdf-export-pie>
                    <MetricsMaterialsPie
                      totalPlans={metrics.totalPlans}
                      totalActivities={metrics.totalActivities}
                      totalSlides={metrics.totalSlides}
                    />
                  </div>

                  <div data-pdf-export-section data-pdf-title="Planos por Área" data-pdf-export-pie>
                    <MetricsAreaPie title="Planos por Área" data={normalizeAreaData(metrics.plansByArea)} />
                  </div>

                  <div data-pdf-export-section data-pdf-title="Atividades por Área" data-pdf-export-pie>
                    <MetricsAreaPie title="Atividades por Área" data={normalizeAreaData(metrics.activitiesByArea)} />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        </main>
      </div>
    </div>
  );
}
