import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAtividadeUseCase,
  createPlanoUseCase,
  createSlideUseCase,
  deleteAtividadeUseCase,
  deletePlanoUseCase,
  deleteSlideUseCase,
  getMaterialsByUnitUseCase,
  setAtividadeStatusUseCase,
  setPlanoStatusUseCase,
  setSlideStatusUseCase,
  updateAtividadeUseCase,
  updatePlanoUseCase,
  updateSlideUseCase,
} from "../../../../../application/usecases/materials";
import { getUserUsageUseCase, materialsPort, subjectPort, unitPort, usagePort } from "../../../../../di/container";
import type { ActivityContent, LessonPlanContent, MaterialStatus, Slide } from "../../../../../domain/entities/materials";
import type { MaterialsBundle } from "../../../../../domain/entities/materials";
import {
  clearPendingMaterialJob,
  readPendingMaterialJobs,
  waitForMaterialJobResult,
} from "../../../../../infrastructure/http/materialJobsClient";
import { useAuth } from "../../../../hooks/useAuth";

type PendingMaterialJobs = Partial<Record<"lesson_plan" | "activity" | "slides", string>>;

async function getSubjectAndUnit(subjectId: string, unitId: string) {
  const [subject, unit] = await Promise.all([subjectPort.getById(subjectId), unitPort.getById(unitId)]);

  if (!subject) {
    throw new Error("Disciplina não encontrada.");
  }

  if (!unit) {
    throw new Error("Unidade não encontrada.");
  }

  if (unit.disciplina_id !== subjectId) {
    throw new Error("Unidade não pertence à disciplina selecionada.");
  }

  return { subject, unit };
}

