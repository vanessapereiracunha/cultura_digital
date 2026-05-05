import type { User } from "../../../../../domain/entities/user";
import { Profile } from "../../../../../domain/enums/profile";

function getInitials(name: string) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
        active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"
      }`}
    >
      {active ? "Ativo" : "Inativo"}
    </span>
  );
}

function getAuthorizedDisciplines(user: User): string[] {
  if (user.profile !== Profile.PROFESSOR || user.authorizedDisciplines.length === 0) {
    return [];
  }

  return user.authorizedDisciplines.map((discipline) => discipline.name);
}

function getDisciplinePreview(disciplines: string[], visibleCount: number) {
  const visible = disciplines.slice(0, visibleCount);
  const remaining = Math.max(0, disciplines.length - visible.length);
  return { visible, remaining };
}

interface AdminUsersTableProps {
  users: User[];
  municipalityById: Map<string, string>;
  onEditUser?: (user: User) => void;
  onDeactivateUser?: (user: User) => void;
}

export function AdminUsersTable({ users, municipalityById, onEditUser, onDeactivateUser }: AdminUsersTableProps) {
  const mobileActionButtonBase =
    "inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold transition-colors disabled:opacity-50";
  const desktopActionButtonBase =
    "inline-flex h-8 w-[104px] items-center justify-center whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold transition-colors disabled:opacity-50";

  return (
    <div className="mb-8">
      <div className="xl:hidden">
        {users.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500 shadow-sm">
            Nenhum usuário encontrado.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {users.map((u) => {
                const authorizedDisciplines = getAuthorizedDisciplines(u);
                const disciplines = getDisciplinePreview(authorizedDisciplines, 3);
                const municipalityName = municipalityById.get(u.municipalityId) ?? "-";

                return (
                  <article key={u.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/20 font-bold text-deep-blue">
                          {getInitials(u.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-base font-bold text-deep-blue">{u.name}</p>
                          <p className="mt-1 break-words text-sm text-slate-600">{u.email}</p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <StatusBadge active={u.active} />
                        <ProfileBadge profile={u.profile} />
                      </div>
                    </div>

                    <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Município</p>
                      <p className="mt-1 text-sm text-slate-700">{municipalityName}</p>
                    </div>

                    {authorizedDisciplines.length > 0 ? (
                      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Disciplinas autorizadas</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {disciplines.visible.map((discipline) => (
                            <span
                              key={`${u.id}-${discipline}`}
                              className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                            >
                              {discipline}
                            </span>
                          ))}
                          {disciplines.remaining > 0 ? (
                            <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600">
                              +{disciplines.remaining}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onEditUser?.(u)}
                        disabled={!onEditUser}
                        className={`${mobileActionButtonBase} text-slate-700 hover:border-deep-blue/20 hover:bg-deep-blue/5 hover:text-deep-blue`}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeactivateUser?.(u)}
                        disabled={!onDeactivateUser}
                        className={`${mobileActionButtonBase} ${
                          u.active
                            ? "text-slate-600 hover:bg-red-50 hover:text-red-500 disabled:hover:bg-white disabled:hover:text-slate-400"
                            : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 disabled:hover:bg-white disabled:hover:text-slate-400"
                        }`}
                      >
                        {u.active ? "Desativar" : "Reativar"}
                      </button>
                    </div>
                  </article>
                );
            })}
          </div>
        )}
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:block">
      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
            <th className="w-[34%] px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Usuário</th>
            <th className="w-[22%] px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Email</th>
            <th className="w-[12%] px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Perfil</th>
            <th className="w-[14%] px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Município</th>
            <th className="w-[8%] px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 text-center">Status</th>
            <th className="w-[10%] px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Ações</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
          {users.length === 0 ? (
            <tr>
              <td className="px-4 py-8 text-center text-sm text-slate-500" colSpan={6}>
                Nenhum usuário encontrado.
              </td>
            </tr>
          ) : (
            users.map((u) => {
              const authorizedDisciplines = getAuthorizedDisciplines(u);
              const disciplines = getDisciplinePreview(authorizedDisciplines, 2);
              const municipalityName = municipalityById.get(u.municipalityId) ?? "-";

              return (
                <tr key={u.id} className="transition-colors hover:bg-slate-50/80">
                <td className="px-4 py-4 align-top">
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 items-center justify-center rounded-full bg-primary/20 font-bold text-deep-blue">
                      {getInitials(u.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-deep-blue" title={u.name}>{u.name}</p>
                      {authorizedDisciplines.length > 0 ? (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {disciplines.visible.map((discipline) => (
                            <span
                              key={`${u.id}-table-${discipline}`}
                              className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                              title={discipline}
                            >
                              {discipline}
                            </span>
                          ))}
                          {disciplines.remaining > 0 ? (
                            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                              +{disciplines.remaining}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4 align-top text-sm text-slate-600">
                  <span className="block truncate" title={u.email}>{u.email}</span>
                </td>

                <td className="px-4 py-4 align-top">
                  <ProfileBadge profile={u.profile} />
                </td>

                <td className="px-4 py-4 align-top text-sm text-slate-700">
                  <span className="block truncate" title={municipalityName}>{municipalityName}</span>
                </td>

                <td className="px-4 py-4 align-top text-center">
                  <StatusBadge active={u.active} />
                </td>

                <td className="px-4 py-4 align-top text-right">
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEditUser?.(u)}
                      disabled={!onEditUser}
                      className={`${desktopActionButtonBase} text-slate-700 hover:border-deep-blue/20 hover:bg-deep-blue/5 hover:text-deep-blue`}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeactivateUser?.(u)}
                      disabled={!onDeactivateUser}
                      className={`${desktopActionButtonBase} ${
                        u.active
                          ? "text-slate-600 hover:bg-red-50 hover:text-red-500 disabled:hover:bg-white disabled:hover:text-slate-400"
                          : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 disabled:hover:bg-white disabled:hover:text-slate-400"
                      }`}
                    >
                      {u.active ? "Desativar" : "Reativar"}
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
    </div>
  );
}

