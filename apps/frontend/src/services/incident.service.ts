const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5001/api";

export type IncidentSeverity =
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "LOW";

export type IncidentStatus =
  | "OPEN"
  | "INVESTIGATING"
  | "AWAITING_APPROVAL"
  | "RESOLVING"
  | "RESOLVED"
  | "CLOSED";

export interface Incident {
  id: string;
  title: string;
  description: string | null;
  severity: IncidentSeverity;
  status: IncidentStatus;
  source: "ALERT" | "MANUAL" | "ANOMALY";
  startedAt: string;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  alerts: Array<{
    id: string;
    name: string;
    status: string;
    startsAt: string;
    endsAt: string | null;
  }>;
}

interface IncidentListResponse {
  count: number;
  incidents: Incident[];
}

export async function getIncidents(): Promise<Incident[]> {
  const response = await fetch(`${API_BASE_URL}/incidents`);

  if (!response.ok) {
    throw new Error(`Failed to fetch incidents (${response.status})`);
  }

  const data: IncidentListResponse = await response.json();

  return data.incidents;
}

export async function getIncidentById(
  incidentId: string,
): Promise<Incident> {
  const response = await fetch(
    `${API_BASE_URL}/incidents/${incidentId}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch incident details (${response.status})`,
    );
  }

  const data: { incident: Incident } = await response.json();

  return data.incident;
}

export interface IncidentInvestigation {
  id: string;
  summary: string;
  rootCause: string | null;
  confidenceScore: number | null;
  recommendations: string[];
  createdAt: string;
  incidentId: string;
}

export interface RecoveryAction {
  id: string;
  actionType: string;
  description: string;
  status: string;
  approvedAt: string | null;
  executedAt: string | null;
  result: {
    playbookName?: string;
    riskLevel?: string;
    requiresApproval?: boolean;
    steps?: string[];
  } | null;
  createdAt: string;
  incidentId: string;
}

export interface AuditEvent {
  id: string;
  event: string;
  details: Record<string, unknown> | null;
  createdAt: string;
  userId: string | null;
  incidentId: string;
}

export interface IncidentIntelligence {
  status: string;
  generatedAt: string;
  incident: Omit<Incident, "alerts">;
  intelligence: {
    alerts: Incident["alerts"];
    latestInvestigation: IncidentInvestigation | null;
    anomalySnapshot: {
      scope: string;
      data: {
        evaluatedAt: string;
        anomalies: unknown[];
        checks: Array<{
          metric: string;
          status: string;
        }>;
      } | null;
    };
    logCorrelation: {
      windowMinutes: number;
      totalLogsRetrieved: number;
      relevantLogs: number;
      logs: unknown[];
    } | null;
    recoveryActions: RecoveryAction[];
    auditHistory: AuditEvent[];
  };
  summary: {
    alertCount: number;
    investigationAvailable: boolean;
    recoveryActionCount: number;
    auditEventCount: number;
    anomalyCount: number | null;
    relevantLogCount: number | null;
  };
  limitations: string[];
}

export async function getIncidentIntelligence(
  incidentId: string,
): Promise<IncidentIntelligence> {
  const response = await fetch(
    `${API_BASE_URL}/incidents/${incidentId}/intelligence`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch incident intelligence (${response.status})`,
    );
  }

  return (await response.json()) as IncidentIntelligence;
}

export interface UpdateIncidentPayload {
  title?: string;
  description?: string | null;
  severity?: IncidentSeverity;
  status?: IncidentStatus;
}

export async function updateIncident(
  incidentId: string,
  payload: UpdateIncidentPayload,
): Promise<Incident> {
  const response = await fetch(
    `${API_BASE_URL}/incidents/${incidentId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message ?? `Failed to update incident (${response.status})`,
    );
  }

  const data: { incident: Incident } = await response.json();

  return data.incident;
}

export async function deleteIncident(
  incidentId: string,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/incidents/${incidentId}`,
    {
      method: "DELETE",
    },
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message ?? `Failed to delete incident (${response.status})`,
    );
  }
}
