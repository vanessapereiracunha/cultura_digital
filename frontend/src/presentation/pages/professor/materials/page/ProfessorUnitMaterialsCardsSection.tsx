import type {
  ActivityContent,
  AtividadeAvaliativa,
  LessonPlanContent,
  MaterialStatus,
  PlanoDeAula,
  Slide,
} from '../../../../../domain/entities/materials';
import { AtividadeCard } from '../components/AtividadeCard';
import { PlanoAulaCard } from '../components/PlanoAulaCard';
import { SlidesCard } from '../components/SlidesCard';

interface ProfessorUnitMaterialsCardsSectionProps {
  plano: PlanoDeAula | null;
  atividade: AtividadeAvaliativa | null;
  slides: Slide | null;
  unitName: string;
  isAnyJobProcessing: boolean;
  isAnyStatusUpdating: boolean;
  createPlano: () => Promise<unknown>;
  savePlano: (content: LessonPlanContent) => Promise<unknown>;
  deletePlano: () => Promise<unknown>;
  setPlanoStatus: (status: MaterialStatus) => Promise<unknown>;
  isCreatingPlano: boolean;
  isSavingPlano: boolean;
  isDeletingPlano: boolean;
  isUpdatingPlanoStatus: boolean;
  createAtividade: () => Promise<unknown>;
  saveAtividade: (content: ActivityContent) => Promise<unknown>;
  deleteAtividade: () => Promise<unknown>;
  setAtividadeStatus: (status: MaterialStatus) => Promise<unknown>;
  isCreatingAtividade: boolean;
  isSavingAtividade: boolean;
  isDeletingAtividade: boolean;
  isUpdatingAtividadeStatus: boolean;
  createSlides: () => Promise<unknown>;
  saveSlides: (content: Slide) => Promise<unknown>;
  deleteSlides: () => Promise<unknown>;
  setSlidesStatus: (status: MaterialStatus) => Promise<unknown>;
  isCreatingSlides: boolean;
  isSavingSlides: boolean;
  isDeletingSlides: boolean;
  isUpdatingSlidesStatus: boolean;
}

export default function ProfessorUnitMaterialsCardsSection({
  plano,
  atividade,
  slides,
  unitName,
  isAnyJobProcessing,
  isAnyStatusUpdating,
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
}: ProfessorUnitMaterialsCardsSectionProps) {
  return (
    <section className="space-y-6">
      <PlanoAulaCard
        plano={plano}
        unitName={unitName}
        onCreate={createPlano}
        onSave={savePlano}
        onDelete={deletePlano}
        onStatusChange={setPlanoStatus}
        isCreating={isCreatingPlano}
        isSaving={isSavingPlano}
        isDeleting={isDeletingPlano}
        isUpdatingStatus={isUpdatingPlanoStatus}
        isStatusActionsLocked={isAnyStatusUpdating}
        isAnyJobProcessing={isAnyJobProcessing}
      />

      <AtividadeCard
        atividade={atividade}
        unitName={unitName}
        onCreate={createAtividade}
        onSave={saveAtividade}
        onDelete={deleteAtividade}
        onStatusChange={setAtividadeStatus}
        isCreating={isCreatingAtividade}
        isSaving={isSavingAtividade}
        isDeleting={isDeletingAtividade}
        isUpdatingStatus={isUpdatingAtividadeStatus}
        isStatusActionsLocked={isAnyStatusUpdating}
        isAnyJobProcessing={isAnyJobProcessing}
      />

      <SlidesCard
        slides={slides}
        unitName={unitName}
        onCreate={createSlides}
        onSave={saveSlides}
        onDelete={deleteSlides}
        onStatusChange={setSlidesStatus}
        isCreating={isCreatingSlides}
        isSaving={isSavingSlides}
        isDeleting={isDeletingSlides}
        isUpdatingStatus={isUpdatingSlidesStatus}
        isStatusActionsLocked={isAnyStatusUpdating}
        isAnyJobProcessing={isAnyJobProcessing}
      />
    </section>
  );
}
