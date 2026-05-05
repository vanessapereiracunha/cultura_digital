import { AdminCreateUserModal } from './AdminCreateUserModal';
import { AdminEditUserModal } from './AdminEditUserModal';
import { AdminImportUsersModal } from './AdminImportUsersModal';
import { CreditsConfigModal } from './CreditsConfigModal';
import ConfirmModal from '../../../../components/common/ConfirmModal';
import type { Municipality } from '../../../../../domain/entities';
import type { User } from '../../../../../domain/entities/user';
import type { CreateUserDTO, CreateUserResult, UpdateUserDTO } from '../../../../../application/ports/userPort';

type PageConfig = {
  createTitle: string;
  submitLabel: string;
  defaultProfile: CreateUserDTO['profile'];
  lockProfile: boolean;
};

interface ImportResult {
  total: number;
  success: number;
  failed: Array<{ email: string; name: string; reason: string }>;
}

interface AdminUsersModalsProps {
  isCreateUserOpen: boolean;
  createUserModalKey: number;
  isCreditsOpen: boolean;
  isImportOpen: boolean;
  userToDeactivate: { id: string; name: string; active: boolean } | null;
  deactivateError: string;
  userToEditId: string | null;
  userToEdit: User | null;
  editUserModalKey: number;
  municipalities: Municipality[];
  pageConfig: PageConfig;
  isCreating: boolean;
  isUpdating: boolean;
  isDeactivating: boolean;
  isReactivating: boolean;
  onCloseCreateUser: () => void;
  onCloseCredits: () => void;
  onCloseImport: () => void;
  onCloseEditUser: () => void;
  onCloseDeactivateConfirm: () => void;
  onCreateUser: (data: CreateUserDTO) => Promise<CreateUserResult>;
  onUpdateUser: (data: UpdateUserDTO) => Promise<User>;
  onImportUsers: (rows: CreateUserDTO[]) => Promise<ImportResult>;
  onConfirmToggleStatus: () => Promise<void>;
}

export default function AdminUsersModals({
  isCreateUserOpen,
  createUserModalKey,
  isCreditsOpen,
  isImportOpen,
  userToDeactivate,
  deactivateError,
  userToEditId,
  userToEdit,
  editUserModalKey,
  municipalities,
  pageConfig,
  isCreating,
  isUpdating,
  isDeactivating,
  isReactivating,
  onCloseCreateUser,
  onCloseCredits,
  onCloseImport,
  onCloseEditUser,
  onCloseDeactivateConfirm,
  onCreateUser,
  onUpdateUser,
  onImportUsers,
  onConfirmToggleStatus,
}: AdminUsersModalsProps) {
  return (
    <>
      <AdminCreateUserModal
        key={createUserModalKey}
        isOpen={isCreateUserOpen}
        onClose={onCloseCreateUser}
        municipalities={municipalities}
        isLoading={isCreating}
        onCreateUser={onCreateUser}
        title={pageConfig.createTitle}
        submitLabel={pageConfig.submitLabel}
        defaultProfile={pageConfig.defaultProfile}
        lockProfile={pageConfig.lockProfile}
      />

      <AdminImportUsersModal
        isOpen={isImportOpen}
        onClose={onCloseImport}
        municipalities={municipalities}
        targetProfile={pageConfig.defaultProfile}
        onImportUsers={onImportUsers}
      />

      {userToEdit ? (
        <AdminEditUserModal
          key={editUserModalKey}
          isOpen={Boolean(userToEditId)}
          onClose={onCloseEditUser}
          user={userToEdit}
          municipalities={municipalities}
          isLoading={isUpdating}
          onUpdateUser={onUpdateUser}
        />
      ) : null}

      <CreditsConfigModal isOpen={isCreditsOpen} onClose={onCloseCredits} />

      <ConfirmModal
        isOpen={Boolean(userToDeactivate)}
        onClose={onCloseDeactivateConfirm}
        onConfirm={onConfirmToggleStatus}
        title={userToDeactivate?.active ? 'Desativar usuário' : 'Reativar usuário'}
        message={
          userToDeactivate
            ? userToDeactivate.active
              ? `Tem certeza que deseja desativar o usuário ${userToDeactivate.name}?`
              : `Tem certeza que deseja reativar o usuário ${userToDeactivate.name}?`
            : 'Tem certeza que deseja alterar o status deste usuário?'
        }
        confirmLabel={userToDeactivate?.active ? 'Desativar' : 'Reativar'}
        variant={userToDeactivate?.active ? 'danger' : 'info'}
        isLoading={isDeactivating || isReactivating}
        error={deactivateError}
      />
    </>
  );
}
