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