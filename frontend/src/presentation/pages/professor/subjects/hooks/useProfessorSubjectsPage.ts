import { useState } from "react";
import { getAreaFromDisciplineName } from "../../../../../shared/disciplineCatalog";

type SubjectItem = {
  id: string;
  nome: string;
  area_ensino: string;
  serie: string;
  descricao?: string;
};

type CreateInput = {
  nome: string;
  area_ensino: string;
  serie: string;
  descricao?: string;
};

type UpdateInput = {
  id: string;
  data: {
    nome: string;
    area_ensino: string;
    serie: string;
    descricao?: string;
  };
};

type UseProfessorSubjectsPageParams = {
  authorizedDisciplines: string[];
  createSubject: (data: CreateInput) => Promise<unknown>;
  updateSubject: (data: UpdateInput) => Promise<unknown>;
  deleteSubject: (id: string) => Promise<unknown>;
  onNavigateToUnits: (subject: { id: string; nome: string }) => void;
};

type SubjectFormField = "nome" | "area_ensino" | "serie" | "descricao";

export function useProfessorSubjectsPage({
  authorizedDisciplines,
  createSubject,
  updateSubject,
  deleteSubject,
  onNavigateToUnits,
}: UseProfessorSubjectsPageParams) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    nome: "",
    area_ensino: "",
    serie: "",
    descricao: "",
  });
  const [createError, setCreateError] = useState("");

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<{
    id: string;
    nome: string;
    area_ensino: string;
    serie: string;
    descricao: string;
  } | null>(null);
  const [editError, setEditError] = useState("");

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingSubject, setDeletingSubject] = useState<{ id: string; nome: string } | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const handleOpenCreate = () => {
    if (authorizedDisciplines.length === 0) {
      setCreateError("Seu cadastro não possui disciplinas autorizadas no momento.");
      return;
    }

    setCreateFormData({ nome: "", area_ensino: "", serie: "", descricao: "" });
    setCreateError("");
    setIsCreateModalOpen(true);
  };

  const handleCreate = async () => {
    try {
      if (!createFormData.nome) {
        setCreateError("Selecione uma disciplina autorizada.");
        return;
      }

      if (!createFormData.area_ensino) {
        setCreateError("Selecione a área da disciplina.");
        return;
      }

      setCreateError("");
      await createSubject({
        nome: createFormData.nome,
        area_ensino: createFormData.area_ensino,
        serie: createFormData.serie,
        descricao: createFormData.descricao || undefined,
      });
      setIsCreateModalOpen(false);
      setCreateFormData({ nome: "", area_ensino: "", serie: "", descricao: "" });
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : "Erro ao criar disciplina.");
    }
  };

  const handleChangeCreateField = (field: SubjectFormField, value: string) => {
    setCreateFormData((prev) => {
      if (field === "nome") {
        return { ...prev, nome: value, area_ensino: getAreaFromDisciplineName(value) };
      }

      if (field === "area_ensino") {
        return prev;
      }

      return { ...prev, [field]: value };
    });
  };

  const handleOpenEdit = (subject: SubjectItem) => {
    setEditingSubject({
      id: subject.id,
      nome: subject.nome,
      area_ensino: subject.area_ensino,
      serie: subject.serie,
      descricao: subject.descricao || "",
    });
    setEditError("");
    setIsEditModalOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingSubject) return;

    try {
      if (!editingSubject.nome) {
        setEditError("Selecione uma disciplina autorizada.");
        return;
      }

      if (!editingSubject.area_ensino) {
        setEditError("Selecione a área da disciplina.");
        return;
      }

      setEditError("");
      await updateSubject({
        id: editingSubject.id,
        data: {
          nome: editingSubject.nome,
          area_ensino: editingSubject.area_ensino,
          serie: editingSubject.serie,
          descricao: editingSubject.descricao || undefined,
        },
      });
      setIsEditModalOpen(false);
      setEditingSubject(null);
    } catch (error) {
      setEditError(error instanceof Error ? error.message : "Erro ao atualizar disciplina.");
    }
  };

  const handleChangeEditField = (field: SubjectFormField, value: string) => {
    setEditingSubject((prev) => {
      if (!prev) return null;

      if (field === "nome") {
        return { ...prev, nome: value, area_ensino: getAreaFromDisciplineName(value) };
      }

      if (field === "area_ensino") {
        return prev;
      }

      return { ...prev, [field]: value };
    });
  };

  const handleOpenDelete = (id: string, nome: string) => {
    setDeleteError("");
    setDeletingSubject({ id, nome });
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingSubject) return;

    try {
      setDeleteError("");
      await deleteSubject(deletingSubject.id);
      setIsDeleteModalOpen(false);
      setDeletingSubject(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Erro ao excluir disciplina.");
    }
  };

  const handleOpenUnits = (subject: { id: string; nome: string }) => {
    onNavigateToUnits(subject);
  };

  return {
    isCreateModalOpen,
    createFormData,
    createError,
    isEditModalOpen,
    editingSubject,
    editError,
    isDeleteModalOpen,
    deletingSubject,
    deleteError,
    openMenuId,
    setOpenMenuId,
    setIsCreateModalOpen,
    setIsEditModalOpen,
    setIsDeleteModalOpen,
    handleOpenCreate,
    handleCreate,
    handleChangeCreateField,
    handleOpenEdit,
    handleUpdate,
    handleChangeEditField,
    handleOpenDelete,
    handleConfirmDelete,
    handleOpenUnits,
  };
}
