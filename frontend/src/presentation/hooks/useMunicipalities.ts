import { useQuery } from "@tanstack/react-query";
import type { Municipality } from "../../domain/entities";
import { useAuth } from "./useAuth";
import { backendRequest } from "../../infrastructure/http/backendApiClient";

export function useMunicipalities() {
  const { user, isLoading: isAuthLoading } = useAuth();

  return useQuery({
    queryKey: ["municipalities", user?.id ?? "anonymous"],
    queryFn: (): Promise<Municipality[]> => backendRequest<Municipality[]>("/municipalities"),
    staleTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    enabled: !isAuthLoading && Boolean(user),
  });
}