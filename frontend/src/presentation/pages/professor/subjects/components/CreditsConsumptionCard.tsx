import { useMonthlyLimit } from "../hooks/useMonthlyLimit";

export function CreditsConsumptionCard() {
  const { limit, used, percentage, details, typeLimits, assignedDisciplinesCount, isLoading } = useMonthlyLimit();

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-center py-6">
          <div className="text-center">
            <div className="relative mx-auto mb-3 h-10 w-10">
              <div className="absolute h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
            </div>
            <p className="text-xs font-medium text-slate-500">Carregando créditos...</p>
          </div>
        </div>
      </div>
    );
  }

  const remaining = limit - used;
  const hasLimitInconsistency = limit === 0 && assignedDisciplinesCount > 0;

  const getStatusColor = () => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 70) return 'text-amber-600';
    return 'text-primary';
  };

  const consumptionItems = [
    {
      label: 'Unidades IA', icon: 'bookmark', used: details.unidade, limit: typeLimits?.unidade,
      bg: 'bg-indigo-50', text: 'text-indigo-600', bold: 'text-indigo-700', muted: 'text-indigo-400'
    },
    {
      label: 'Planos de Aula', icon: 'description', used: details.plano, limit: typeLimits?.plano,
      bg: 'bg-blue-50', text: 'text-blue-600', bold: 'text-blue-700', muted: 'text-blue-400'
    },
    {
      label: 'Atividades', icon: 'assignment', used: details.atividade, limit: typeLimits?.atividade,
      bg: 'bg-teal-50', text: 'text-teal-600', bold: 'text-teal-700', muted: 'text-teal-400'
    },
    {
      label: 'Slides', icon: 'slideshow', used: details.slide, limit: typeLimits?.slide,
      bg: 'bg-orange-50', text: 'text-orange-600', bold: 'text-orange-700', muted: 'text-orange-400'
    },
  ];

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
      {hasLimitInconsistency ? (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <p className="font-medium">Não foi possível carregar seu limite de créditos.</p>
          <p className="mt-1 text-amber-700">
            Você possui disciplinas autorizadas, mas o limite mensal está zerado. Atualize a página e, se persistir,
            solicite ao administrador para revisar os seus créditos.
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-6 xl:flex-row xl:items-stretch xl:gap-8">
        <div className="xl:w-[320px] xl:min-w-[320px]">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Créditos disponíveis</p>
          <div className={`rounded-lg ${percentage >= 90 ? 'bg-red-50' : percentage >= 70 ? 'bg-amber-50' : 'bg-primary/10'} p-3`}>
            <div className="mb-1 flex items-center gap-2">
              <span className={`material-symbols-outlined text-base ${getStatusColor()}`}>token</span>
              <span className={`text-xs font-medium ${getStatusColor()}`}>Créditos restantes</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className={`text-lg font-bold ${getStatusColor()}`}>{remaining}</span>
              <span className={`text-xs ${percentage >= 90 ? 'text-red-400' : percentage >= 70 ? 'text-amber-400' : 'text-primary/60'}`}>/ {limit}</span>
            </div>
          </div>
        </div>

        <div className="hidden w-px self-stretch bg-slate-200 xl:block" />
        <div className="h-px w-full bg-slate-200 xl:hidden" />

        <div className="flex-1">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Créditos consumidos em</p>
          <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
            {consumptionItems.map((item) => {
              return (
                <div key={item.label} className={`min-h-[86px] rounded-lg ${item.bg} p-3`}>
                  <div className="mb-1 flex items-center gap-2">
                    <span className={`material-symbols-outlined text-base ${item.text}`}>{item.icon}</span>
                    <span className={`text-xs font-medium ${item.text}`}>{item.label}</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-lg font-bold ${item.bold}`}>{item.used}</span>
                    {item.limit ? (
                      <span className={`text-xs ${item.muted}`}>/ {item.limit}</span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}