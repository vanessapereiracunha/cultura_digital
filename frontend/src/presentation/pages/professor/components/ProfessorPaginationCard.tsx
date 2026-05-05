import PaginationBar from '../../../components/common/PaginationBar';

interface ProfessorPaginationCardProps {
  page: number;
  pageSize: number;
  total: number;
  hasNextPage: boolean;
  onPrev: () => void;
  onNext: () => void;
  itemLabel: string;
  className?: string;
}

export function ProfessorPaginationCard({
  page,
  pageSize,
  total,
  hasNextPage,
  onPrev,
  onNext,
  itemLabel,
  className = 'rounded-xl border border-slate-200 bg-white shadow-sm',
}: ProfessorPaginationCardProps) {
  return (
    <div className={className}>
      <PaginationBar
        page={page}
        pageSize={pageSize}
        total={total}
        hasNextPage={hasNextPage}
        onPrev={onPrev}
        onNext={onNext}
        itemLabel={itemLabel}
        verb="Exibindo"
        containerClassName="flex flex-col gap-2 px-4 py-3 text-sm text-slate-600 md:flex-row md:items-center md:justify-between"
      />
    </div>
  );
}