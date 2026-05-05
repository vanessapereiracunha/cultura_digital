import type { MetricsData } from "../../../../../application/ports/metricsPort";
import { ManagerMetricCard } from "./ManagerMetricCard";

interface ManagerMetricsGridProps {
  metrics: MetricsData;
}

export function ManagerMetricsGrid({ metrics }: ManagerMetricsGridProps) {
  return (
    <section className="mb-8 grid grid-cols-3 gap-3 sm:gap-4">
      <ManagerMetricCard
        label="Professores"
        value={metrics.totalProfessors}
        className="border-l-4 border-l-emerald-400"
        labelClassName="text-emerald-600"
      />
      <ManagerMetricCard
        label="Disciplinas"
        value={metrics.totalDisciplines}
        className="border-l-4 border-l-blue-400"
        labelClassName="text-blue-600"
      />
      <ManagerMetricCard
        label="Unidades IA"
        value={metrics.totalUnits}
        className="border-l-4 border-l-indigo-400"
        labelClassName="text-indigo-600"
      />
      <ManagerMetricCard
        label="Planos de Aula"
        value={metrics.totalPlans}
        className="border-l-4 border-l-sky-400"
        labelClassName="text-sky-600"
      />
      <ManagerMetricCard
        label="Atividades"
        value={metrics.totalActivities}
        className="border-l-4 border-l-green-400"
        labelClassName="text-emerald-600"
      />
      <ManagerMetricCard
        label="Slides"
        value={metrics.totalSlides}
        className="border-l-4 border-l-orange-400"
        labelClassName="text-orange-600"
      />
    </section>
  );
}
