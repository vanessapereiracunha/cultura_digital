import { describe, it, expect, vi, beforeEach } from "vitest";
import { BackendUsageRepository } from "@/infrastructure/repositories/backendUsageRepository";
import { backendRequest } from "@/infrastructure/http/backendApiClient";
import type { UsageData, GlobalLimitConfig } from "@/application/ports/usagePort";

vi.mock("@/infrastructure/http/backendApiClient", () => ({
  backendRequest: vi.fn(),
}));

describe("BackendUsageRepository", () => {
  let repository: BackendUsageRepository;

  beforeEach(() => {
    repository = new BackendUsageRepository();
    vi.resetAllMocks();
  });

  describe("getUserUsage", () => {
    it("should fetch user usage", async () => {
      const mockResult: UsageData = { used: 10, limit: 100, percentage: 10, details: { unidade: 0, plano: 0, atividade: 0, slide: 0 } };
      vi.mocked(backendRequest).mockResolvedValue(mockResult);

      const result = await repository.getUserUsage("user-1");

      expect(backendRequest).toHaveBeenCalledWith("/usage/user/user-1");
      expect(result).toBe(mockResult);
    });
  });

  describe("getGlobalLimit", () => {
    it("should fetch the global limit through getGlobalLimitConfig", async () => {
      const mockConfig: GlobalLimitConfig = { globalQuantity: 50 };
      const spy = vi.spyOn(repository, "getGlobalLimitConfig").mockResolvedValue(mockConfig);

      const result = await repository.getGlobalLimit();

      expect(spy).toHaveBeenCalled();
      expect(result).toBe(50);
    });
  });

  describe("getGlobalLimitConfig", () => {
    it("should fetch global config", async () => {
      const mockConfig: GlobalLimitConfig = { globalQuantity: 50 };
      vi.mocked(backendRequest).mockResolvedValue(mockConfig);

      const result = await repository.getGlobalLimitConfig();

      expect(backendRequest).toHaveBeenCalledWith("/usage/global-limit");
      expect(result).toBe(mockConfig);
    });
  });

  describe("setGlobalLimit", () => {
    it("should update the global limit and limits by type", async () => {
      const costsParams = { unidade: 1, plano: 2, atividade: 3, slide: 4 };
      vi.mocked(backendRequest).mockResolvedValue(undefined);

      await repository.setGlobalLimit(100, costsParams);

      expect(backendRequest).toHaveBeenCalledWith("/usage/global-limit", {
        method: "POST",
        body: JSON.stringify({ globalQuantity: 100, typeQuantities: costsParams }),
      });
    });
  });

  describe("getUserLimit", () => {
    it("should return the user limit using getUserUsage", async () => {
      const spy = vi.spyOn(repository, "getUserUsage").mockResolvedValue({ limit: 42 } as UsageData);

      const result = await repository.getUserLimit("user-2");

      expect(spy).toHaveBeenCalledWith("user-2");
      expect(result).toBe(42);
    });
  });

  describe("setUserLimit", () => {
    it("should post a new user limit", async () => {
      vi.mocked(backendRequest).mockResolvedValue(undefined);

      await repository.setUserLimit("user-3", 999);

      expect(backendRequest).toHaveBeenCalledWith("/usage/user/user-3/limit", {
        method: "POST",
        body: JSON.stringify({ limit: 999 }),
      });
    });
  });

  describe("getUserMaterialLimits", () => {
    it("should fetch user material limits", async () => {
      const mockLimits = { unidade: 1, plano: 1, atividade: 1, slide: 1 };
      vi.mocked(backendRequest).mockResolvedValue(mockLimits);

      const result = await repository.getUserMaterialLimits("u1");

      expect(backendRequest).toHaveBeenCalledWith("/usage/user/u1/material-limits");
      expect(result).toEqual(mockLimits);
    });
  });

  describe("setUserMaterialLimits", () => {
    it("should set user material limits", async () => {
      const mockLimits = { unidade: 1, plano: 1, atividade: 1, slide: 1 };
      vi.mocked(backendRequest).mockResolvedValue(undefined);

      await repository.setUserMaterialLimits("u1", mockLimits);

      expect(backendRequest).toHaveBeenCalledWith("/usage/user/u1/material-limits", {
        method: "POST",
        body: JSON.stringify({ limits: mockLimits }),
      });
    });
  });

  describe("getMaterialCosts", () => {
    it("should fetch material costs", async () => {
      const mockCosts = { unit: 1, lessonPlan: 1, activity: 1, slides: 1 };
      vi.mocked(backendRequest).mockResolvedValue(mockCosts);

      const result = await repository.getMaterialCosts();

      expect(backendRequest).toHaveBeenCalledWith("/usage/material-costs");
      expect(result).toEqual(mockCosts);
    });
  });

  describe("setMaterialCost", () => {
    it("should throw an error", async () => {
      await expect(repository.setMaterialCost("unidade", 10)).rejects.toThrow("setMaterialCost is not supported");
    });
  });

  describe("logGeneration", () => {
    it("should post log generation", async () => {
      vi.mocked(backendRequest).mockResolvedValue(undefined);

      await repository.logGeneration("user1", "slide");

      expect(backendRequest).toHaveBeenCalledWith("/usage/user/user1/log?materialType=slide", {
        method: "POST",
      });
    });
  });
});
