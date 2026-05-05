import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateUnitDTO, UpdateUnitDTO } from '../../../../../application/ports/unitPort';
import type { PaginatedResult } from '../../../../../application/ports/pagination';
import type { Unit } from '../../../../../domain/entities';
import { unitPort, usagePort } from '../../../../../di/container';
import { useAuth } from '../../../../hooks/useAuth';
import {
  createUnitUseCase,
  deleteUnitUseCase,
  getUnitStatusesUseCase,
  listUnitsUseCase,
  suggestUnitsUseCase,
  updateUnitUseCase,
} from '../../../../../application/usecases/unit';
import type { PaginationParams } from '../../../../../application/ports/pagination';

export function useUnits(subjectId: string, pagination?: PaginationParams) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const page = Math.max(pagination?.page ?? 1, 1);
  const pageSize = Math.max(pagination?.pageSize ?? 12, 1);

  const { data, isLoading } = useQuery({
    queryKey: ['units', subjectId, page, pageSize],
    queryFn: () => listUnitsUseCase(unitPort, subjectId, { page, pageSize }),
    enabled: !!subjectId,
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: "always",
  });

  const units = data?.items ?? [];
  const total = data?.total ?? 0;
  const hasNextPage = data?.hasNextPage ?? false;

  const unitStatusQuery = useQuery({
    queryKey: ['unit-material-statuses', units.map((unit) => unit.id).sort().join(',')],
    queryFn: async () => {
      const unitIds = units.map((unit) => unit.id);
      return getUnitStatusesUseCase(unitPort, unitIds);
    },
    enabled: units.length > 0,
    staleTime: 1000 * 60,
    refetchOnWindowFocus: "always",
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateUnitDTO) => createUnitUseCase(unitPort, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['units', subjectId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUnitDTO }) =>
      updateUnitUseCase(unitPort, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['units', subjectId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteUnitUseCase(unitPort, id),
    onMutate: async (deletedUnitId: string) => {
      await queryClient.cancelQueries({ queryKey: ['units', subjectId] });

      const previousSnapshots = queryClient.getQueriesData<PaginatedResult<Unit>>({
        queryKey: ['units', subjectId],
      });

      queryClient.setQueriesData<PaginatedResult<Unit>>(
        { queryKey: ['units', subjectId] },
        (old) => {
          if (!old) return old;
          const nextItems = old.items.filter((unit) => unit.id !== deletedUnitId);
          if (nextItems.length === old.items.length) return old;
          return {
            ...old,
            items: nextItems,
            total: Math.max(0, old.total - 1),
          };
        },
      );

      return { previousSnapshots };
    },
    onError: (_error, _deletedUnitId, context) => {
      context?.previousSnapshots?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['units', subjectId] });
    },
  });

  const suggestMutation = useMutation({
    mutationFn: () => suggestUnitsUseCase(unitPort, usagePort, subjectId, user?.id || ''),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['units', subjectId] });
      queryClient.invalidateQueries({ queryKey: ['user-usage'] });
    },
  });

  const refreshUnits = async () => {
    await queryClient.invalidateQueries({ queryKey: ['units', subjectId] });
  };

  const createUnitsBatch = async (items: CreateUnitDTO[]) => {
    await Promise.all(items.map((item) => createUnitUseCase(unitPort, item)));
    await refreshUnits();
  };

  return {
    units,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    unitStatusById: unitStatusQuery.data ?? {},
    createUnit: createMutation.mutateAsync,
    createUnitsBatch,
    updateUnit: updateMutation.mutateAsync,
    deleteUnit: deleteMutation.mutateAsync,
    suggestUnits: suggestMutation.mutateAsync,
    refreshUnits,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isSuggesting: suggestMutation.isPending,
    suggestions: suggestMutation.data,
  };
}
