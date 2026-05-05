import { ProfessorPaginationCard } from '../../components/ProfessorPaginationCard';
import { SubjectCard } from './SubjectCard';

type SubjectItem = {
  id: string;
  nome: string;
  area_ensino: string;
  serie: string;
  descricao?: string;
};

type Props = {
  page: number;
  pageSize: number;
  total: number;
  hasNextPage: boolean;
  subjects: SubjectItem[];
  openMenuId: string | null;
  authorizedDisciplinesCount: number;
  isDeleting: boolean;
  onPrevPage: () => void;
  onNextPage: () => void;
  onToggleMenu: (subjectId: string) => void;
  onOpenUnits: (subject: SubjectItem) => void;
  onOpenEdit: (subject: SubjectItem) => void;
  onOpenDelete: (subjectId: string, subjectName: string) => void;
  onOpenCreate: () => void;
};

export default function ProfessorSubjectsGridSection({
  page,
  pageSize,
  total,
  hasNextPage,
  subjects,
  openMenuId,
  authorizedDisciplinesCount,
  isDeleting,
  onPrevPage,
  onNextPage,
  onToggleMenu,
  onOpenUnits,
  onOpenEdit,
  onOpenDelete,
  onOpenCreate,
}: Props) {
  return (
    <section>
      <ProfessorPaginationCard
        page={page}
        pageSize={pageSize}
        total={total}
        hasNextPage={hasNextPage}
        onPrev={onPrevPage}
        onNext={onNextPage}
        itemLabel="disciplinas"
        className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm"
      />
      <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {subjects.map((subject) => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            isMenuOpen={openMenuId === subject.id}
            onToggleMenu={() => onToggleMenu(subject.id)}
            onClick={() => onOpenUnits(subject)}
            onEdit={() => onOpenEdit(subject)}
            onDelete={() => onOpenDelete(subject.id, subject.nome)}
            isDeleting={isDeleting}
          />
        ))}

        <article
          onClick={onOpenCreate}
          className={`group relative flex flex-col overflow-hidden rounded-xl border-2 border-dashed bg-white shadow-sm transition-all ${authorizedDisciplinesCount === 0
              ? 'cursor-not-allowed border-slate-200 opacity-60'
              : 'cursor-pointer border-slate-200 hover:-translate-y-1 hover:border-primary hover:shadow-md'
            }`}
        >
          <button
            type="button"
            disabled={authorizedDisciplinesCount === 0}
            className="flex min-h-[220px] flex-1 flex-col items-center justify-center p-8 text-slate-400 transition-colors group-hover:text-primary disabled:cursor-not-allowed"
          >
            {authorizedDisciplinesCount > 0 ? (
              <span className="material-symbols-outlined mb-2 text-4xl" aria-hidden="true">add_circle</span>
            ) : null}
            <span className="font-medium">
              {authorizedDisciplinesCount === 0 ? 'Nenhuma disciplina autorizada' : 'Adicionar Disciplina'}
            </span>
          </button>
        </article>
      </div>
    </section>
  );
}
