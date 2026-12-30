
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5001/api";

export interface AIIncidentAnalysis {
  summary: string;
  rootCause: string;
  confidence: number;
  supportingEvidence: string[];
  recommendations: string[];
  limitations: string[];
}

export interface AIAnalysisResponse {
  rca: unknown;
  aiAnalysis: AIIncidentAnalysis;
  investigationId: string;
}

interface APIResponse {
  status: "success" | "error";
  data?: AIAnalysisResponse;
  message?: string;
}

export interface AIAnalysisRequest {
  incidentId: string;
  minutes?: number;
}

export async function analyzeIncidentWithAI({
  incidentId,
  minutes = 15,
}: AIAnalysisRequest): Promise<AIAnalysisResponse> {
  if (!incidentId.trim()) {
    throw new Error("Please select an incident first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/ai/incidents/${encodeURIComponent(incidentId)}/analyze?minutes=${minutes}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  const result: APIResponse | null = await response
  .json()
  .catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ??
        `AI analysis failed (${response.status}). Check the backend and Ollama.`,
    );
  }

  if (
    !result ||
    result.status !== "success" ||
    !result.data?.aiAnalysis
  ) {
    throw new Error("The AI service returned an invalid response.");
  }

  return result.data as AIAnalysisResponse;
}