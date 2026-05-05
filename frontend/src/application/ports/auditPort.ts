import type { Profile } from "../../domain/enums/profile";

export interface CreateAuditDTO {
  userId: string;
  profile: Profile;
  action: string;
  entity: string;
  entityId?: string;
  details?: Record<string, unknown>;
}

export interface AuditPort {
  createAudit(data: CreateAuditDTO): Promise<void>;
}