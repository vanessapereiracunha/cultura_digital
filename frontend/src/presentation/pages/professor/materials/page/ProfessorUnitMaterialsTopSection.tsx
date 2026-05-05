import FormError from '../../../../components/forms/FormError';
import { Breadcrumb } from '../../components/Breadcrumb';

interface ProfessorUnitMaterialsTopSectionProps {
  subjectId: string;
  subjectName: string;
  unitName: string;
  subjectGrade?: string;
  activeCount: number;
  error?: string;
}

export default function ProfessorUnitMaterialsTopSection({
  subjectId,
  subjectName,
  unitName,
  subjectGrade,
  activeCount,
  error,
}: ProfessorUnitMaterialsTopSectionProps) {
  return (
    <div className="mb-6 md:mb-8">
      <div className="mb-3">
        <Breadcrumb
          items={[
            { label: 'Disciplinas', path: '/subjects' },
            { label: subjectName },
            { label: 'Unidades', path: `/subjects/${subjectId}/units` },
            { label: 'Materiais', isActive: true },
          ]}
        />
      </div>

      <div className="mt-2 rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-slate-50 to-slate-100 p-4 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-deep-blue md:text-3xl">Materiais da Unidade</h1>
            <p className="mt-2 text-slate-600">
              {unitName} {subjectGrade ? `- ${subjectGrade}` : ''}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <span className="rounded-full bg-deep-blue/10 px-3 py-1 text-xs font-semibold text-deep-blue">
            Disciplina: {subjectName}
          </span>
          <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
            Materiais criados: {activeCount}/3
          </span>
          {subjectGrade ? (
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
              Série: {subjectGrade}
            </span>
          ) : null}
        </div>
      </div>

      <FormError message={error ?? undefined} showInline={false} />
    </div>
  );
}
