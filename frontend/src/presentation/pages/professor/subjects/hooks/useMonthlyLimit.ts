import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../../hooks/useAuth";
import { getUserUsageUseCase, setGlobalMonthlyLimitUseCase } from "../../../../../di/container";

export function useMonthlyLimit() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: usage, isLoading } = useQuery({
    queryKey: ['user-usage', user?.id],
    queryFn: async () => getUserUsageUseCase.getUserUsage(user!.id),
    enabled: !!user,
    staleTime: 1000 * 60 * 3,
    refetchOnWindowFocus: false,
    refetchInterval: 1000 * 60 * 5,
  });

  const setGlobalLimitMutation = useMutation({
    mutationFn: (limit: number) => setGlobalMonthlyLimitUseCase.setGlobalLimit(limit),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-usage'] });
    },
    onError: (error) => {
      console.error('Erro ao atualizar limite global:', error);
    }
  });

  return {
    limit: usage?.limit ?? 0,
    used: usage?.used ?? 0,
    percentage: usage?.percentage ?? 0,
    baseLimit: usage?.baseLimit ?? 0,
    assignedDisciplinesCount: usage?.assignedDisciplinesCount ?? 0,
    details: usage?.details ?? { unidade: 0, plano: 0, atividade: 0, slide: 0 },
    typeLimits: usage?.typeLimits,
    isLoading,
    setGlobalLimit: setGlobalLimitMutation.mutateAsync,
    isSettingGlobal: setGlobalLimitMutation.isPending
  };
}
