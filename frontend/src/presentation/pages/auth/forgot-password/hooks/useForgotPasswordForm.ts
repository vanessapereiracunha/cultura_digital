import { useState } from "react";
import type { FormEvent } from "react";
import { recoverPasswordUseCase } from "../../../../../di/container";

interface UseForgotPasswordFormReturn {
  email: string;
  isLoading: boolean;
  error: string;
  success: boolean;
  setEmail: (email: string) => void;
  handleSubmit: (event: FormEvent) => Promise<void>;
}

export function useForgotPasswordForm(): UseForgotPasswordFormReturn {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedEmail) {
      setError("Informe um e-mail.");
      return;
    }

    if (!emailPattern.test(normalizedEmail)) {
      setError("Informe um e-mail válido.");
      return;
    }

    setIsLoading(true);

    try {
      await recoverPasswordUseCase.recover(normalizedEmail);
      setSuccess(true);
    } catch (err) {
      if (err instanceof Error && /is invalid/i.test(err.message)) {
        setError("Informe um e-mail válido.");
      } else if (err instanceof Error && /rate limit exceeded|too many requests/i.test(err.message)) {
        setError("Muitas tentativas de recuperação. Aguarde alguns minutos e tente novamente.");
      } else {
        setError(err instanceof Error ? err.message : "Erro ao enviar e-mail de recuperação.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    email,
    isLoading,
    error,
    success,
    setEmail,
    handleSubmit,
  };
}