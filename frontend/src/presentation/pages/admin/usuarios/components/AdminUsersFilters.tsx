import type { Municipality } from "../../../../../domain/entities";
import { groupMunicipalitiesForSelect } from "../../../../../shared/piauiMunicipalityMesorregion";
import type { AdminUsersProfileFilter } from "../../types/AdminUsersTypes";

interface AdminUsersFiltersProps {
  profile: AdminUsersProfileFilter;
  municipalityId: string | "all";
  search: string;
  municipalities: Municipality[];
  onChangeProfile: (value: AdminUsersProfileFilter) => void;
  onChangeMunicipalityId: (value: string | "all") => void;
  onChangeSearch: (value: string) => void;
  hideProfileFilter?: boolean;
}

export function AdminUsersFilters({
  profile,
  municipalityId,
  search,
  municipalities,
  onChangeProfile,
  onChangeMunicipalityId,
  onChangeSearch,
  hideProfileFilter = false,
}: AdminUsersFiltersProps) {
  const groupedMunicipalities = groupMunicipalitiesForSelect(municipalities);

  return (
    <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:mb-8 md:p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-deep-blue">Filtros</h2>
        <p className="mt-1 text-sm text-slate-500">Busque ou filtre a lista de usuários.</p>
      </div>

      <div className={`grid grid-cols-1 gap-4 md:gap-6 ${hideProfileFilter ? "md:grid-cols-3" : "md:grid-cols-4"}`}>
        {hideProfileFilter ? null : (
          <div className="flex min-w-0 flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Perfil</label>
            <select
              value={profile}
              onChange={(e) => onChangeProfile(e.target.value as AdminUsersProfileFilter)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
            >
              <option value="all">Todos os Perfis</option>
              <option value="gestor">Gestor</option>
              <option value="professor">Professor</option>
              <option value="ipaags">Administrador</option>
            </select>
          </div>
        )}

        <div className="flex min-w-0 flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Município</label>
          <select
            value={municipalityId}
            onChange={(e) => onChangeMunicipalityId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
          >
            <option value="all">Todos os Municípios</option>
            {groupedMunicipalities.map((group) => (
              <optgroup key={group.key} label={group.label}>
                {group.items.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} - {m.state}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5 md:col-span-2">
          <label className="text-sm font-medium text-slate-700">Buscar</label>
          <input
            value={search}
            onChange={(e) => onChangeSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-deep-blue focus:outline-none focus:ring-2 focus:ring-deep-blue/15"
            placeholder="Nome ou e-mail..."
            type="text"
          />
        </div>
      </div>
    </section>
  );
}