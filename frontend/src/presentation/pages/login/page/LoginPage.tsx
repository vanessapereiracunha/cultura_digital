import { Link } from "react-router-dom";
import AuthLayout from "../../../components/auth/AuthLayout";
import FormError from "../../../components/forms/FormError";
import FormField from "../../../components/forms/FormField";
import PrimaryButton from "../../../components/forms/PrimaryButton";
import { useLoginForm } from "../hooks/useLoginForm";

export default function LoginPage() {
  const { email, password, error, isSubmitting, setEmail, setPassword, handleSubmit } =
    useLoginForm();

  return (
    <AuthLayout>
      <div className="rounded-xl border border-slate-100 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-deep-blue">Login</h2>
          <p className="mt-2 text-sm text-slate-500">Acesse sua conta para continuar no portal.</p>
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
            disabled={isSubmitting}
            placeholder="seu@email.com"
            icon="mail"
          />
          <FormField
            id="password"
            label="Senha"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={setPassword}
            disabled={isSubmitting}
            placeholder="••••••••"
            icon="lock"
          />

          <div className="flex items-center justify-end">
            <Link
              to="/login/forgot"
              className={`text-sm font-medium transition-colors ${
                isSubmitting
                  ? "pointer-events-none text-slate-400"
                  : "text-deep-blue hover:text-primary"
              }`}
            >
              Esqueceu a senha?
            </Link>
          </div>

          <FormError message={error} emitGlobal={false} />

          <div className="pt-2">
            <PrimaryButton type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="inline-flex items-center justify-center" aria-label="Carregando">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                </span>
              ) : (
                "Entrar"
              )}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}