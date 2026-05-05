import { CreditsConsumptionCard } from './CreditsConsumptionCard';
import ProfessorSubjectsGridSection from './ProfessorSubjectsGridSection';

type SubjectItem = {
  id: string;
  nome: string;
  area_ensino: string;
  serie: string;
  descricao?: string;
};

interface ProfessorSubjectsContentProps {
  subjects: SubjectItem[];
  total: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
  openMenuId: string | null;
  authorizedDisciplines: string[];
  isDeleting: boolean;
  onPrevPage: () => void;
  onNextPage: () => void;
  onToggleMenu: (subjectId: string) => void;
  onOpenUnits: (subject: { id: string; nome: string }) => void;
  onOpenEdit: (subject: SubjectItem) => void;
  onOpenDelete: (subjectId: string, subjectName: string) => void;
  onOpenCreate: () => void;
}

export default function ProfessorSubjectsContent({
  subjects,
  total,
  page,
  pageSize,
  hasNextPage,
  openMenuId,
  authorizedDisciplines,
  isDeleting,
  onPrevPage,
  onNextPage,
  onToggleMenu,
  onOpenUnits,
  onOpenEdit,
  onOpenDelete,
  onOpenCreate,
}: ProfessorSubjectsContentProps) {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-col justify-between gap-6 md:mb-10 xl:flex-row xl:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-deep-blue md:text-4xl">Gestão de Disciplinas</h1>
          <p className="mt-1 max-w-2xl text-slate-500">Gerencie o catálogo de disciplinas acadêmicas.</p>
        </div>
      </div>

      {authorizedDisciplines.length === 0 ? (
        <section className="mb-8 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          Seu cadastro ainda não possui disciplinas autorizadas. Solicite ao IPAAGS a vinculação das disciplinas que você leciona.
        </section>
      ) : null}

      <section className="mb-8 md:mb-10">
        <CreditsConsumptionCard />
      </section>

      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-deep-blue">Minhas Disciplinas</h2>

      </div>

      <ProfessorSubjectsGridSection
        page={page}
        pageSize={pageSize}
        total={total}
        hasNextPage={hasNextPage}
        subjects={subjects}
        openMenuId={openMenuId}
        authorizedDisciplinesCount={authorizedDisciplines.length}
        isDeleting={isDeleting}
        onPrevPage={onPrevPage}
        onNextPage={onNextPage}
        onToggleMenu={onToggleMenu}
        onOpenUnits={onOpenUnits}
        onOpenEdit={onOpenEdit}
        onOpenDelete={onOpenDelete}
        onOpenCreate={onOpenCreate}
      />
    </div>
  );
}
