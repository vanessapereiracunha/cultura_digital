export default function ChangePasswordSuccessPanel() {
  return (
    <div className="mx-auto max-w-7xl">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-deep-blue">Alterar Senha</h1>
        <p className="mt-2 text-slate-500">Sua senha foi alterada com sucesso!</p>
      </header>

      <article className="max-w-2xl rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <span className="material-symbols-outlined text-3xl text-green-600">check_circle</span>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">
                Sua senha foi alterada com sucesso. Você será redirecionado para as configurações em alguns segundos...
              </p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
