import { useQuery } from '@tanstack/react-query';
import { getMaterialCostsUseCase } from '../../../../../di/container';
import type { MaterialCosts } from '../../../../../application/ports/usagePort';

export function useMaterialCosts() {
  const { data: costs, isLoading, error } = useQuery<MaterialCosts>({
    queryKey: ['material-costs'],
    queryFn: () => getMaterialCostsUseCase.getCosts(),
    staleTime: 1000 * 60 * 60,
  });

  return {
    costs,
    isLoading,
    error
  };
}
