import { describe, it, expect, vi, beforeEach } from "vitest";
import { RegisterAuditUseCase } from "@/application/usecases/audit/registerAuditUseCase";
import type { AuditPort, CreateAuditDTO } from "@/application/ports/auditPort";
import { Profile } from "@/domain/enums/profile";

describe("RegisterAuditUseCase", () => {
  let auditPort: AuditPort;
  let registerAuditUseCase: RegisterAuditUseCase;

  beforeEach(() => {
    auditPort = {
      createAudit: vi.fn(),
    };
    registerAuditUseCase = new RegisterAuditUseCase(auditPort);
  });

  it("deve registrar uma acao de auditoria", async () => {
    const auditData: CreateAuditDTO = {
      userId: "user-1",
      profile: Profile.IPAAGS,
      action: "CRIAR_USUARIO",
      entity: "USUARIO",
      entityId: "user-2",
      details: { profile: Profile.PROFESSOR },
    };

    await registerAuditUseCase.register(auditData);

    expect(auditPort.createAudit).toHaveBeenCalledWith(auditData);
  });
});