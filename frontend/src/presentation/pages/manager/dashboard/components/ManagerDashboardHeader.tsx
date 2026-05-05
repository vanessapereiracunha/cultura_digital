interface ManagerDashboardHeaderProps {
  title?: string;
  subtitle?: string;
}

export function ManagerDashboardHeader({
  title = "Dashboard do Gestor",
  subtitle = "Métricas e relatórios do município",
}: ManagerDashboardHeaderProps) {
  return (
    <header className="mb-10">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight text-deep-blue">{title}</h2>
        <p className="mt-1 text-slate-500">{subtitle}</p>
      </div>
    </header>
  );
}
