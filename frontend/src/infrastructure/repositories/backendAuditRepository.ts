import type { AuditPort, CreateAuditDTO } from "../../application/ports/auditPort";
import { backendRequest } from "../http/backendApiClient";

export class BackendAuditRepository implements AuditPort {
  async createAudit(data: CreateAuditDTO): Promise<void> {
    await backendRequest("/audit", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }
}
