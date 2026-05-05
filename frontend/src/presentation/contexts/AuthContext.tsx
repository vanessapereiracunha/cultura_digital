import { createContext, useEffect } from "react";
import type { ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "../../domain/entities/user";
import { Profile } from "../../domain/enums/profile";
import {
  signInUseCase,
  signOutUseCase,
  getCurrentUserUseCase,
  observeAuthStateUseCase,
} from "../../di/container";

function isRecoverableAuthBootstrapError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const normalized = message.toLowerCase();

  return (
    normalized.includes("sessão expirada") ||
    normalized.includes("sessao expirada") ||
    normalized.includes("não autenticado") ||
    normalized.includes("nao autenticado") ||
    normalized.includes("não autorizado") ||
    normalized.includes("nao autorizado") ||
    normalized.includes("sem permissão") ||
    normalized.includes("sem permissao") ||
    normalized.includes("forbidden") ||
    normalized.includes("unauthorized") ||
    normalized.includes("não encontrado") ||
    normalized.includes("nao encontrado") ||
    normalized.includes("not found") ||
    normalized.includes("falha na api (401)") ||
    normalized.includes("falha na api (403)") ||
    normalized.includes("falha na api (404)")
  );
}

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();

  const { data: user = null, isLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      try {
        return await getCurrentUserUseCase.getCurrentUser();
      } catch (error) {
        if (isRecoverableAuthBootstrapError(error)) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    meta: {
      skipGlobalError: true,
    },
  });

  const signInMutation = useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      return signInUseCase.signIn(email, password);
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["currentUser"], user);
    },
    meta: {
      skipGlobalError: true,
    },
  });

  const signOutMutation = useMutation({
    mutationFn: async () => {
      return signOutUseCase.signOut();
    },
    onSuccess: async () => {
      queryClient.setQueryData(["currentUser"], null);
      await queryClient.removeQueries({ queryKey: ["currentUser"] });
      queryClient.clear();
    },
  });

  useEffect(() => {
    const unsubscribe = observeAuthStateUseCase.observe((isAuthenticated) => {
      if (!isAuthenticated) {
        queryClient.setQueryData(["currentUser"], null);
        queryClient.removeQueries({ queryKey: ["currentUser"] });
        queryClient.clear();
      } else {
        queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      }
    });

    return () => {
      unsubscribe();
    };
  }, [queryClient]);

  const value: AuthContextValue = {
    user,
    isLoading,
    signIn: async (email: string, password: string) => {
      return signInMutation.mutateAsync({ email, password });
    },
    signOut: async () => {
      return signOutMutation.mutateAsync();
    },
    refreshUser: async () => {
      await queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
