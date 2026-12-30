const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5001/api";

const BACKEND_URL = API_BASE_URL.replace(/\/api\/?$/, "");

export type AnomalySeverity = "critical" | "warning";

export type AnomalyCheckStatus =
  | "normal"
  | "anomaly"
  | "insufficient_data";

export interface AnomalyFinding {
  id: string;
  metric: string;
  severity: AnomalySeverity;
  observedValue: number;
  threshold: number;
  detectedAt: string;
  reason: string;
}

export interface AnomalyCheck {
  metric: string;
  status: AnomalyCheckStatus;
}

export interface AnomalyDetectionResult {
  evaluatedAt: string;
  anomalies: AnomalyFinding[];
  checks: AnomalyCheck[];
}

interface AnomalyResponse {
  status: "success";
  data: AnomalyDetectionResult;
}

export interface MonitoringLog {
  timestamp: string;
  line: string;
  labels: Record<string, string>;
}

export interface LogResponse {
  count: number;
  totalRetrieved: number;
  timeRangeMinutes: number;
  filters: {
    level: string | null;
    statusCode: string | null;
    search: string | null;
  };
  logs: MonitoringLog[];
}

export interface LogFilters {
  minutes?: number;
  limit?: number;
  level?: "error" | "warn" | "info" | "debug";
  statusCode?: string;
  search?: string;
}

export interface HealthResponse {
  status: string;
  service?: string;
  database?: string;
  timestamp?: string;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Monitoring request failed (${response.status})`);
  }

  return (await response.json()) as T;
}

export async function getBackendHealth(): Promise<HealthResponse> {
  return fetchJson<HealthResponse>(`${BACKEND_URL}/health`);
}

export async function getDatabaseHealth(): Promise<HealthResponse> {
  return fetchJson<HealthResponse>(`${BACKEND_URL}/health/db`);
}

export async function getAnomalyDetection(): Promise<AnomalyDetectionResult> {
  const response = await fetchJson<AnomalyResponse>(
    `${API_BASE_URL}/anomalies`,
  );

  return response.data;
}

export async function getMonitoringLogs(
  filters: LogFilters = {},
): Promise<LogResponse> {
  const params = new URLSearchParams();

  if (filters.minutes !== undefined) {
    params.set("minutes", String(filters.minutes));
  }

  if (filters.limit !== undefined) {
    params.set("limit", String(filters.limit));
  }

  if (filters.level) {
    params.set("level", filters.level);
  }

  if (filters.statusCode) {
    params.set("statusCode", filters.statusCode);
  }

  if (filters.search) {
    params.set("search", filters.search);
  }

  const query = params.toString();

  return fetchJson<LogResponse>(
    `${API_BASE_URL}/logs${query ? `?${query}` : ""}`,
  );
}