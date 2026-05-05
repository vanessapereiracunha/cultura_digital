import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../hooks/useAuth";
import {
  changePasswordUseCase,
  clearProvisionalPasswordFlagUseCase,
} from "../../../../../di/container";
import { getHomeRouteByProfile } from "../../../../routes/getHomeRouteByProfile";
import { validatePasswordPolicy } from "../../../../../shared/security/passwordPolicy";

interface UseChangeProvisionalPasswordFormReturn {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  isLoading: boolean;
  error: string;
  setCurrentPassword: (password: string) => void;
  setNewPassword: (password: string) => void;
  setConfirmPassword: (password: string) => void;
  handleSubmit: (event: FormEvent) => Promise<void>;
}

export function useChangeProvisionalPasswordForm(): UseChangeProvisionalPasswordFormReturn {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    const passwordPolicyError = validatePasswordPolicy(newPassword);
    if (passwordPolicyError) {
      setError(passwordPolicyError);
      return;
    }

    if (newPassword === currentPassword) {
      setError("A nova senha deve ser diferente da atual.");
      return;
    }

    setIsLoading(true);

    try {
      if (!user?.id || !user.email) {
        throw new Error("Usuário não autenticado");
      }

      await changePasswordUseCase.changePassword(user.email, currentPassword, newPassword);
      await clearProvisionalPasswordFlagUseCase.clear(user.id);

      await refreshUser();

      const homeRoute = getHomeRouteByProfile(user?.profile);
      navigate(homeRoute);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao alterar senha.");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    currentPassword,
    newPassword,
    confirmPassword,
    isLoading,
    error,
    setCurrentPassword,
    setNewPassword,
    setConfirmPassword,
    handleSubmit,
  };
}