const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5001/api";

export interface InvestigationIncident {
  id: string;
  title: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  status:
    | "OPEN"
    | "INVESTIGATING"
    | "AWAITING_APPROVAL"
    | "RESOLVING"
    | "RESOLVED"
    | "CLOSED";
}

export interface Investigation {
  id: string;
  summary: string;
  rootCause: string | null;
  confidenceScore: number | null;
  recommendations: string[];
  createdAt: string;
  incidentId: string;
  incident: InvestigationIncident;
}

interface InvestigationListResponse {
  status: "success" | "error";
  data: Investigation[];
  count: number;
}

export async function getInvestigations(): Promise<Investigation[]> {
  const response = await fetch(`${API_BASE_URL}/investigations`);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch investigations (${response.status})`,
    );
  }

  const result: InvestigationListResponse = await response.json();

  if (result.status !== "success") {
    throw new Error("Failed to load investigations");
  }

  return result.data;
}