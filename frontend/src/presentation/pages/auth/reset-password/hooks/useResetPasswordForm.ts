import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { resetPasswordUseCase } from "../../../../../di/container";
import { validatePasswordPolicy } from "../../../../../shared/security/passwordPolicy";

interface UseResetPasswordFormReturn {
  password: string;
  confirmPassword: string;
  isLoading: boolean;
  error: string;
  success: boolean;
  setPassword: (password: string) => void;
  setConfirmPassword: (password: string) => void;
  handleSubmit: (event: FormEvent) => Promise<void>;
}

export function useResetPasswordForm(): UseResetPasswordFormReturn {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    const passwordPolicyError = validatePasswordPolicy(password);
    if (passwordPolicyError) {
      setError(passwordPolicyError);
      return;
    }

    setIsLoading(true);

    try {
      await resetPasswordUseCase.resetPassword(password);

      setSuccess(true);
      setIsLoading(false);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      if (err instanceof Error && /session|token|expired|invalid/i.test(err.message)) {
        setError("O link de redefinição é inválido ou expirou. Solicite um novo e-mail de recuperação.");
      } else {
        setError(err instanceof Error ? err.message : "Erro ao redefinir senha.");
      }
      setIsLoading(false);
    }
  };

  return {
    password,
    confirmPassword,
    isLoading,
    error,
    success,
    setPassword,
    setConfirmPassword,
    handleSubmit,
  };
}