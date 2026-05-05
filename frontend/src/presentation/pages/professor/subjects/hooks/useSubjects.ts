import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateSubjectDTO, UpdateSubjectDTO } from '../../../../../application/ports/subjectPort';
import type { PaginatedResult } from '../../../../../application/ports/pagination';
import type { Subject } from '../../../../../domain/entities';
import { subjectPort } from '../../../../../di/container';
import {
  createSubjectUseCase,
  deleteSubjectUseCase,
  listSubjectsUseCase,
  updateSubjectUseCase,
} from '../../../../../application/usecases/subject';
import type { PaginationParams } from '../../../../../application/ports/pagination';

export function useSubjects(professorId: string, pagination?: PaginationParams) {
  const queryClient = useQueryClient();
  const page = Math.max(pagination?.page ?? 1, 1);
  const pageSize = Math.max(pagination?.pageSize ?? 12, 1);

  const { data, isLoading } = useQuery({
    queryKey: ['subjects', professorId, page, pageSize],
    queryFn: () => listSubjectsUseCase(subjectPort, professorId, { page, pageSize }),
    enabled: !!professorId,
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
  });

  const subjects = data?.items ?? [];
  const total = data?.total ?? 0;
  const hasNextPage = data?.hasNextPage ?? false;

  const createMutation = useMutation({
    mutationFn: (data: CreateSubjectDTO) =>
      createSubjectUseCase(subjectPort, professorId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects', professorId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSubjectDTO }) =>
      updateSubjectUseCase(subjectPort, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects', professorId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSubjectUseCase(subjectPort, id),
    onMutate: async (deletedSubjectId: string) => {
      await queryClient.cancelQueries({ queryKey: ['subjects', professorId] });

      const previousSnapshots = queryClient.getQueriesData<PaginatedResult<Subject>>({
        queryKey: ['subjects', professorId],
      });

      queryClient.setQueriesData<PaginatedResult<Subject>>(
        { queryKey: ['subjects', professorId] },
        (old) => {
          if (!old) return old;
          const nextItems = old.items.filter((subject) => subject.id !== deletedSubjectId);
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
    onError: (_error, _deletedSubjectId, context) => {
      context?.previousSnapshots?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects', professorId] });
    },
  });

  return {
    subjects,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    createSubject: createMutation.mutateAsync,
    updateSubject: updateMutation.mutateAsync,
    deleteSubject: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
