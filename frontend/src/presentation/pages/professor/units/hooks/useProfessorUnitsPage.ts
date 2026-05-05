import { useEffect, useRef, useState } from 'react';
import { useMaterialCosts } from './useMaterialCosts';
import { useUnits } from './useUnits';

interface UnitFormData {
  tema: string;
  descricao: string;
}

type UnitFormField = keyof UnitFormData;

type Params = {
  subjectId: string;
  currentPage: number;
};

export function useProfessorUnitsPage({ subjectId, currentPage }: Params) {
  const {
    units,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    unitStatusById,
    createUnit,
    createUnitsBatch,
    updateUnit,
    deleteUnit,
    suggestUnits,
    isCreating,
    isUpdating,
    isDeleting,
    isSuggesting,
    suggestions = [],
  } = useUnits(subjectId, { page: currentPage, pageSize: 12 });

  const createUnitsBatchSafe = createUnitsBatch ?? (async (items: Array<{
    disciplina_id: string;
    tema: string;
    descricao?: string;
    gerado_ia?: boolean;
  }>) => {
    await Promise.all(items.map((item) => createUnit(item)));
  });

  const effectiveSubjectId = subjectId || units[0]?.disciplina_id;

  const { costs } = useMaterialCosts();
  const feedbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSuggestionsModalOpen, setIsSuggestionsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedSuggestions, setSelectedSuggestions] = useState<Set<string>>(new Set());
  const [editingUnit, setEditingUnit] = useState<{ id: string; tema: string; descricao: string } | null>(null);
  const [deletingUnit, setDeletingUnit] = useState<{ id: string; tema: string } | null>(null);

  const [createFormData, setCreateFormData] = useState<UnitFormData>({ tema: '', descricao: '' });
  const [formError, setFormError] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [suggestionsError, setSuggestionsError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [costFeedback, setCostFeedback] = useState<number | null>(null);
  const [isSavingSuggestions, setIsSavingSuggestions] = useState(false);

  const isImportingSuggestions = isSavingSuggestions;
  const isManualCreationBlocked = isSuggesting || isSuggestionsModalOpen || isImportingSuggestions;

  useEffect(() => {
    return () => {
      if (feedbackTimeoutRef.current) {
        clearTimeout(feedbackTimeoutRef.current);
      }
    };
  }, []);

  const handleChangeCreateField = (field: UnitFormField, value: string) => {
    setCreateFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleChangeEditField = (field: UnitFormField, value: string) => {
    setEditingUnit((prev) => ({ ...(prev as { id: string; tema: string; descricao: string }), [field]: value }));
  };

  const handleOpenCreate = () => {
    setFormError('');
    setGlobalError('');
    setSuggestionsError('');
    setCreateFormData({ tema: '', descricao: '' });
    setIsCreateModalOpen(true);
  };

  const handleCreate = async () => {
    if (isManualCreationBlocked) {
      setFormError('Aguarde finalizar o fluxo de IA para criar unidades manualmente.');
      return;
    }

    if (!effectiveSubjectId) {
      setFormError('Disciplina não identificada para criar unidade.');
      return;
    }

    try {
      setFormError('');
      setGlobalError('');
      await createUnit({
        disciplina_id: effectiveSubjectId,
        tema: createFormData.tema,
        descricao: createFormData.descricao || undefined,
      });
      setIsCreateModalOpen(false);
      setCreateFormData({ tema: '', descricao: '' });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Erro ao criar unidade.');
    }
  };

  const handleOpenEdit = (unit: { id: string; tema: string; descricao?: string }) => {
    setFormError('');
    setGlobalError('');
    setEditingUnit({ id: unit.id, tema: unit.tema, descricao: unit.descricao || '' });
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (unit: { id: string; tema: string; descricao: string }) => {
    try {
      setFormError('');
      setGlobalError('');
      const trimmedDescricao = unit.descricao?.trim();
      await updateUnit({
        id: unit.id,
        data: {
          tema: unit.tema,
          descricao: trimmedDescricao || null,
        },
      });
      setIsEditModalOpen(false);
      setEditingUnit(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Erro ao atualizar unidade.');
    }
  };

  const handleOpenDelete = (unit: { id: string; tema: string }) => {
    setDeleteError('');
    setDeletingUnit(unit);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async (unit: { id: string; tema: string }) => {
    try {
      setDeleteError('');
      await deleteUnit(unit.id);
      setIsDeleteModalOpen(false);
      setDeletingUnit(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Erro ao excluir unidade.');
    }
  };

  const handleSuggest = async () => {
    if (isCreateModalOpen || isEditModalOpen || isCreating || isUpdating || isSavingSuggestions) {
      setGlobalError('Finalize o formulário manual aberto antes de solicitar sugestões de IA.');
      return;
    }

    try {
      setFormError('');
      setGlobalError('');
      setSuggestionsError('');
      setSelectedSuggestions(new Set());
      await suggestUnits();

      const cost = costs?.unidade ?? 1;
      setCostFeedback(-cost);

      if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
      feedbackTimeoutRef.current = setTimeout(() => setCostFeedback(null), 3000);

      setIsSuggestionsModalOpen(true);
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : 'Erro ao solicitar sugestões de IA.');
    }
  };

  const toggleSuggestion = (id: string) => {
    setSelectedSuggestions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSaveSuggestions = async () => {
    if (!effectiveSubjectId) {
      setSuggestionsError('Disciplina não identificada para salvar sugestões.');
      return;
    }

    const toSave = suggestions.filter((s) => selectedSuggestions.has(s.id));

    try {
      setSuggestionsError('');
      setIsSavingSuggestions(true);

      await createUnitsBatchSafe(
        toSave.map((suggestion) => ({
          disciplina_id: effectiveSubjectId,
          tema: suggestion.tema,
          descricao: suggestion.descricao,
          gerado_ia: true,
        }))
      );

      setIsSuggestionsModalOpen(false);
      setSelectedSuggestions(new Set());
    } catch (error) {
      setSuggestionsError(error instanceof Error ? error.message : 'Erro ao salvar sugestões.');
    } finally {
      setIsSavingSuggestions(false);
    }
  };

  return {
    units,
    total,
    page,
    pageSize,
    hasNextPage,
    isLoading,
    unitStatusById,
    isCreating,
    isUpdating,
    isDeleting,
    isSuggesting,
    suggestions,
    effectiveSubjectId,
    isCreateModalOpen,
    isEditModalOpen,
    isSuggestionsModalOpen,
    isDeleteModalOpen,
    selectedSuggestions,
    editingUnit,
    deletingUnit,
    createFormData,
    formError,
    globalError,
    suggestionsError,
    deleteError,
    costFeedback,
    isImportingSuggestions,
    isManualCreationBlocked,
    setIsCreateModalOpen,
    setIsEditModalOpen,
    setIsSuggestionsModalOpen,
    setIsDeleteModalOpen,
    setSelectedSuggestions,
    setSuggestionsError,
    handleOpenCreate,
    handleChangeCreateField,
    handleChangeEditField,
    handleCreate,
    handleOpenEdit,
    handleUpdate,
    handleOpenDelete,
    handleConfirmDelete,
    handleSuggest,
    toggleSuggestion,
    handleSaveSuggestions,
  };
}
