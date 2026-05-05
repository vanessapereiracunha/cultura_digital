import { AdminUsersFilters } from './AdminUsersFilters';
import { AdminUsersHeader } from './AdminUsersHeader';
import { AdminUsersPagination } from './AdminUsersPagination';
import { AdminUsersTable } from './AdminUsersTable';
import type { AdminUsersProfileFilter } from '../../types/AdminUsersTypes';
import type { Municipality } from '../../../../../domain/entities';
import type { User } from '../../../../../domain/entities/user';

type PageConfig = {
  title: string;
  subtitle: string;
  newUserLabel: string;
  hideProfileFilter: boolean;
  entityLabel: string;
  showCredits: boolean;
};

interface AdminUsersMainContentProps {
  profile: AdminUsersProfileFilter;
  municipalityId: string | 'all';
  search: string;
  municipalities: Municipality[];
  users: User[];
  municipalityById: Map<string, string>;
  page: number;
  pageSize: number;
  total: number;
  hasNextPage: boolean;
  pageConfig: PageConfig;
  onChangeProfile: (value: AdminUsersProfileFilter) => void;
  onChangeMunicipalityId: (value: string | 'all') => void;
  onChangeSearch: (value: string) => void;
  onOpenCredits: () => void;
  onOpenImport: () => void;
  onOpenCreateUser: () => void;
  onOpenEditUser: (userId: string) => void;
  onOpenDeactivateUser: (user: { id: string; name: string; active: boolean }) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
}

export default function AdminUsersMainContent({
  profile,
  municipalityId,
  search,
  municipalities,
  users,
  municipalityById,
  page,
  pageSize,
  total,
  hasNextPage,
  pageConfig,
  onChangeProfile,
  onChangeMunicipalityId,
  onChangeSearch,
  onOpenCredits,
  onOpenImport,
  onOpenCreateUser,
  onOpenEditUser,
  onOpenDeactivateUser,
  onPrevPage,
  onNextPage,
}: AdminUsersMainContentProps) {
  return (
    <div className="mx-auto max-w-7xl">
      <AdminUsersHeader
        title={pageConfig.title}
        subtitle={pageConfig.subtitle}
        newUserLabel={pageConfig.newUserLabel}
        onClickCredits={pageConfig.showCredits ? onOpenCredits : undefined}
        onClickImport={onOpenImport}
        onClickNewUser={onOpenCreateUser}
      />

      <AdminUsersFilters
        profile={profile}
        municipalityId={municipalityId}
        search={search}
        municipalities={municipalities}
        onChangeProfile={onChangeProfile}
        onChangeMunicipalityId={onChangeMunicipalityId}
        onChangeSearch={onChangeSearch}
        hideProfileFilter={pageConfig.hideProfileFilter}
      />

      <AdminUsersTable
        users={users}
        municipalityById={municipalityById}
        onEditUser={(u) => onOpenEditUser(u.id)}
        onDeactivateUser={(u) => onOpenDeactivateUser({ id: u.id, name: u.name, active: u.active })}
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <AdminUsersPagination
          page={page}
          pageSize={pageSize}
          total={total}
          hasNextPage={hasNextPage}
          onPrev={onPrevPage}
          onNext={onNextPage}
          entityLabel={pageConfig.entityLabel}
        />
      </div>
    </div>
  );
}
