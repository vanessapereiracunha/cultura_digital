export function AdminUsersHeader({
  title = "Gerenciamento de Usuários",
  subtitle = "Crie e gerencie os usuários do sistema",
  newUserLabel = "Novo Usuário",
  onClickCredits,
  onClickImport,
  onClickNewUser,
}: {
  title?: string;
  subtitle?: string;
  newUserLabel?: string;
  onClickCredits?: () => void;
  onClickImport?: () => void;
  onClickNewUser?: () => void;
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-6 md:mb-10 xl:flex-row xl:items-end">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-deep-blue md:text-4xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-slate-500">{subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:flex xl:flex-wrap xl:justify-end">
        {onClickCredits ? (
          <button
            type="button"
            onClick={onClickCredits}
            className="inline-flex w-full items-center justify-center rounded-lg bg-deep-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 xl:w-auto"
          >
            Configurar Créditos
          </button>
        ) : null}

        <button
          type="button"
          onClick={onClickImport}
          disabled={!onClickImport}
          className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 xl:w-auto"
        >
          Importar Lista
        </button>

        <button
          type="button"
          onClick={onClickNewUser}
          disabled={!onClickNewUser}
          className={`inline-flex w-full items-center justify-center rounded-lg bg-deep-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-blue/90 disabled:cursor-not-allowed disabled:opacity-60 ${onClickCredits ? "sm:col-span-2" : ""} xl:w-auto`}
        >
          {newUserLabel}
        </button>
      </div>
    </div>
  );
}

