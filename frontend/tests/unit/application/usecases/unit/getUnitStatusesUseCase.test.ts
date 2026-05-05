import { describe, it, expect, vi } from "vitest";
import { getUnitStatusesUseCase } from "@/application/usecases/unit/getUnitStatusesUseCase";
import type { UnitPort } from "@/application/ports/unitPort";

describe("getUnitStatusesUseCase", () => {
  it("deve retornar objeto vazio quando não houver unitIds", async () => {
    const unitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
    };

    const result = await getUnitStatusesUseCase(unitPort, []);

    expect(result).toEqual({});
  });

  it("deve delegar para getUnitStatusesByIds quando suportado", async () => {
    const unitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
      getUnitStatusesByIds: vi.fn().mockResolvedValue({ u1: "andamento" }),
    };

    const result = await getUnitStatusesUseCase(unitPort, ["u1"]);

    expect(result).toEqual({ u1: "andamento" });
    expect(unitPort.getUnitStatusesByIds).toHaveBeenCalledWith(["u1"]);
  });

  it("deve retornar vazio quando adapter não implementar getUnitStatusesByIds", async () => {
    const unitPort: UnitPort = {
      listBySubject: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      suggestByAI: vi.fn(),
      getUnitStatusesByIds: undefined,
    };

    const result = await getUnitStatusesUseCase(unitPort, ["u1"]);

    expect(result).toEqual({});
  });
});
