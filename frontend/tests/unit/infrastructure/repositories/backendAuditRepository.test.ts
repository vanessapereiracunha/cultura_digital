import { describe, it, expect, vi, beforeEach } from "vitest";
import { BackendAuditRepository } from "@/infrastructure/repositories/backendAuditRepository";
import { backendRequest } from "@/infrastructure/http/backendApiClient";
import type { CreateAuditDTO } from "@/application/ports/auditPort";

vi.mock("@/infrastructure/http/backendApiClient", () => ({
  backendRequest: vi.fn(),
}));

describe("BackendAuditRepository", () => {
  let repository: BackendAuditRepository;

  beforeEach(() => {
    repository = new BackendAuditRepository();
    vi.resetAllMocks();
  });

  describe("createAudit", () => {
    it("should post audit data to the backend", async () => {
      const mockResult = undefined;
      vi.mocked(backendRequest).mockResolvedValue(mockResult);

      const dto: CreateAuditDTO = { userId: "user1", profile: "gestor", action: "LOGIN", entity: "USER" };

      await repository.createAudit(dto);

      expect(backendRequest).toHaveBeenCalledWith("/audit", {
        method: "POST",
        body: JSON.stringify(dto),
      });
    });
  });
});
