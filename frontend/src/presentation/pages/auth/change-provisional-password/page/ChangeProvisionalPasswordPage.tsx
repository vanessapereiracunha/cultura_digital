import AuthLayout from "../../../../components/auth/AuthLayout";
import FormError from "../../../../components/forms/FormError";
import FormField from "../../../../components/forms/FormField";
import PrimaryButton from "../../../../components/forms/PrimaryButton";
import PasswordStrengthIndicator from "../../../../components/forms/PasswordStrengthIndicator";
import { useChangeProvisionalPasswordForm } from "../hooks/useChangeProvisionalPasswordForm";
import { PASSWORD_POLICY_HINT, PASSWORD_POLICY_RULES } from "../../../../../shared/security/passwordPolicy";

export default function ChangeProvisionalPasswordPage() {
  const {
    currentPassword,
    newPassword,
    confirmPassword,
    isLoading,
    error,
    setCurrentPassword,
    setNewPassword,
    setConfirmPassword,
    handleSubmit,
  } = useChangeProvisionalPasswordForm();

  return (
    <AuthLayout>
      <div className="rounded-xl border border-slate-100 bg-white p-8 shadow-sm">
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined mt-0.5 flex-shrink-0 text-amber-600">warning</span>
            <div className="text-sm text-amber-800">
              <strong>Atenção:</strong> Você está usando uma senha provisória. Por segurança, é necessário alterá-la antes de continuar.
            </div>
          </div>
        </div>

        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-deep-blue">Alterar Senha Provisória</h2>
          <p className="mt-2 text-sm text-slate-500">Defina uma senha nova para liberar seu acesso ao sistema.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <FormField
            id="currentPassword"
            label="Senha Atual"
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={setCurrentPassword}
            placeholder="••••••••"
            icon="lock"
          />
          <FormField
            id="newPassword"
            label="Nova Senha"
            type="password"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={setNewPassword}
            placeholder="••••••••"
            icon="lock_reset"
          />
          <FormField
            id="confirmPassword"
            label="Confirmar Nova Senha"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="••••••••"
            icon="lock_reset"
          />

          <PasswordStrengthIndicator password={newPassword} />

          <p className="text-xs text-slate-500 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">info</span>
            {PASSWORD_POLICY_HINT}
          </p>
          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-500">
            {PASSWORD_POLICY_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>

          <FormError message={error} />

          <div className="pt-2">
            <PrimaryButton type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <span className="inline-flex items-center justify-center gap-2" aria-label="Carregando">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Alterando...
                </span>
              ) : (
                "Alterar Senha"
              )}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}