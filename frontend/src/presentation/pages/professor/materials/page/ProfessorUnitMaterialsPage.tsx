import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import LoadingState from "../../../../components/feedback/LoadingState";
import { Sidebar } from "../../../../components/layout/Sidebar";
import { useMateriais } from "../hooks/useMaterials";
import ProfessorUnitMaterialsTopSection from "./ProfessorUnitMaterialsTopSection";
import ProfessorUnitMaterialsCardsSection from "./ProfessorUnitMaterialsCardsSection";

export default function ProfessorUnitMaterialsPage() {
  const location = useLocation();
  const { subjectId, unitId } = useParams<{ subjectId: string; unitId: string }>();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const safeSubjectId = subjectId ?? "";
  const safeUnitId = unitId ?? "";

  const locationSubjectName = (location.state as { subjectName?: string } | undefined)?.subjectName;
  const cachedSubjectName = safeSubjectId ? sessionStorage.getItem(`subject-name-${safeSubjectId}`) : null;

  const {
    subject,
    unit,
    plano,
    atividade,
    slides,
    isLoading,
    isRefetching,
    error,
    isAnyJobProcessing,
    createPlano,
    savePlano,
    deletePlano,
    setPlanoStatus,
    isCreatingPlano,
    isSavingPlano,
    isDeletingPlano,
    isUpdatingPlanoStatus,
    createAtividade,
    saveAtividade,
    deleteAtividade,
    setAtividadeStatus,
    isCreatingAtividade,
    isSavingAtividade,
    isDeletingAtividade,
    isUpdatingAtividadeStatus,
    createSlides,
    saveSlides,
    deleteSlides,
    setSlidesStatus,
    isCreatingSlides,
    isSavingSlides,
    isDeletingSlides,
    isUpdatingSlidesStatus,
  } = useMateriais(safeSubjectId, safeUnitId);

  const subjectName = subject?.nome || locationSubjectName || cachedSubjectName || "Disciplina";
  const unitName = unit?.tema || "Unidade";
  const activeCount = [plano, atividade, slides].filter(Boolean).length;
  const isAnyStatusUpdating = isUpdatingPlanoStatus || isUpdatingAtividadeStatus || isUpdatingSlidesStatus;

  if (!safeSubjectId || !safeUnitId) {
    return <LoadingState message="Parâmetros inválidos para carregar os materiais da unidade." />;
  }

  if (isLoading) {
    return <LoadingState message="Carregando materiais da unidade..." />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <Sidebar activeItem="disciplinas" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            aria-label="Abrir menu"
          >
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <span className="text-sm font-semibold text-deep-blue">IPAAGS Digital</span>
        </header>

        <main className="flex-1 overflow-y-auto bg-background-light p-6 md:p-10" aria-busy={isRefetching}>
          <div className="mx-auto max-w-7xl">
            <ProfessorUnitMaterialsTopSection
              subjectId={safeSubjectId}
              subjectName={subjectName}
              unitName={unitName}
              subjectGrade={subject?.serie}
              activeCount={activeCount}
              error={error instanceof Error ? error.message : undefined}
            />

            <ProfessorUnitMaterialsCardsSection
              plano={plano ?? null}
              atividade={atividade ?? null}
              slides={slides ?? null}
              unitName={unitName}
              isAnyJobProcessing={isAnyJobProcessing}
              isAnyStatusUpdating={isAnyStatusUpdating}
              createPlano={createPlano}
              savePlano={savePlano}
              deletePlano={deletePlano}
              setPlanoStatus={setPlanoStatus}
              isCreatingPlano={isCreatingPlano}
              isSavingPlano={isSavingPlano}
              isDeletingPlano={isDeletingPlano}
              isUpdatingPlanoStatus={isUpdatingPlanoStatus}
              createAtividade={createAtividade}
              saveAtividade={saveAtividade}
              deleteAtividade={deleteAtividade}
              setAtividadeStatus={setAtividadeStatus}
              isCreatingAtividade={isCreatingAtividade}
              isSavingAtividade={isSavingAtividade}
              isDeletingAtividade={isDeletingAtividade}
              isUpdatingAtividadeStatus={isUpdatingAtividadeStatus}
              createSlides={createSlides}
              saveSlides={saveSlides}
              deleteSlides={deleteSlides}
              setSlidesStatus={setSlidesStatus}
              isCreatingSlides={isCreatingSlides}
              isSavingSlides={isSavingSlides}
              isDeletingSlides={isDeletingSlides}
              isUpdatingSlidesStatus={isUpdatingSlidesStatus}
            />
          </div>
        </main>
      </div>
    </div>
  );
}