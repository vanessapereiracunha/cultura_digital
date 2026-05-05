import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { changePasswordUseCase } from "../../../../../di/container";
import { useAuth } from "../../../../hooks/useAuth";
import { getHomeRouteByProfile } from "../../../../routes/getHomeRouteByProfile";
import { validatePasswordPolicy } from "../../../../../shared/security/passwordPolicy";

interface UseChangePasswordFormReturn {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  isLoading: boolean;
  error: string;
  success: boolean;
  setCurrentPassword: (password: string) => void;
  setNewPassword: (password: string) => void;
  setConfirmPassword: (password: string) => void;
  handleSubmit: (event: FormEvent) => Promise<void>;
  handleBack: () => void;
}

export function useChangePasswordForm(): UseChangePasswordFormReturn {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  const homeRoute = getHomeRouteByProfile(authUser?.profile);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess(false);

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
      if (!authUser?.email) {
        throw new Error("Usuário não autenticado");
      }

      await changePasswordUseCase.changePassword(authUser.email, currentPassword, newPassword);

      setSuccess(true);
      setTimeout(() => {
        navigate(homeRoute);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao alterar senha.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate(homeRoute);
  };

  return {
    currentPassword,
    newPassword,
    confirmPassword,
    isLoading,
    error,
    success,
    setCurrentPassword,
    setNewPassword,
    setConfirmPassword,
    handleSubmit,
    handleBack,
  };
}