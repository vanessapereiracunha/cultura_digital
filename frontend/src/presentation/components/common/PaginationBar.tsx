interface PaginationBarProps {
  page: number;
  pageSize: number;
  total: number;
  hasNextPage: boolean;
  onPrev: () => void;
  onNext: () => void;
  itemLabel: string;
  verb?: string;
  containerClassName?: string;
  textClassName?: string;
  valueClassName?: string;
  buttonsWrapperClassName?: string;
  buttonClassName?: string;
  prevLabel?: string;
  nextLabel?: string;
}

const DEFAULT_CONTAINER_CLASS =
  'flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6';
const DEFAULT_TEXT_CLASS = 'text-xs font-medium text-slate-500 md:text-sm';
const DEFAULT_VALUE_CLASS = 'font-semibold text-deep-blue';
const DEFAULT_BUTTONS_WRAPPER_CLASS = 'grid grid-cols-2 gap-2 md:flex md:items-center';
const DEFAULT_BUTTON_CLASS =
  'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:text-slate-400 disabled:opacity-50';

export default function PaginationBar({
  page,
  pageSize,
  total,
  hasNextPage,
  onPrev,
  onNext,
  itemLabel,
  verb = 'Mostrando',
  containerClassName = DEFAULT_CONTAINER_CLASS,
  textClassName = DEFAULT_TEXT_CLASS,
  valueClassName = DEFAULT_VALUE_CLASS,
  buttonsWrapperClassName = DEFAULT_BUTTONS_WRAPPER_CLASS,
  buttonClassName = DEFAULT_BUTTON_CLASS,
  prevLabel = 'Anterior',
  nextLabel = 'Próximo',
}: PaginationBarProps) {
  const safeTotal = Math.max(total, 0);
  const safePage = Math.max(page, 1);
  const safePageSize = Math.max(pageSize, 1);
  const start = safeTotal === 0 ? 0 : (safePage - 1) * safePageSize + 1;
  const end = safeTotal === 0 ? 0 : Math.min(safePage * safePageSize, safeTotal);
  const canPrev = safePage > 1;
  const canNext = hasNextPage;

  return (
    <div className={containerClassName}>
      <p className={textClassName}>
        {verb} <span className={valueClassName}>{start}-{end}</span> de{' '}
        <span className={valueClassName}>{safeTotal}</span> {itemLabel}
      </p>

      <div className={buttonsWrapperClassName}>
        <button type="button" onClick={onPrev} disabled={!canPrev} className={buttonClassName}>
          {prevLabel}
        </button>
        <button type="button" onClick={onNext} disabled={!canNext} className={buttonClassName}>
          {nextLabel}
        </button>
      </div>
    </div>
  );
}