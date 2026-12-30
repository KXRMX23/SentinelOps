import { authenticatedFetch } from "./api.service";

export interface AuditLog {
  id: string;
  event: string;
  details: Record<string, unknown> | null;
  createdAt: string;
  userId: string | null;
  incidentId: string | null;
}

interface AuditLogsResponse {
  logs: AuditLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getAuditLogs(
  page = 1,
  limit = 20,
  event = ""
): Promise<AuditLogsResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (event.trim()) {
    params.set("event", event.trim());
  }

  const response = await authenticatedFetch(
    `/audit-logs?${params.toString()}`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch audit logs");
  }

  return result as AuditLogsResponse;
}