import { useQuery } from "@tanstack/react-query";

import { backendRequest } from "../../../../../infrastructure/http/backendApiClient";

export interface AuditLogItem {
  id: string;
  userId: string;
  profile: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: Record<string, unknown>;
  timestamp: string;
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    profile?: string | null;
  };
}

export interface AuditLogsResult {
  items: AuditLogItem[];
  total: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}

export interface AuditLogsFilters {
  page: number;
  pageSize: number;
  userId?: string;
  profile?: string;
  action?: string;
  entity?: string;
  startDate?: string;
  endDate?: string;
}

function toQueryString(filters: AuditLogsFilters): string {
  const search = new URLSearchParams();
  search.set("page", String(filters.page));
  search.set("pageSize", String(filters.pageSize));

  if (filters.userId) search.set("userId", filters.userId);
  if (filters.profile) search.set("profile", filters.profile);
  if (filters.action) search.set("action", filters.action);
  if (filters.entity) search.set("entity", filters.entity);
  if (filters.startDate) search.set("startDate", filters.startDate);
  if (filters.endDate) search.set("endDate", filters.endDate);

  return search.toString();
}

export function useAuditLogs(filters: AuditLogsFilters) {
  return useQuery<AuditLogsResult>({
    queryKey: ["audit-logs", filters],
    queryFn: () => backendRequest<AuditLogsResult>(`/audit?${toQueryString(filters)}`),
    staleTime: 30_000,
  });
}
