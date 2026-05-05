import FormError from '../../../../components/forms/FormError';
import FormField from '../../../../components/forms/FormField';
import PrimaryButton from '../../../../components/forms/PrimaryButton';
import PasswordStrengthIndicator from '../../../../components/forms/PasswordStrengthIndicator';
import { PASSWORD_POLICY_HINT, PASSWORD_POLICY_RULES } from '../../../../../shared/security/passwordPolicy';
import type { FormEvent } from 'react';

interface ChangePasswordFormPanelProps {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  isLoading: boolean;
  error: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onChangeCurrentPassword: (value: string) => void;
  onChangeNewPassword: (value: string) => void;
  onChangeConfirmPassword: (value: string) => void;
}

export default function ChangePasswordFormPanel({
  currentPassword,
  newPassword,
  confirmPassword,
  isLoading,
  error,
  onSubmit,
  onChangeCurrentPassword,
  onChangeNewPassword,
  onChangeConfirmPassword,
}: ChangePasswordFormPanelProps) {
  return (
    <div className="mx-auto max-w-2xl py-4 md:py-8">
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-deep-blue">Alterar Senha</h2>
          <p className="mt-2 text-slate-500">Para garantir a segurança dos seus dados, utilize uma senha forte e única.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <FormField
            id="currentPassword"
            label="Senha Atual"
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={onChangeCurrentPassword}
            placeholder="Digite sua senha atual"
            icon="lock_open"
          />

          <FormField
            id="newPassword"
            label="Nova Senha"
            type="password"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={onChangeNewPassword}
            placeholder="Digite a nova senha"
            icon="lock"
          />

          <div className="space-y-3">
            <FormField
              id="confirmPassword"
              label="Confirmar Nova Senha"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={onChangeConfirmPassword}
              placeholder="Confirme a nova senha"
              icon="lock_reset"
            />
            <PasswordStrengthIndicator password={newPassword} />
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <span className="material-symbols-outlined text-xs">info</span>
              {PASSWORD_POLICY_HINT}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-xs text-slate-500">
              {PASSWORD_POLICY_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>

          <FormError message={error} />

          <div className="flex flex-col gap-3 pt-4">
            <PrimaryButton type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <span className="inline-flex items-center justify-center gap-2" aria-label="Carregando">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Alterando...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">Salvar</span>
              )}
            </PrimaryButton>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="w-full rounded-lg border border-slate-200 bg-transparent py-3 font-medium text-slate-600 transition-all hover:bg-slate-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white/50 p-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <span className="material-symbols-outlined text-lg">security</span>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase text-deep-blue">Dica de Segurança</h4>
            <p className="mt-1 text-xs text-slate-500">Evite usar datas de nascimento ou nomes óbvios.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white/50 p-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <span className="material-symbols-outlined text-lg">sync_lock</span>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase text-deep-blue">Sessão Ativa</h4>
            <p className="mt-1 text-xs text-slate-500">Ao alterar, outras sessões poderão ser encerradas.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
