import type {
  ActivityContent,
  AtividadeAvaliativa,
  LessonPlanContent,
  MaterialStatus,
  MaterialsBundle,
  PlanoDeAula,
  Slide,
} from "../../domain/entities/materials";

export interface MaterialsPort {
  getMaterialsByUnit(unitId: string): Promise<MaterialsBundle>;
  getPlanoByUnit(unitId: string): Promise<PlanoDeAula | null>;
  createPlano(unitId: string, unitName: string, serieAno: string): Promise<PlanoDeAula>;
  updatePlano(plano: PlanoDeAula): Promise<PlanoDeAula>;
  deletePlano(planoId: string): Promise<void>;
  setPlanoStatus(planoId: string, status: MaterialStatus): Promise<void>;
  getAtividadeByUnit(unitId: string): Promise<AtividadeAvaliativa | null>;
  createAtividade(unitId: string, unitName: string): Promise<AtividadeAvaliativa>;
  updateAtividade(atividade: AtividadeAvaliativa): Promise<AtividadeAvaliativa>;
  deleteAtividade(atividadeId: string): Promise<void>;
  setAtividadeStatus(atividadeId: string, status: MaterialStatus): Promise<void>;
  getSlideByUnit(unitId: string): Promise<Slide | null>;
  createSlide(unitId: string, unitName: string): Promise<Slide>;
  updateSlide(slide: Slide): Promise<Slide>;
  deleteSlide(slideId: string): Promise<void>;
  setSlideStatus(slideId: string, status: MaterialStatus): Promise<void>;
}

export type {
  ActivityContent,
  AtividadeAvaliativa,
  LessonPlanContent,
  MaterialStatus,
  MaterialsBundle,
  PlanoDeAula,
  Slide,
};