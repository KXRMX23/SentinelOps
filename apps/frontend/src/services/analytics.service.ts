const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5001/api";

export interface AnalyticsOverview {
  totalIncidents: number;
  openIncidents: number;
  resolvedIncidents: number;
  totalInvestigations: number;
  totalRecoveryActions: number;
}

export interface DistributionItem {
  severity?: string;
  status?: string;
  count: number;
}

export interface IncidentTrendItem {
  date: string;
  count: number;
}

export interface ResolutionMetrics {
  averageResolutionHours: number | null;
  resolvedIncidentCount: number;
}

export interface RecoveryMetrics {
  totalActions: number;
  successfulActions: number;
  successRate: number | null;
  distribution: DistributionItem[];
}

export interface InvestigationMetrics {
  totalInvestigations: number;
  averageConfidence: number | null;
  confidenceSampleCount: number;
}

export interface AnalyticsData {
  overview: AnalyticsOverview;
  severityDistribution: DistributionItem[];
  statusDistribution: DistributionItem[];
  incidentTrend: IncidentTrendItem[];
  resolution: ResolutionMetrics;
  recovery: RecoveryMetrics;
  investigation: InvestigationMetrics;
}

interface AnalyticsResponse {
  status: "success" | "error";
  data: AnalyticsData;
  generatedAt: string;
}

export async function getAnalytics(): Promise<AnalyticsResponse> {
  const response = await fetch(`${API_BASE_URL}/analytics`);

  if (!response.ok) {
    throw new Error(`Failed to fetch analytics (${response.status})`);
  }

  const result: AnalyticsResponse = await response.json();

  if (result.status !== "success") {
    throw new Error("Failed to load analytics");
  }

  return result;
}