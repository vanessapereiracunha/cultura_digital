import { Link } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import FormError from "../../components/forms/FormError";
import FormField from "../../components/forms/FormField";
import PrimaryButton from "../../components/forms/PrimaryButton";
import SuccessState from "../../components/feedback/SuccessState";
import { useForgotPasswordForm } from "./forgot-password/hooks/useForgotPasswordForm";

function ForgotPasswordPage() {
  const { email, isLoading, error, success, setEmail, handleSubmit } =
    useForgotPasswordForm();

  if (success) {
    return (
      <AuthLayout>
        <SuccessState
          title="Email Enviado"
          message="Verifique sua caixa de entrada. Enviamos um link para redefinir sua senha."
          actionLabel="Voltar para o login"
          actionTo="/login"
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="rounded-xl border border-slate-100 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-deep-blue">Recuperar Senha</h2>
          <p className="mt-2 text-sm text-slate-500">Informe seu e-mail para receber o link de recuperação.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <FormField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={setEmail}
            placeholder="seu@email.com"
            icon="mail"
          />

          <FormError message={error} />

          <div className="pt-2 space-y-3">
            <PrimaryButton type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <span className="inline-flex items-center justify-center gap-2" aria-label="Carregando">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Enviando...
                </span>
              ) : (
                "Enviar Link"
              )}
            </PrimaryButton>

            <Link
              to="/login"
              className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              Voltar para o login
            </Link>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}

export default ForgotPasswordPage;