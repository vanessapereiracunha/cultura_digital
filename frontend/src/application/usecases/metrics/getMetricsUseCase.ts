import type { MetricsPort, MetricsFilters, MetricsData } from '@/application/ports';

export class GetMetricsUseCase {
  metricsRepository: MetricsPort;

  constructor(metricsRepository: MetricsPort) {
    this.metricsRepository = metricsRepository;
  }

  async getMetrics(filters: MetricsFilters): Promise<MetricsData> {
    return this.metricsRepository.getMetrics(filters);
  }
}