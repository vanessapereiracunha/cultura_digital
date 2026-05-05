import AuthLayout from "../../components/auth/AuthLayout";
import FormError from "../../components/forms/FormError";
import FormField from "../../components/forms/FormField";
import PrimaryButton from "../../components/forms/PrimaryButton";
import SuccessState from "../../components/feedback/SuccessState";
import { useResetPasswordForm } from "./reset-password/hooks/useResetPasswordForm";
import { PASSWORD_POLICY_HINT } from "../../../shared/security/passwordPolicy";

function ResetPasswordPage() {
  const {
    password,
    confirmPassword,
    isLoading,
    error,
    success,
    setPassword,
    setConfirmPassword,
    handleSubmit,
  } = useResetPasswordForm();

  if (success) {
    return (
      <AuthLayout>
        <SuccessState
          title="Senha Redefinida"
          message="Sua senha foi redefinida com sucesso! Redirecionando..."
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="rounded-xl border border-slate-100 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-deep-blue">Redefinir Senha</h2>
          <p className="mt-2 text-sm text-slate-500">Defina uma nova senha forte para sua conta.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <FormField
            id="password"
            label="Nova Senha"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={setPassword}
            placeholder="••••••••"
            icon="lock"
          />
          <FormField
            id="confirmPassword"
            label="Confirmar Senha"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="••••••••"
            icon="lock_reset"
          />

          <p className="-mt-2 text-xs text-slate-500 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">info</span>
            {PASSWORD_POLICY_HINT}
          </p>

          <FormError message={error} />

            <div className="pt-2">
              <PrimaryButton type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <span className="inline-flex items-center justify-center gap-2" aria-label="Carregando">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Redefinindo...
                  </span>
                ) : (
                  "Redefinir Senha"
                )}
              </PrimaryButton>
            </div>
        </form>
      </div>
    </AuthLayout>
  );
}

export default ResetPasswordPage;