import type { User } from '../../../../../domain/entities/user';

interface ManagerTeacherProfileModalProps {
  teacher: User | null;
  municipalityLabel: string;
  onClose: () => void;
}

export function ManagerTeacherProfileModal({
  teacher,
  municipalityLabel,
  onClose,
}: ManagerTeacherProfileModalProps) {
  if (!teacher) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-4xl rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 p-5 md:p-6">
          <div>
            <h2 className="text-xl font-bold text-deep-blue">Perfil do Professor</h2>
            <p className="mt-1 text-sm text-slate-600">Visualização completa dos dados cadastrais e disciplinas autorizadas.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Fechar
          </button>
        </div>

        <div className="max-h-[75vh] space-y-6 overflow-y-auto p-5 md:p-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-bold text-deep-blue">Dados do Professor</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Nome</p>
                <p className="mt-1 text-sm text-slate-800">{teacher.name}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">E-mail</p>
                <p className="mt-1 break-all text-sm text-slate-800">{teacher.email}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Telefone</p>
                <p className="mt-1 text-sm text-slate-800">{teacher.phone || 'Não informado'}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Município</p>
                <p className="mt-1 text-sm text-slate-800">{municipalityLabel}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Perfil</p>
                <p className="mt-1 text-sm text-slate-800">Professor</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Status</p>
                <p className={`mt-1 text-sm ${teacher.active ? 'text-emerald-700' : 'text-slate-600'}`}>
                  {teacher.active ? 'Ativo' : 'Inativo'}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Endereço</p>
              <p className="mt-1 text-sm text-slate-800">{teacher.address || 'Não informado'}</p>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-bold text-deep-blue">Disciplinas Autorizadas</h3>
            {teacher.authorizedDisciplines.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {teacher.authorizedDisciplines.map((discipline) => (
                  <li key={discipline.name} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                    {discipline.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                Nenhuma disciplina autorizada cadastrada para este professor.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
