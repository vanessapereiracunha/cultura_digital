import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getHomeRouteByProfile } from "../../routes/getHomeRouteByProfile";

export default function ForbiddenPage() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background-light px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-deep-blue">Acesso negado</h1>
        <p className="mt-3 text-sm text-slate-600">
          Você está autenticado, mas não possui permissão para acessar esta página.
        </p>
        <div className="mt-6">
          <Link
            to={getHomeRouteByProfile(user?.profile)}
            className="inline-flex items-center justify-center rounded-lg bg-deep-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-primary"
          >
            Voltar para página inicial
          </Link>
        </div>
      </div>
    </div>
  );
}
