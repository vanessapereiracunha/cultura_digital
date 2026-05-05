import PaginationBar from '../../../../components/common/PaginationBar';

export function AdminUsersPagination({
  page,
  pageSize,
  total,
  hasNextPage,
  onPrev,
  onNext,
  entityLabel = "usuários",
}: {
  page: number;
  pageSize: number;
  total: number;
  hasNextPage: boolean;
  onPrev: () => void;
  onNext: () => void;
  entityLabel?: string;
}) {
  return (
    <PaginationBar
      page={page}
      pageSize={pageSize}
      total={total}
      hasNextPage={hasNextPage}
      onPrev={onPrev}
      onNext={onNext}
      itemLabel={entityLabel}
    />
  );
}

