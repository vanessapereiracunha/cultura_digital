import { ProfessorPaginationCard } from '../../components/ProfessorPaginationCard';
import { UnitCard } from './UnitCard';

type UnitItem = {
  id: string;
  tema: string;
  descricao?: string;
  gerado_ia?: boolean;
  atualizado_em?: string;
  disciplina_id: string;
};

type Props = {
  units: UnitItem[];
  page: number;
  pageSize: number;
  total: number;
  hasNextPage: boolean;
  subjectId: string;
  effectiveSubjectId?: string;
  isDeleting: boolean;
  unitStatusById: Record<string, 'pendente' | 'andamento' | 'concluida'>;
  onPrevPage: () => void;
  onNextPage: () => void;
  onNavigateToMaterials: (path: string) => void;
  onOpenEdit: (unit: UnitItem) => void;
  onOpenDelete: (unit: { id: string; tema: string }) => void;
};

export default function ProfessorUnitsListSection({
  units,
  page,
  pageSize,
  total,
  hasNextPage,
  subjectId,
  effectiveSubjectId,
  isDeleting,
  unitStatusById,
  onPrevPage,
  onNextPage,
  onNavigateToMaterials,
  onOpenEdit,
  onOpenDelete,
}: Props) {
  if (units.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white py-12 text-center text-slate-500 shadow-sm">
        <p>Nenhuma unidade cadastrada.</p>
        <p className="mt-2">Crie manualmente ou solicite sugestões da IA.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ProfessorPaginationCard
        page={page}
        pageSize={pageSize}
        total={total}
        hasNextPage={hasNextPage}
        onPrev={onPrevPage}
        onNext={onNextPage}
        itemLabel="unidades"
      />
      {units.map((unit) => (
        <UnitCard
          key={unit.id}
          unit={unit}
          status={unitStatusById[unit.id] ?? 'pendente'}
          isDeleting={isDeleting}
          onViewMaterials={() =>
            onNavigateToMaterials(`/subjects/${effectiveSubjectId || subjectId || unit.disciplina_id}/units/${unit.id}/materials`)
          }
          onEdit={() => onOpenEdit(unit)}
          onDelete={() => onOpenDelete({ id: unit.id, tema: unit.tema })}
        />
      ))}
    </div>
  );
}
