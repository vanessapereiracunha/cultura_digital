interface SubjectCardProps {
  subject: {
    id: string;
    nome: string;
    descricao?: string;
    serie: string;
  };
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting?: boolean;
}

export function SubjectCard({
  subject,
  isMenuOpen,
  onToggleMenu,
  onClick,
  onEdit,
  onDelete,
  isDeleting = false,
}: SubjectCardProps) {
  return (
    <article
      onClick={onClick}
      className="group relative flex h-full min-h-[220px] cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
    >
      <div className="h-1.5 w-full bg-primary" />
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold text-deep-blue">{subject.nome}</h3>
          <div className="relative">
            <button
              onClick={(event) => {
                event.stopPropagation();
                onToggleMenu();
              }}
              className="text-slate-400 hover:text-deep-blue"
            >
              <span className="material-symbols-outlined">more_vert</span>
            </button>

            {isMenuOpen && (
              <div
                onClick={(event) => event.stopPropagation()}
                className="absolute right-0 z-10 mt-1 w-32 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
              >
                <button
                  onClick={onEdit}
                  className="block w-full rounded px-3 py-2 text-left text-sm text-blue-700 hover:bg-blue-50"
                >
                  Editar
                </button>
                <button
                  onClick={onDelete}
                  disabled={isDeleting}
                  className="block w-full rounded px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Excluir
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="min-h-[44px]">
          {subject.descricao ? (
            <p className="text-sm leading-relaxed text-slate-500">{subject.descricao}</p>
          ) : (
            <p className="text-sm italic text-slate-400">Sem descrição</p>
          )}
        </div>
        
        <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-400">
          {subject.serie}
        </p>
      </div>
    </article>
  );
}