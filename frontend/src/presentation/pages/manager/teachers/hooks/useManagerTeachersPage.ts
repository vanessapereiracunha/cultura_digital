import { useEffect, useMemo, useState } from "react";
import { Profile } from "../../../../../domain/enums/profile";
import { useAuth } from "../../../../hooks/useAuth";
import { useMunicipalities } from "../../../../hooks/useMunicipalities";
import { useUsersManagement } from "../../../../hooks/useUsersManagement";

export function useManagerTeachersPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [search]);

  const filters = useMemo(
    () => ({
      profile: Profile.PROFESSOR,
      municipalityId: user?.municipalityId,
      search: debouncedSearch.trim() ? debouncedSearch.trim() : undefined,
      active: statusFilter === "all" ? undefined : statusFilter === "active",
    }),
    [debouncedSearch, statusFilter, user?.municipalityId]
  );

  const { users, total, page, pageSize, hasNextPage, isLoading } = useUsersManagement(filters, {
    page: currentPage,
    pageSize: 10,
  });
  const { data: municipalities = [] } = useMunicipalities();

  const municipalityById = useMemo(() => {
    return new Map(municipalities.map((m) => [m.id, `${m.name} - ${m.state}`]));
  }, [municipalities]);

  const selectedTeacher = useMemo(() => {
    if (!selectedTeacherId) return null;
    return users.find((item) => item.id === selectedTeacherId) ?? null;
  }, [selectedTeacherId, users]);

  const selectedTeacherMunicipality = useMemo(() => {
    if (!selectedTeacher) return "Não informado";
    const municipality = municipalities.find((item) => item.id === selectedTeacher.municipalityId);
    if (!municipality) return "Não informado";
    return `${municipality.name} - ${municipality.state}`;
  }, [municipalities, selectedTeacher]);

  return {
    search,
    statusFilter,
    currentPage,
    sidebarOpen,
    selectedTeacher,
    selectedTeacherMunicipality,
    users,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    municipalityById,
    setSearch,
    setStatusFilter,
    setCurrentPage,
    setSidebarOpen,
    setSelectedTeacherId,
  };
}
