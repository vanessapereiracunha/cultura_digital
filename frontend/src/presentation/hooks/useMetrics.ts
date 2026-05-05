import { useQuery } from '@tanstack/react-query';
import type { MetricsFilters, MetricsData } from '@/application/ports';
import { getMetricsUseCase } from '@/di/container';

export function useMetrics(filters: MetricsFilters) {
  return useQuery<MetricsData>({
    queryKey: ['metrics', filters],
    queryFn: () => getMetricsUseCase.getMetrics(filters),
    staleTime: 5 * 60 * 1000,
  });
}