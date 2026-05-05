import { describe, it, expect, vi, beforeEach } from "vitest";
import { BackendSubjectRepository } from "@/infrastructure/repositories/backendSubjectRepository";
import { backendRequest } from "@/infrastructure/http/backendApiClient";

vi.mock("@/infrastructure/http/backendApiClient", () => ({
  backendRequest: vi.fn(),
}));

describe("BackendSubjectRepository", () => {
  let repository: BackendSubjectRepository;

  beforeEach(() => {
    repository = new BackendSubjectRepository();
    vi.resetAllMocks();
  });

  describe("list", () => {
    it("should query subjects with default pagination constraints", async () => {
      const mockResult = { items: [], total: 0, page: 1, pageSize: 12, hasNextPage: false };
      vi.mocked(backendRequest).mockResolvedValue(mockResult);

      const result = await repository.list("prof-1");

      expect(backendRequest).toHaveBeenCalledWith("/subjects?professorId=prof-1&page=1&pageSize=12");
      expect(result).toBe(mockResult);
    });

    it("should pass custom pagination params properly", async () => {
      const mockResult = { items: [], total: 0, page: 2, pageSize: 20, hasNextPage: false };
      vi.mocked(backendRequest).mockResolvedValue(mockResult);

      await repository.list("prof-1", { page: 2, pageSize: 20 });

      expect(backendRequest).toHaveBeenCalledWith("/subjects?professorId=prof-1&page=2&pageSize=20");
    });
  });

  describe("getById", () => {
    it("should fetch subject by id", async () => {
      const mockSubject = { id: "sub-1", nome: "Math" };
      vi.mocked(backendRequest).mockResolvedValue(mockSubject);

      const result = await repository.getById("sub-1");

      expect(backendRequest).toHaveBeenCalledWith("/subjects/sub-1");
      expect(result).toEqual(mockSubject);
    });

    it("should return null if subject is not found", async () => {
      vi.mocked(backendRequest).mockRejectedValue(new Error("Disciplina não encontrada"));

      const result = await repository.getById("sub-1");
      expect(result).toBeNull();
    });

    it("should rethrow if error is not an Error instance", async () => {
      vi.mocked(backendRequest).mockRejectedValue("string de erro não encontrada na base");
      
      await expect(repository.getById("sub-2")).rejects.toBe("string de erro não encontrada na base");
    });

    it("should rethrow unknown errors", async () => {
      vi.mocked(backendRequest).mockRejectedValue(new Error("Other error"));

      await expect(repository.getById("sub-1")).rejects.toThrow("Other error");
    });
  });

  describe("create", () => {
    it("should create subject for a professor", async () => {
      const mockSubject = { id: "sub-1", nome: "Math" };
      vi.mocked(backendRequest).mockResolvedValue(mockSubject);

      const result = await repository.create("prof-1", { nome: "Math", area_ensino: "Ciências", serie: "9º Ano" });

      expect(backendRequest).toHaveBeenCalledWith("/subjects", {
        method: "POST",
        body: JSON.stringify({ professorId: "prof-1", nome: "Math", area_ensino: "Ciências", serie: "9º Ano" }),
      });
      expect(result).toEqual(mockSubject);
    });
  });

  describe("update", () => {
    it("should update a subject", async () => {
      const mockSubject = { id: "sub-1", nome: "Physics" };
      vi.mocked(backendRequest).mockResolvedValue(mockSubject);

      const result = await repository.update("sub-1", { nome: "Physics" });

      expect(backendRequest).toHaveBeenCalledWith("/subjects/sub-1", {
        method: "PATCH",
        body: JSON.stringify({ nome: "Physics" }),
      });
      expect(result).toEqual(mockSubject);
    });
  });

  describe("delete", () => {
    it("should delete a subject", async () => {
      vi.mocked(backendRequest).mockResolvedValue(undefined);

      await repository.delete("sub-1");

      expect(backendRequest).toHaveBeenCalledWith("/subjects/sub-1", {
        method: "DELETE",
      });
    });
  });
});
