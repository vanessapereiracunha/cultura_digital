type Props = {
  totalProfessors: number;
  totalDisciplines: number;
  totalUnits: number;
  totalPlans: number;
  totalActivities: number;
  totalSlides: number;
};

export default function AdminMetricsSummaryCards({
  totalProfessors,
  totalDisciplines,
  totalUnits,
  totalPlans,
  totalActivities,
  totalSlides,
}: Props) {
  return (
    <section className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-400 bg-white p-4 shadow-sm md:p-5">
        <span className="text-[10px] font-bold uppercase tracking-tight text-emerald-600 sm:text-xs sm:tracking-wider">Professores</span>
        <div className="mt-3 text-2xl font-bold tracking-tight text-deep-blue sm:text-3xl">{totalProfessors}</div>
      </div>
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-blue-400 bg-white p-4 shadow-sm md:p-5">
        <span className="text-[10px] font-bold uppercase tracking-tight text-blue-600 sm:text-xs sm:tracking-wider">Disciplinas</span>
        <div className="mt-3 text-2xl font-bold tracking-tight text-deep-blue sm:text-3xl">{totalDisciplines}</div>
      </div>
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-indigo-400 bg-white p-4 shadow-sm md:p-5">
        <span className="text-[10px] font-bold uppercase tracking-tight text-indigo-600 sm:text-xs sm:tracking-wider">Unidades IA</span>
        <div className="mt-3 text-2xl font-bold tracking-tight text-deep-blue sm:text-3xl">{totalUnits}</div>
      </div>
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-sky-400 bg-white p-4 shadow-sm md:p-5">
        <span className="text-[10px] font-bold uppercase tracking-tight text-sky-600 sm:text-xs sm:tracking-wider">Planos de Aula</span>
        <div className="mt-3 text-2xl font-bold tracking-tight text-deep-blue sm:text-3xl">{totalPlans}</div>
      </div>
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-green-400 bg-white p-4 shadow-sm md:p-5">
        <span className="text-[10px] font-bold uppercase tracking-tight text-emerald-600 sm:text-xs sm:tracking-wider">Atividades</span>
        <div className="mt-3 text-2xl font-bold tracking-tight text-deep-blue sm:text-3xl">{totalActivities}</div>
      </div>
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-orange-400 bg-white p-4 shadow-sm md:p-5">
        <span className="text-[10px] font-bold uppercase tracking-tight text-orange-600 sm:text-xs sm:tracking-wider">Slides</span>
        <div className="mt-3 text-2xl font-bold tracking-tight text-deep-blue sm:text-3xl">{totalSlides}</div>
      </div>
    </section>
  );
}
