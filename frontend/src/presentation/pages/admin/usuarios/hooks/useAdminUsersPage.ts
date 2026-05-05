import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Profile } from '../../../../../domain/enums/profile';
import type { AdminUsersProfileFilter } from '../../types/AdminUsersTypes';
import { createUserUseCase } from '../../../../../di/container';
import { useMunicipalities } from '../../../../hooks/useMunicipalities';
import { useUsersManagement } from '../../../../hooks/useUsersManagement';
import type { CreateUserDTO } from '../../../../../application/ports/userPort';

function getActiveItemFromProfile(profile: AdminUsersProfileFilter) {
  if (profile === Profile.MANAGER) return 'gestores' as const;
  return 'professores' as const;
}

function parseProfileFilter(raw: string | null): AdminUsersProfileFilter {
  if (raw === Profile.PROFESSOR) return Profile.PROFESSOR;
  if (raw === Profile.MANAGER) return Profile.MANAGER;
  if (raw === Profile.IPAAGS) return Profile.IPAAGS;
  return 'all';
}

export function useAdminUsersPage(forcedProfile?: AdminUsersProfileFilter) {
  const [searchParams, setSearchParams] = useSearchParams();
  const profileFromUrl = useMemo(() => parseProfileFilter(searchParams.get('profile')), [searchParams]);
  const profile = forcedProfile ?? profileFromUrl;

  const [municipalityId, setMunicipalityId] = useState<string | 'all'>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [createUserModalKey, setCreateUserModalKey] = useState(0);
  const [isCreditsOpen, setIsCreditsOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [userToDeactivate, setUserToDeactivate] = useState<null | { id: string; name: string; active: boolean }>(null);
  const [deactivateError, setDeactivateError] = useState('');
  const [userToEditId, setUserToEditId] = useState<string | null>(null);
  const [editUserModalKey, setEditUserModalKey] = useState(0);

  const { data: municipalities = [] } = useMunicipalities();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [search]);

  const filters = useMemo(() => {
    return {
      ...(profile !== 'all' ? { profile } : {}),
      ...(municipalityId !== 'all' ? { municipalityId } : {}),
      ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
    };
  }, [profile, municipalityId, debouncedSearch]);

  const {
    users,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    createUser,
    isCreating,
    updateUser,
    isUpdating,
    deactivateUser,
    reactivateUser,
    isDeactivating,
    isReactivating,
    refetchUsers,
  } = useUsersManagement(filters, { page: currentPage, pageSize: 10 });

  const municipalityById = useMemo(() => {
    return new Map(municipalities.map((m) => [m.id, `${m.name} - ${m.state}`]));
  }, [municipalities]);

  const userToEdit = useMemo(() => {
    if (!userToEditId) return null;
    return users.find((u) => u.id === userToEditId) ?? null;
  }, [userToEditId, users]);

  const activeItem = getActiveItemFromProfile(profile);

  const pageConfig = useMemo(() => {
    if (profile === Profile.MANAGER) {
      return {
        title: 'Gerenciamento de Gestores',
        subtitle: 'Crie e gerencie os gestores municipais do sistema',
        newUserLabel: 'Novo Gestor',
        createTitle: 'Novo Gestor',
        submitLabel: 'Criar Gestor',
        defaultProfile: Profile.MANAGER,
        lockProfile: true,
        hideProfileFilter: true,
        entityLabel: 'gestores',
        showCredits: false,
      };
    }

    if (profile === Profile.PROFESSOR) {
      return {
        title: 'Gerenciamento de Professores',
        subtitle: 'Crie e gerencie os professores do sistema',
        newUserLabel: 'Novo Professor',
        createTitle: 'Novo Professor',
        submitLabel: 'Criar Professor',
        defaultProfile: Profile.PROFESSOR,
        lockProfile: true,
        hideProfileFilter: true,
        entityLabel: 'professores',
        showCredits: true,
      };
    }

    return {
      title: 'Gerenciamento de Usuários',
      subtitle: 'Crie e gerencie os usuários do sistema',
      newUserLabel: 'Novo Usuário',
      createTitle: 'Novo Usuário',
      submitLabel: 'Criar Usuário',
      defaultProfile: Profile.PROFESSOR,
      lockProfile: false,
      hideProfileFilter: false,
      entityLabel: 'usuários',
      showCredits: true,
    };
  }, [profile]);

  const handleChangeProfile = (value: AdminUsersProfileFilter) => {
    if (forcedProfile) return;
    setCurrentPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (value === 'all') {
      nextParams.delete('profile');
    } else {
      nextParams.set('profile', value);
    }
    setSearchParams(nextParams);
  };

  const handleOpenCreateUser = () => {
    setCreateUserModalKey((prev) => prev + 1);
    setIsCreateUserOpen(true);
  };

  const handleOpenEditUser = (userId: string) => {
    setEditUserModalKey((prev) => prev + 1);
    setUserToEditId(userId);
  };

  const handleOpenDeactivateUser = (user: { id: string; name: string; active: boolean }) => {
    setDeactivateError('');
    setUserToDeactivate(user);
  };

  const handleImportUsers = async (rows: CreateUserDTO[]) => {
    const failed: Array<{ email: string; name: string; reason: string }> = [];
    let success = 0;

    for (const row of rows) {
      try {
        await createUserUseCase.create(row);
        success += 1;
      } catch (e) {
        failed.push({
          email: row.email,
          name: row.name,
          reason: e instanceof Error ? e.message : 'Erro ao criar usuário',
        });
      }
    }

    await refetchUsers();

    return { total: rows.length, success, failed };
  };

  const handleConfirmToggleStatus = async () => {
    if (!userToDeactivate) return;
    setDeactivateError('');
    try {
      if (userToDeactivate.active) {
        await deactivateUser.mutateAsync(userToDeactivate.id);
      } else {
        await reactivateUser.mutateAsync(userToDeactivate.id);
      }
      setUserToDeactivate(null);
    } catch (e) {
      setDeactivateError(
        e instanceof Error
          ? e.message
          : userToDeactivate.active
          ? 'Erro ao desativar usuário'
          : 'Erro ao reativar usuário'
      );
    }
  };

  return {
    profile,
    municipalityId,
    search,
    currentPage,
    isCreateUserOpen,
    createUserModalKey,
    isCreditsOpen,
    isImportOpen,
    userToDeactivate,
    deactivateError,
    userToEditId,
    editUserModalKey,
    municipalities,
    users,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    createUser,
    isCreating,
    updateUser,
    isUpdating,
    isDeactivating,
    isReactivating,
    municipalityById,
    userToEdit,
    activeItem,
    pageConfig,
    setCurrentPage,
    setIsCreateUserOpen,
    setIsCreditsOpen,
    setIsImportOpen,
    setUserToDeactivate,
    setDeactivateError,
    setUserToEditId,
    setMunicipalityId,
    setSearch,
    handleChangeProfile,
    handleOpenCreateUser,
    handleOpenEditUser,
    handleOpenDeactivateUser,
    handleImportUsers,
    handleConfirmToggleStatus,
  };
}