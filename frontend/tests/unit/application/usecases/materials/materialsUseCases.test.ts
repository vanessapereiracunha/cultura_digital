import { describe, it, expect, vi, beforeEach } from "vitest";
import type { MaterialsPort, MaterialsBundle, MaterialStatus } from "@/application/ports/materialsPort";
import {
  getMaterialsByUnitUseCase,
  createPlanoUseCase,
  updatePlanoUseCase,
  deletePlanoUseCase,
  setPlanoStatusUseCase,
  createAtividadeUseCase,
  updateAtividadeUseCase,
  deleteAtividadeUseCase,
  setAtividadeStatusUseCase,
  createSlideUseCase,
  updateSlideUseCase,
  deleteSlideUseCase,
  setSlideStatusUseCase,
} from "@/application/usecases/materials/materialsUseCases";

describe("materialsUseCases", () => {
  let materialsPort: MaterialsPort;

  beforeEach(() => {
    materialsPort = {
      getMaterialsByUnit: vi.fn(),
      getPlanoByUnit: vi.fn(),
      createPlano: vi.fn(),
      updatePlano: vi.fn(),
      deletePlano: vi.fn(),
      setPlanoStatus: vi.fn(),
      getAtividadeByUnit: vi.fn(),
      createAtividade: vi.fn(),
      updateAtividade: vi.fn(),
      deleteAtividade: vi.fn(),
      setAtividadeStatus: vi.fn(),
      getSlideByUnit: vi.fn(),
      createSlide: vi.fn(),
      updateSlide: vi.fn(),
      deleteSlide: vi.fn(),
      setSlideStatus: vi.fn(),
    };
  });

  it("deve delegar getMaterialsByUnit", async () => {
    const bundle: MaterialsBundle = { plano: null, atividade: null, slides: null };
    vi.mocked(materialsPort.getMaterialsByUnit).mockResolvedValue(bundle);

    const result = await getMaterialsByUnitUseCase(materialsPort, "u1");

    expect(result).toEqual(bundle);
    expect(materialsPort.getMaterialsByUnit).toHaveBeenCalledWith("u1");
  });

  it("deve delegar operações de plano", async () => {
    const plano = { id: "p1" } as any;
    vi.mocked(materialsPort.createPlano).mockResolvedValue(plano);
    vi.mocked(materialsPort.updatePlano).mockResolvedValue(plano);

    const created = await createPlanoUseCase(materialsPort, "u1", "Unidade", "8 ano");
    await updatePlanoUseCase(materialsPort, plano);
    await deletePlanoUseCase(materialsPort, "p1");
    await setPlanoStatusUseCase(materialsPort, "p1", "concluida" as MaterialStatus);

    expect(created).toEqual(plano);
    expect(materialsPort.createPlano).toHaveBeenCalledWith("u1", "Unidade", "8 ano");
    expect(materialsPort.updatePlano).toHaveBeenCalledWith(plano);
    expect(materialsPort.deletePlano).toHaveBeenCalledWith("p1");
    expect(materialsPort.setPlanoStatus).toHaveBeenCalledWith("p1", "concluida");
  });

  it("deve delegar operações de atividade", async () => {
    const atividade = { id: "a1" } as any;
    vi.mocked(materialsPort.createAtividade).mockResolvedValue(atividade);
    vi.mocked(materialsPort.updateAtividade).mockResolvedValue(atividade);

    const created = await createAtividadeUseCase(materialsPort, "u1", "Unidade");
    await updateAtividadeUseCase(materialsPort, atividade);
    await deleteAtividadeUseCase(materialsPort, "a1");
    await setAtividadeStatusUseCase(materialsPort, "a1", "andamento" as MaterialStatus);

    expect(created).toEqual(atividade);
    expect(materialsPort.createAtividade).toHaveBeenCalledWith("u1", "Unidade");
    expect(materialsPort.updateAtividade).toHaveBeenCalledWith(atividade);
    expect(materialsPort.deleteAtividade).toHaveBeenCalledWith("a1");
    expect(materialsPort.setAtividadeStatus).toHaveBeenCalledWith("a1", "andamento");
  });

  it("deve delegar operações de slide", async () => {
    const slide = { id: "s1" } as any;
    vi.mocked(materialsPort.createSlide).mockResolvedValue(slide);
    vi.mocked(materialsPort.updateSlide).mockResolvedValue(slide);

    const created = await createSlideUseCase(materialsPort, "u1", "Unidade");
    await updateSlideUseCase(materialsPort, slide);
    await deleteSlideUseCase(materialsPort, "s1");
    await setSlideStatusUseCase(materialsPort, "s1", "pendente" as MaterialStatus);

    expect(created).toEqual(slide);
    expect(materialsPort.createSlide).toHaveBeenCalledWith("u1", "Unidade");
    expect(materialsPort.updateSlide).toHaveBeenCalledWith(slide);
    expect(materialsPort.deleteSlide).toHaveBeenCalledWith("s1");
    expect(materialsPort.setSlideStatus).toHaveBeenCalledWith("s1", "pendente");
  });
});
