import { generateWithOllama } from "./ollama.service";

export interface AIIncidentAnalysis {
  summary: string;
  rootCause: string;
  confidence: number;
  supportingEvidence: string[];
  recommendations: string[];
  limitations: string[];
}

export async function analyzeIncidentWithAI(
  incident: unknown,
  rcaEvidence: unknown,
): Promise<AIIncidentAnalysis> {
  const prompt = `
You are an SRE incident analysis assistant.

Analyze the incident and monitoring evidence below.

INCIDENT:
${JSON.stringify(incident, null, 2)}

DETERMINISTIC RCA EVIDENCE:
${JSON.stringify(rcaEvidence, null, 2)}

Return ONLY valid JSON with this exact structure:
{
  "summary": "Concise incident summary",
  "rootCause": "Most likely cause, or insufficient evidence",
  "confidence": 0,
  "supportingEvidence": ["Evidence from supplied data"],
  "recommendations": ["Safe investigation or remediation steps"],
  "limitations": ["Missing data or uncertainty"]
}

Rules:
- Treat the INCIDENT and DETERMINISTIC RCA EVIDENCE as the only sources of truth.
- Never invent metrics, logs, alerts, deployments, configuration changes, or events.
- Never claim that recent changes occurred unless explicitly stated in the supplied evidence.
- Every supportingEvidence item must directly reference a fact present in the supplied evidence.
- Do not leave supportingEvidence empty when the RCA evidence contains relevant facts or limitations.
- Copy limitations from the deterministic RCA evidence accurately.
- If hypotheses is empty, explicitly state that no root-cause hypothesis was established.
- If hypotheses is empty, confidence must be 0.
- Do not invent a root cause when evidence is insufficient.
- Distinguish observed facts from hypotheses.
- Confidence must be a number between 0 and 100.
- Recommendations must be safe, evidence-based investigation steps.
- Do not recommend rollback without evidence of a recent change.
- Never execute or authorize recovery actions.
- Return only the requested JSON. Do not include Markdown or explanations.
`;

  const response = await generateWithOllama(prompt);

  let parsed: unknown;

  try {
    parsed = JSON.parse(response);
  } catch {
    throw new Error("Ollama returned invalid JSON");
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("summary" in parsed) ||
    !("rootCause" in parsed) ||
    !("confidence" in parsed) ||
    !("supportingEvidence" in parsed) ||
    !("recommendations" in parsed) ||
    !("limitations" in parsed)
  ) {
    throw new Error("Ollama returned an invalid analysis structure");
  }

  const result = parsed as AIIncidentAnalysis;

  if (
    typeof result.summary !== "string" ||
    typeof result.rootCause !== "string" ||
    typeof result.confidence !== "number" ||
    !Number.isFinite(result.confidence) ||
    result.confidence < 0 ||
    result.confidence > 100 ||
    !Array.isArray(result.supportingEvidence) ||
    !result.supportingEvidence.every((item) => typeof item === "string") ||
    !Array.isArray(result.recommendations) ||
    !result.recommendations.every((item) => typeof item === "string") ||
    !Array.isArray(result.limitations) ||
    !result.limitations.every((item) => typeof item === "string")
  ) {
    throw new Error("Ollama returned invalid analysis values");
  }

  return result;
}