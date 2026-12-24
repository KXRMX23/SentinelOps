const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "qwen2.5:3b";

export interface OllamaResponse {
  model: string;
  response: string;
  done: boolean;
}


export const generateWithOllama = async (
  prompt: string,
): Promise<string> => {
  const response = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
    }),
    signal: AbortSignal.timeout(120_000),
  });

  if (!response.ok) {
    throw new Error(
      `Ollama request failed: ${response.status} ${response.statusText}`,
    );
  }

  const data = (await response.json()) as OllamaResponse;

  if (typeof data.response !== "string" || !data.response.trim()) {
  throw new Error("Ollama returned an empty or invalid response");
}

  return data.response;
};

  export const getOllamaModel = (): string => OLLAMA_MODEL;
