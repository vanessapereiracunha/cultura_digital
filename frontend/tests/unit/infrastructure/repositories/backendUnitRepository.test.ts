import { describe, it, expect, vi, beforeEach } from "vitest";
import { BackendUnitRepository } from "@/infrastructure/repositories/backendUnitRepository";
import { backendRequest } from "@/infrastructure/http/backendApiClient";
import type { CreateUnitDTO } from "@/application/ports/unitPort";

vi.mock("@/infrastructure/http/backendApiClient", () => ({
  backendRequest: vi.fn(),
}));

describe("BackendUnitRepository", () => {
  let repository: BackendUnitRepository;

  beforeEach(() => {
    repository = new BackendUnitRepository();
    vi.resetAllMocks();
  });

  describe("listBySubject", () => {
    it("should query units with default pagination constraints", async () => {
      const mockResult = { items: [], total: 0, page: 1, pageSize: 12, hasNextPage: false };
      vi.mocked(backendRequest).mockResolvedValue(mockResult);

      const result = await repository.listBySubject("sub-1");

      expect(backendRequest).toHaveBeenCalledWith("/units?subjectId=sub-1&page=1&pageSize=12");
      expect(result).toBe(mockResult);
    });
  });

  describe("getById", () => {
    it("should fetch a unit", async () => {
      const mockUnit = { id: "unit-1", tema: "Math" };
      vi.mocked(backendRequest).mockResolvedValue(mockUnit);

      const result = await repository.getById("unit-1");

      expect(backendRequest).toHaveBeenCalledWith("/units/unit-1");
      expect(result).toEqual(mockUnit);
    });

    it("should return null for unit not found", async () => {
      vi.mocked(backendRequest).mockRejectedValue(new Error("Unidade não encontrada"));

      const result = await repository.getById("unit-1");
      expect(result).toBeNull();
    });

    it("should throw for other errors", async () => {
      vi.mocked(backendRequest).mockRejectedValue(new Error("Server error"));

      await expect(repository.getById("unit-1")).rejects.toThrow("Server error");
    });
  });

  describe("create", () => {
    it("should post a new unit", async () => {
      const dto: CreateUnitDTO = { disciplina_id: "sub-1", tema: "Test" };
      vi.mocked(backendRequest).mockResolvedValue({ id: "unit-2", ...dto });

      await repository.create(dto);

      expect(backendRequest).toHaveBeenCalledWith("/units", {
        method: "POST",
        body: JSON.stringify(dto),
      });
    });
  });

  describe("update", () => {
    it("should patch a unit", async () => {
      vi.mocked(backendRequest).mockResolvedValue({ id: "unit-1" });

      await repository.update("unit-1", { tema: "New Topic" });

      expect(backendRequest).toHaveBeenCalledWith("/units/unit-1", {
        method: "PATCH",
        body: JSON.stringify({ tema: "New Topic" }),
      });
    });
  });

  describe("delete", () => {
    it("should delete a unit", async () => {
      vi.mocked(backendRequest).mockResolvedValue(undefined);

      await repository.delete("unit-1");

      expect(backendRequest).toHaveBeenCalledWith("/units/unit-1", {
        method: "DELETE",
      });
    });
  });

  describe("suggestByAI", () => {
    it("should fetch AI suggestions", async () => {
      vi.mocked(backendRequest).mockResolvedValue([]);

      await repository.suggestByAI("sub-1");

      expect(backendRequest).toHaveBeenCalledWith("/units/suggestions?subjectId=sub-1", {
        method: "POST",
      });
    });
  });

  describe("getUnitStatusesByIds", () => {
    it("should get statuses", async () => {
      vi.mocked(backendRequest).mockResolvedValue({ "unit-1": "pendente" });

      await repository.getUnitStatusesByIds(["unit-1"]);

      expect(backendRequest).toHaveBeenCalledWith("/units/statuses", {
        method: "POST",
        body: JSON.stringify(["unit-1"]),
      });
    });
  });
});
