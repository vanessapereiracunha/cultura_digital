import type { MetricsData, MetricsFilters, MetricsPort } from "../../application/ports/metricsPort";
import { backendRequest } from "../http/backendApiClient";

export class BackendMetricsRepository implements MetricsPort {
  getMetrics(filters: MetricsFilters): Promise<MetricsData> {
    const search = new URLSearchParams();

    if (filters.municipalityId) {
      search.set("municipalityId", filters.municipalityId);
    }

    if (filters.startDate) {
      search.set("startDate", filters.startDate.toISOString());
    }

    if (filters.endDate) {
      search.set("endDate", filters.endDate.toISOString());
    }

    const query = search.toString();
    return backendRequest<MetricsData>(`/metrics${query ? `?${query}` : ""}`);
  }
}
