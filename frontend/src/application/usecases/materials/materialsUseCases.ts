import type {
  AtividadeAvaliativa,
  MaterialStatus,
  MaterialsBundle,
  PlanoDeAula,
  Slide,
} from "../../ports/materialsPort";
import type { MaterialsPort } from "../../ports/materialsPort";

export async function getMaterialsByUnitUseCase(materialsPort: MaterialsPort, unitId: string): Promise<MaterialsBundle> {
  return materialsPort.getMaterialsByUnit(unitId);
}

export async function createPlanoUseCase(
  materialsPort: MaterialsPort,
  unitId: string,
  unitName: string,
  serieAno: string,
): Promise<PlanoDeAula> {
  return materialsPort.createPlano(unitId, unitName, serieAno);
}

export async function updatePlanoUseCase(materialsPort: MaterialsPort, plano: PlanoDeAula): Promise<PlanoDeAula> {
  return materialsPort.updatePlano(plano);
}

export async function deletePlanoUseCase(materialsPort: MaterialsPort, planoId: string): Promise<void> {
  return materialsPort.deletePlano(planoId);
}

export async function setPlanoStatusUseCase(
  materialsPort: MaterialsPort,
  planoId: string,
  status: MaterialStatus,
): Promise<void> {
  return materialsPort.setPlanoStatus(planoId, status);
}

export async function createAtividadeUseCase(
  materialsPort: MaterialsPort,
  unitId: string,
  unitName: string,
): Promise<AtividadeAvaliativa> {
  return materialsPort.createAtividade(unitId, unitName);
}

export async function updateAtividadeUseCase(
  materialsPort: MaterialsPort,
  atividade: AtividadeAvaliativa,
): Promise<AtividadeAvaliativa> {
  return materialsPort.updateAtividade(atividade);
}

export async function deleteAtividadeUseCase(materialsPort: MaterialsPort, atividadeId: string): Promise<void> {
  return materialsPort.deleteAtividade(atividadeId);
}

export async function setAtividadeStatusUseCase(
  materialsPort: MaterialsPort,
  atividadeId: string,
  status: MaterialStatus,
): Promise<void> {
  return materialsPort.setAtividadeStatus(atividadeId, status);
}

export async function createSlideUseCase(materialsPort: MaterialsPort, unitId: string, unitName: string): Promise<Slide> {
  return materialsPort.createSlide(unitId, unitName);
}

export async function updateSlideUseCase(materialsPort: MaterialsPort, slide: Slide): Promise<Slide> {
  return materialsPort.updateSlide(slide);
}

export async function deleteSlideUseCase(materialsPort: MaterialsPort, slideId: string): Promise<void> {
  return materialsPort.deleteSlide(slideId);
}

export async function setSlideStatusUseCase(
  materialsPort: MaterialsPort,
  slideId: string,
  status: MaterialStatus,
): Promise<void> {
  return materialsPort.setSlideStatus(slideId, status);
}