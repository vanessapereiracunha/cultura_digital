import { describe, it, expect, vi, beforeEach } from "vitest";
import { BackendMetricsRepository } from "@/infrastructure/repositories/backendMetricsRepository";
import { backendRequest } from "@/infrastructure/http/backendApiClient";
import type { MetricsFilters } from "@/application/ports/metricsPort";

vi.mock("@/infrastructure/http/backendApiClient", () => ({
  backendRequest: vi.fn(),
}));

describe("BackendMetricsRepository", () => {
  let repository: BackendMetricsRepository;

  beforeEach(() => {
    repository = new BackendMetricsRepository();
    vi.resetAllMocks();
  });

  describe("getMetrics", () => {
    it("should fetch metrics without filters", async () => {
      vi.mocked(backendRequest).mockResolvedValue({});

      await repository.getMetrics({});

      expect(backendRequest).toHaveBeenCalledWith("/metrics");
    });

    it("should pass query params correctly", async () => {
      vi.mocked(backendRequest).mockResolvedValue({});

      const d1 = new Date("2026-01-01T00:00:00.000Z");
      const d2 = new Date("2026-01-31T23:59:59.000Z");
      const filters: MetricsFilters = {
        municipalityId: "mun1",
        startDate: d1,
        endDate: d2,
      };

      await repository.getMetrics(filters);

      expect(backendRequest).toHaveBeenCalledWith(`/metrics?municipalityId=mun1&startDate=${encodeURIComponent(d1.toISOString())}&endDate=${encodeURIComponent(d2.toISOString())}`);
    });
  });
});
