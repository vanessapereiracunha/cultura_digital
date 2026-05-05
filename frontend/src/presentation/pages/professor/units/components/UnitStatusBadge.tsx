interface UnitStatusBadgeProps {
  status: 'pendente' | 'andamento' | 'concluida';
}

export function UnitStatusBadge({ status }: UnitStatusBadgeProps) {
  const statusConfig = {
    pendente: {
      label: 'PENDENTE',
      className: 'bg-amber-500 text-white',
    },
    andamento: {
      label: 'EM ANDAMENTO',
      className: 'bg-blue-500 text-white',
    },
    concluida: {
      label: 'CONCLUÍDA',
      className: 'bg-green-500 text-white',
    },
  };

  const config = statusConfig[status];

  return (
    <span className={`${config.className} text-[10px] font-bold px-2 py-1 uppercase tracking-tighter`}>
      {config.label}
    </span>
  );
}