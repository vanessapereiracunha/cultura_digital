import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "../../domain/entities/user";
import type {
  CreateUserDTO,
  CreateUserResult,
  ListUsersFilters,
  UpdateUserDTO,
} from "../../application/ports/userPort";
import {
  listUsersUseCase,
  createUserUseCase,
  updateUserUseCase,
  deactivateUserUseCase,
  reactivateUserUseCase,
  getUserUsageUseCase,
} from "../../di/container";
import type { PaginationParams } from '../../application/ports/pagination';

interface UseUsersManagementReturn {
  users: User[];
  total: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
  isLoading: boolean;
  createUser: ReturnType<typeof useMutation<CreateUserResult, Error, CreateUserDTO>>;
  updateUser: ReturnType<typeof useMutation<User, Error, { userId: string; data: Omit<UpdateUserDTO, "id"> }>>;
  deactivateUser: ReturnType<typeof useMutation<void, Error, string>>;
  reactivateUser: ReturnType<typeof useMutation<void, Error, string>>;
  isCreating: boolean;
  isUpdating: boolean;
  isDeactivating: boolean;
  isReactivating: boolean;
  refetchUsers: () => void;
}

export function useUsersManagement(
  filters?: ListUsersFilters,
  pagination?: PaginationParams,
): UseUsersManagementReturn {
  const queryClient = useQueryClient();
  const page = Math.max(pagination?.page ?? 1, 1);
  const pageSize = Math.max(pagination?.pageSize ?? 10, 1);

  const { data, isLoading } = useQuery({
    queryKey: ["users", filters, page, pageSize],
    queryFn: () => listUsersUseCase.list(filters, { page, pageSize }),
    placeholderData: (previousData) => previousData,
    staleTime: 1000 * 60,
    refetchOnWindowFocus: false,
  });

  const users = data?.items ?? [];
  const total = data?.total ?? 0;
  const hasNextPage = data?.hasNextPage ?? false;

  const createMutation = useMutation({
    mutationFn: (data: CreateUserDTO) => createUserUseCase.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ userId, data }: { userId: string; data: Omit<UpdateUserDTO, "id"> }) => {
      const updated = await updateUserUseCase.update({ ...data, id: userId });

      try {
        await getUserUsageUseCase.getUserUsage(userId);
      } catch {
        // ignorar falha se não conseguir pegar uso após o update
      }

      return updated;
    },
    onSuccess: (_updatedUser, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user-usage"] });
      queryClient.invalidateQueries({ queryKey: ["user-usage", variables.userId] });
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (userId: string) => deactivateUserUseCase.deactivate(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: (userId: string) => reactivateUserUseCase.reactivate(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  return {
    users,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    createUser: createMutation,
    updateUser: updateMutation,
    deactivateUser: deactivateMutation,
    reactivateUser: reactivateMutation,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeactivating: deactivateMutation.isPending,
    isReactivating: reactivateMutation.isPending,
    refetchUsers: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  };
}