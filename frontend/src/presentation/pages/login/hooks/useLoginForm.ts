import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { Profile } from "../../../../domain/enums/profile";

interface UseLoginFormReturn {
  email: string;
  password: string;
  error: string;
  isSubmitting: boolean;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  handleSubmit: (event: FormEvent) => Promise<void>;
}

export function useLoginForm(): UseLoginFormReturn {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const user = await signIn(normalizedEmail, password);

      if (user.mustChangePassword) {
        navigate("/login/change-provisional");
      } else if (user.profile === Profile.PROFESSOR) {
        navigate("/subjects");
      } else if (user.profile === Profile.MANAGER) {
        navigate("/manager/dashboard");
      } else if (user.profile === Profile.IPAAGS) {
        navigate("/admin/professores");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao fazer login.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    email,
    password,
    error,
    isSubmitting,
    setEmail,
    setPassword,
    handleSubmit,
  };
}
