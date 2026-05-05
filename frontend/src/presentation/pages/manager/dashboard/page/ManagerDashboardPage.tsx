import { useRef, useState } from "react";
import MetricsAreaPie from "../../../../components/metrics/MetricsAreaPie";
import MetricsMaterialsPie from "../../../../components/metrics/MetricsMaterialsPie";
import { ManagerSidebar } from "../../components/ManagerSidebar";
import { ManagerDashboardFilters } from "../components/ManagerDashboardFilters";
import { ManagerDashboardHeader } from "../components/ManagerDashboardHeader";
import { ManagerMetricsGrid } from "../components/ManagerMetricsGrid";
import { ManagerTrendChart } from "../components/ManagerTrendChart";
import { useManagerDashboardPage } from "../hooks/useManagerDashboardPage";
import { exportMetricsReportPdf } from "../../../../utils/metricsPdfExport";
import { emitFriendlyError } from "../../../../utils/friendlyErrorBus";

export default function ManagerDashboardPage() {
  const {
    draftStartDate,
    draftEndDate,
    appliedStartDate,
    appliedEndDate,
    dateError,
    sidebarOpen,
    metrics,
    isLoading,
    isFetching,
    isError,
    setDraftStartDate,
    setDraftEndDate,
    setSidebarOpen,
    handleApplyFilters,
    normalizeAreaData,
  } = useManagerDashboardPage();

  const reportRef = useRef<HTMLDivElement | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleDownloadPdf = () => {
    if (!reportRef.current || isExportingPdf || !metrics) return;

    setIsExportingPdf(true);
    void exportMetricsReportPdf({
      rootElement: reportRef.current,
      title: "Relatório de Métricas - Gestor",
      periodLabel: `Período: ${appliedStartDate.split("-").reverse().join("/")} até ${appliedEndDate
        .split("-")
        .reverse()
        .join("/")}`,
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

  if (isLoading) {
    return (
      <div className="flex h-screen w-full overflow-hidden bg-background-light">
        <ManagerSidebar activeItem="dashboard" />
        <main className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="relative mx-auto mb-4 h-12 w-12">
              <div className="absolute h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-primary"></div>
            </div>
            <p className="text-sm font-medium text-slate-600">Carregando métricas...</p>
          </div>
        </main>
      </div>
    );
  }

  if (isError || !metrics) {
    return (
      <div className="flex h-screen w-full overflow-hidden bg-background-light">
        <ManagerSidebar activeItem="dashboard" />
        <main className="flex flex-1 items-center justify-center p-6">
          <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-deep-blue">Falha ao carregar métricas</h2>
            <p className="mt-2 text-sm text-slate-600">Tente novamente em alguns instantes.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <ManagerSidebar activeItem="dashboard" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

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
        <div className="mx-auto flex max-w-7xl flex-col">
          <ManagerDashboardHeader />

          <ManagerDashboardFilters
            startDate={draftStartDate}
            endDate={draftEndDate}
            onChangeStartDate={setDraftStartDate}
            onChangeEndDate={setDraftEndDate}
            onApply={handleApplyFilters}
            onDownloadPdf={handleDownloadPdf}
            isApplying={isFetching}
            isExportingPdf={isExportingPdf}
            dateError={dateError}
          />

          <div ref={reportRef} className="space-y-6">
            <div data-pdf-export-section data-pdf-title="Resumo Geral">
              <ManagerMetricsGrid metrics={metrics} />
            </div>

            <div data-pdf-export-section data-pdf-title="Tendência de Geração" data-pdf-export-trend>
              <ManagerTrendChart
                data={metrics.generationTrend}
                title={`Tendência de Geração (${appliedStartDate.split("-").reverse().join("/")} a ${appliedEndDate
                  .split("-")
                  .reverse()
                  .join("/")})`}
                subtitle="Acompanhamento das gerações no intervalo selecionado nos filtros."
              />
            </div>

            <section className="pb-2">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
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
            </section>
          </div>
        </div>
        </main>
      </div>
    </div>
  );
}