export function useMateriais(subjectId: string, unitId: string) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();
  const [pendingJobs, setPendingJobs] = useState<PendingMaterialJobs>(() =>
    readPendingMaterialJobs(unitId) as PendingMaterialJobs,
  );
  const [resumeError, setResumeError] = useState<string | null>(null);

  const hasPendingJobs = Object.values(pendingJobs).some((jobId) => !!jobId);

  useEffect(() => {
    setPendingJobs(readPendingMaterialJobs(unitId) as PendingMaterialJobs);
    setResumeError(null);
  }, [unitId]);

  useEffect(() => {
    if (!unitId || isAuthLoading || !user?.id) {
      return;
    }

    const jobs = readPendingMaterialJobs(unitId) as PendingMaterialJobs;
    setPendingJobs(jobs);

    let cancelled = false;

    const materialLabels: Record<string, string> = {
      lesson_plan: "plano de aula",
      activity: "atividade avaliativa",
      slides: "slides",
    };

    const clearPendingJob = (materialType: string) => {
      setPendingJobs((current) => {
        const next = { ...current } as PendingMaterialJobs;
        delete next[materialType as keyof PendingMaterialJobs];
        return next;
      });
    };

    Object.entries(jobs).forEach(([materialType, jobId]) => {
      if (!jobId) {
        return;
      }

      void (async () => {
        try {
          await waitForMaterialJobResult(jobId);

          if (cancelled) {
            return;
          }

          clearPendingMaterialJob(unitId, materialType);
          clearPendingJob(materialType);
          await queryClient.invalidateQueries({ queryKey: ["materials", unitId] });
        } catch (error) {
          if (cancelled) {
            return;
          }

          clearPendingMaterialJob(unitId, materialType);
          clearPendingJob(materialType);
          const label = materialLabels[materialType] ?? materialType;
          const message = error instanceof Error ? error.message : "Falha ao retomar geração de material.";
          setResumeError(`A geração de ${label} foi interrompida: ${message}`);
          await queryClient.invalidateQueries({ queryKey: ["materials", unitId] });
        }
      })();
    });

    return () => {
      cancelled = true;
    };
  }, [queryClient, unitId, isAuthLoading, user?.id]);

  const logUsageSafely = async (materialType: "plano" | "atividade" | "slide") => {
    const userId = user?.id;
    if (!userId) {
      return;
    }

    try {
      await usagePort.logGeneration(userId, materialType);
    } catch (error) {
      console.error("Falha ao registrar consumo de material:", error);
    } finally {
      try {
        await queryClient.invalidateQueries({ queryKey: ["user-usage", userId] });
      } catch (error) {
        console.error("Falha ao atualizar consumo do usuário:", error);
      }
    }
  };

  const assertCanGenerate = async (
    materialType: "plano" | "atividade" | "slide",
    materialTypeLabel: string,
  ) => {
    if (!user?.id) {
      throw new Error("Usuário não autenticado para gerar materiais.");
    }

    const usage = await getUserUsageUseCase.getUserUsage(user.id);
    const remaining = usage.limit - usage.used;

    if (remaining <= 0) {
      throw new Error(
        `Seu limite mensal de gerações foi atingido. Remova bloqueios com o IPAAGS para gerar ${materialTypeLabel}.`,
      );
    }

    const typeLimit = usage.typeLimits?.[materialType];
    const usedType = usage.details[materialType] ?? 0;
    if (typeof typeLimit === "number" && usedType >= typeLimit) {
      throw new Error(
        `Seu limite mensal para ${materialTypeLabel} foi atingido (${usedType}/${typeLimit}).`,
      );
    }
  };

  const contextQuery = useQuery({
    queryKey: ["materials-context", subjectId, unitId],
    queryFn: () => getSubjectAndUnit(subjectId, unitId),
    enabled: Boolean(subjectId && unitId),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const materialsQuery = useQuery({
    queryKey: ["materials", unitId],
    queryFn: () => getMaterialsByUnitUseCase(materialsPort, unitId),
    enabled: Boolean(unitId),
    staleTime: 1000 * 60,
    refetchOnWindowFocus: "always",
  });

  const refetchMaterials = async () => {
    await queryClient.invalidateQueries({ queryKey: ["materials", unitId] });
  };

  const createPlanoMutation = useMutation({
    mutationFn: async () => {
      if (!contextQuery.data) {
        throw new Error("Contexto da unidade indisponível para gerar plano de aula.");
      }

      await assertCanGenerate("plano", "plano de aula");

      const result = await createPlanoUseCase(
        materialsPort,
        contextQuery.data.unit.id,
        contextQuery.data.unit.tema,
        contextQuery.data.subject.serie,
      );
      await logUsageSafely("plano");
      return result;
    },
    onSuccess: refetchMaterials,
  });

  const updatePlanoMutation = useMutation({
    mutationFn: async (content: LessonPlanContent) => {
      const current = materialsQuery.data?.plano;
      if (!current) {
        throw new Error("Nenhum plano de aula encontrado para salvar.");
      }
      return updatePlanoUseCase(materialsPort, { ...current, conteudo: content });
    },
    onSuccess: refetchMaterials,
  });

  const deletePlanoMutation = useMutation({
    mutationFn: async () => {
      const current = materialsQuery.data?.plano;
      if (!current) {
        throw new Error("Nenhum plano de aula encontrado para excluir.");
      }
      await deletePlanoUseCase(materialsPort, current.id);
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["materials", unitId] });
      const previousBundle = queryClient.getQueryData<MaterialsBundle>(["materials", unitId]);
      queryClient.setQueryData<MaterialsBundle>(["materials", unitId], (old) => {
        if (!old) return old;
        return {
          ...old,
          plano: null,
        };
      });
      return { previousBundle };
    },
    onError: (_error, _vars, context) => {
      if (context?.previousBundle) {
        queryClient.setQueryData(["materials", unitId], context.previousBundle);
      }
    },
    onSuccess: refetchMaterials,
  });

  const setPlanoStatusMutation = useMutation({
    mutationFn: async (status: MaterialStatus) => {
      const current = materialsQuery.data?.plano;
      if (!current) {
        throw new Error("Nenhum plano de aula encontrado para atualizar status.");
      }
      await setPlanoStatusUseCase(materialsPort, current.id, status);
    },
    onSuccess: refetchMaterials,
  });

  const createAtividadeMutation = useMutation({
    mutationFn: async () => {
      if (!contextQuery.data) {
        throw new Error("Contexto da unidade indisponível para gerar atividade.");
      }

      await assertCanGenerate("atividade", "atividade avaliativa");

      const result = await createAtividadeUseCase(materialsPort, contextQuery.data.unit.id, contextQuery.data.unit.tema);
      await logUsageSafely("atividade");
      return result;
    },
    onSuccess: refetchMaterials,
  });

  const updateAtividadeMutation = useMutation({
    mutationFn: async (content: ActivityContent) => {
      const current = materialsQuery.data?.atividade;
      if (!current) {
        throw new Error("Nenhuma atividade encontrada para salvar.");
      }
      return updateAtividadeUseCase(materialsPort, { ...current, conteudo: content });
    },
    onSuccess: refetchMaterials,
  });

  const deleteAtividadeMutation = useMutation({
    mutationFn: async () => {
      const current = materialsQuery.data?.atividade;
      if (!current) {
        throw new Error("Nenhuma atividade encontrada para excluir.");
      }
      await deleteAtividadeUseCase(materialsPort, current.id);
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["materials", unitId] });
      const previousBundle = queryClient.getQueryData<MaterialsBundle>(["materials", unitId]);
      queryClient.setQueryData<MaterialsBundle>(["materials", unitId], (old) => {
        if (!old) return old;
        return {
          ...old,
          atividade: null,
        };
      });
      return { previousBundle };
    },
    onError: (_error, _vars, context) => {
      if (context?.previousBundle) {
        queryClient.setQueryData(["materials", unitId], context.previousBundle);
      }
    },
    onSuccess: refetchMaterials,
  });

  const setAtividadeStatusMutation = useMutation({
    mutationFn: async (status: MaterialStatus) => {
      const current = materialsQuery.data?.atividade;
      if (!current) {
        throw new Error("Nenhuma atividade encontrada para atualizar status.");
      }
      await setAtividadeStatusUseCase(materialsPort, current.id, status);
    },
    onSuccess: refetchMaterials,
  });

  const createSlideMutation = useMutation({
    mutationFn: async () => {
      if (!contextQuery.data) {
        throw new Error("Contexto da unidade indisponível para gerar slides.");
      }

      await assertCanGenerate("slide", "slides");

      const result = await createSlideUseCase(materialsPort, contextQuery.data.unit.id, contextQuery.data.unit.tema);
      await logUsageSafely("slide");
      return result;
    },
    onSuccess: refetchMaterials,
  });

  const isAnyJobProcessing =
    hasPendingJobs ||
    createPlanoMutation.isPending ||
    createAtividadeMutation.isPending ||
    createSlideMutation.isPending;

  const updateSlideMutation = useMutation({
    mutationFn: async (slide: Slide) => {
      const current = materialsQuery.data?.slides;
      if (!current) {
        throw new Error("Nenhum slide encontrado para salvar.");
      }
      return updateSlideUseCase(materialsPort, { ...current, ...slide });
    },
    onSuccess: refetchMaterials,
  });

  const deleteSlideMutation = useMutation({
    mutationFn: async () => {
      const current = materialsQuery.data?.slides;
      if (!current) {
        throw new Error("Nenhum slide encontrado para excluir.");
      }
      await deleteSlideUseCase(materialsPort, current.id);
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["materials", unitId] });
      const previousBundle = queryClient.getQueryData<MaterialsBundle>(["materials", unitId]);
      queryClient.setQueryData<MaterialsBundle>(["materials", unitId], (old) => {
        if (!old) return old;
        return {
          ...old,
          slides: null,
        };
      });
      return { previousBundle };
    },
    onError: (_error, _vars, context) => {
      if (context?.previousBundle) {
        queryClient.setQueryData(["materials", unitId], context.previousBundle);
      }
    },
    onSuccess: refetchMaterials,
  });

  const setSlideStatusMutation = useMutation({
    mutationFn: async (status: MaterialStatus) => {
      const current = materialsQuery.data?.slides;
      if (!current) {
        throw new Error("Nenhum slide encontrado para atualizar status.");
      }
      await setSlideStatusUseCase(materialsPort, current.id, status);
    },
    onSuccess: refetchMaterials,
  });

  const combinedError =
    resumeError ??
    contextQuery.error ??
    materialsQuery.error ??
    createPlanoMutation.error ??
    updatePlanoMutation.error ??
    deletePlanoMutation.error ??
    setPlanoStatusMutation.error ??
    createAtividadeMutation.error ??
    updateAtividadeMutation.error ??
    deleteAtividadeMutation.error ??
    setAtividadeStatusMutation.error ??
    createSlideMutation.error ??
    updateSlideMutation.error ??
    deleteSlideMutation.error ??
    setSlideStatusMutation.error;

  return {
    subject: contextQuery.data?.subject,
    unit: contextQuery.data?.unit,
    plano: materialsQuery.data?.plano,
    atividade: materialsQuery.data?.atividade,
    slides: materialsQuery.data?.slides,
    isLoading: contextQuery.isLoading || materialsQuery.isLoading,
    isRefetching: contextQuery.isRefetching || materialsQuery.isRefetching,
    isAnyJobProcessing,
    error: combinedError,
    pendingJobs,
    refetch: refetchMaterials,

    createPlano: createPlanoMutation.mutateAsync,
    savePlano: updatePlanoMutation.mutateAsync,
    deletePlano: deletePlanoMutation.mutateAsync,
    setPlanoStatus: setPlanoStatusMutation.mutateAsync,
    isCreatingPlano: createPlanoMutation.isPending || Boolean(pendingJobs.lesson_plan),
    isSavingPlano: updatePlanoMutation.isPending,
    isDeletingPlano: deletePlanoMutation.isPending,
    isUpdatingPlanoStatus: setPlanoStatusMutation.isPending,
    createAtividade: createAtividadeMutation.mutateAsync,
    saveAtividade: updateAtividadeMutation.mutateAsync,
    deleteAtividade: deleteAtividadeMutation.mutateAsync,
    setAtividadeStatus: setAtividadeStatusMutation.mutateAsync,
    isCreatingAtividade: createAtividadeMutation.isPending || Boolean(pendingJobs.activity),
    isSavingAtividade: updateAtividadeMutation.isPending,
    isDeletingAtividade: deleteAtividadeMutation.isPending,
    isUpdatingAtividadeStatus: setAtividadeStatusMutation.isPending,
    createSlides: createSlideMutation.mutateAsync,
    saveSlides: updateSlideMutation.mutateAsync,
    deleteSlides: deleteSlideMutation.mutateAsync,
    setSlidesStatus: setSlideStatusMutation.mutateAsync,
    isCreatingSlides: createSlideMutation.isPending || Boolean(pendingJobs.slides),
    isSavingSlides: updateSlideMutation.isPending,
    isDeletingSlides: deleteSlideMutation.isPending,
    isUpdatingSlidesStatus: setSlideStatusMutation.isPending,
  };
}