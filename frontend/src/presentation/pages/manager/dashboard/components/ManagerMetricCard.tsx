interface ManagerMetricCardProps {
  label: string;
  value: number;
  className?: string;
  labelClassName?: string;
}

export function ManagerMetricCard({ label, value, className, labelClassName }: ManagerMetricCardProps) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 ${className ?? ""}`}>
      <span className={`text-[10px] font-bold uppercase tracking-tight sm:text-xs sm:tracking-wider ${labelClassName ?? "text-slate-500"}`}>
        {label}
      </span>
      <div className="mt-3">
        <span className="text-2xl font-bold tracking-tight text-deep-blue sm:text-3xl">{value}</span>
      </div>
    </div>
  );
}
