import type { AuditPort, CreateAuditDTO } from "../../ports/auditPort";

export class RegisterAuditUseCase {
  private auditPort: AuditPort;

  constructor(auditPort: AuditPort) {
    this.auditPort = auditPort;
  }

  async register(data: CreateAuditDTO): Promise<void> {
    return this.auditPort.createAudit(data);
  }
}