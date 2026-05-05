import type { User } from "../../../../../domain/entities/user";
import { Profile } from "../../../../../domain/enums/profile";

function TeacherStatusPill({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${
        isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"
      }`}
    >
      {isActive ? "Ativo" : "Inativo"}
    </span>
  );
}

function TeacherAvatar({ name }: { name: string }) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return (
      <div className="flex size-9 items-center justify-center rounded-full bg-primary/20 font-bold text-deep-blue">
        P
      </div>
    );
  }

  const initial =
    parts.length === 1
      ? parts[0].slice(0, 2).toUpperCase()
      : `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();

  return (
    <div className="flex size-9 items-center justify-center rounded-full bg-primary/20 font-bold text-deep-blue">
      {initial}
    </div>
  );
}

function ProfileBadge({ profile }: { profile: User["profile"] }) {
  const label = profile === Profile.MANAGER ? "Gestor" : profile === Profile.PROFESSOR ? "Professor" : "Administrador";

  const className =
    profile === Profile.MANAGER
      ? "bg-blue-100 text-blue-700"
      : profile === Profile.PROFESSOR
      ? "bg-amber-100 text-amber-700"
      : "bg-indigo-100 text-indigo-700";

  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${className}`}>{label}</span>;
}

function formatAuthorizedDisciplines(user: User) {
  if (user.profile !== Profile.PROFESSOR || user.authorizedDisciplines.length === 0) {
    return null;
  }

  return user.authorizedDisciplines.map((discipline) => discipline.name).join(", ");
}

interface ManagerTeachersTableProps {
  users: User[];
  municipalityById: Map<string, string>;
  onViewProfile: (teacherId: string) => void;
}

export function ManagerTeachersTable({
  users,
  municipalityById,
  onViewProfile,
}: ManagerTeachersTableProps) {
  return (
    <section className="mb-8">
      <div className="lg:hidden">
        {users.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500 shadow-sm">
            Nenhum professor encontrado.
          </div>
        ) : (
          <div className="space-y-3">
            {users.map((teacher) => {
              const authorizedDisciplines = formatAuthorizedDisciplines(teacher);

              return (
                <article key={teacher.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <TeacherAvatar name={teacher.name} />
                      <div className="min-w-0">
                        <p className="text-base font-bold text-deep-blue">{teacher.name}</p>
                        <p className="mt-1 break-words text-sm text-slate-600">{teacher.email}</p>
                        {authorizedDisciplines ? (
                          <p className="mt-2 text-xs text-slate-500">Disciplinas: {authorizedDisciplines}</p>
                        ) : null}
                      </div>
                    </div>
                    <TeacherStatusPill isActive={teacher.active} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <ProfileBadge profile={teacher.profile} />
                    <span className="text-xs text-slate-500">{municipalityById.get(teacher.municipalityId) ?? "-"}</span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => onViewProfile(teacher.id)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-deep-blue"
                    >
                      Ver
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Nome</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Email</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Perfil</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Município</th>
                <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Ações</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {users.length === 0 ? (
                <tr>
                  <td className="px-6 py-8 text-center text-sm text-slate-500" colSpan={6}>
                    Nenhum professor encontrado.
                  </td>
                </tr>
              ) : (
                users.map((teacher) => {
                  const authorizedDisciplines = formatAuthorizedDisciplines(teacher);

                  return (
                    <tr key={teacher.id} className="transition-colors hover:bg-slate-50/80">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <TeacherAvatar name={teacher.name} />
                          <div>
                            <span className="text-sm font-semibold text-deep-blue">{teacher.name}</span>
                            {authorizedDisciplines ? (
                              <p className="mt-1 max-w-xs text-xs text-slate-500">Disciplinas: {authorizedDisciplines}</p>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">{teacher.email}</td>

                      <td className="px-6 py-4">
                        <ProfileBadge profile={teacher.profile} />
                      </td>

                      <td className="px-6 py-4 text-sm">{municipalityById.get(teacher.municipalityId) ?? "-"}</td>

                      <td className="px-6 py-4 text-center">
                        <TeacherStatusPill isActive={teacher.active} />
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onViewProfile(teacher.id)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-deep-blue"
                          >
                            Ver
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
