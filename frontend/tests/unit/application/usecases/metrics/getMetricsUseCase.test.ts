import { describe, it, expect, vi } from "vitest";
import { GetMetricsUseCase } from "@/application/usecases/metrics/getMetricsUseCase";
import type { MetricsPort, MetricsData } from "@/application/ports/metricsPort";

describe("GetMetricsUseCase", () => {
  it("deve delegar para metricsRepository", async () => {
    const metricsPort: MetricsPort = {
      getMetrics: vi.fn(),
    };

    const metricsData: MetricsData = {
      totalProfessors: 2,
      totalDisciplines: 3,
      totalUnits: 4,
      totalPlans: 5,
      totalActivities: 6,
      totalSlides: 7,
      plansByDiscipline: [],
      plansByArea: [],
      activitiesByDiscipline: [],
      activitiesByArea: [],
      slidesByDiscipline: [],
      slidesByArea: [],
      generationTrend: [],
    };

    vi.mocked(metricsPort.getMetrics).mockResolvedValue(metricsData);

    const useCase = new GetMetricsUseCase(metricsPort);
    const result = await useCase.getMetrics({ municipalityId: "m1" });

    expect(result).toEqual(metricsData);
    expect(metricsPort.getMetrics).toHaveBeenCalledWith({ municipalityId: "m1" });
  });
});
