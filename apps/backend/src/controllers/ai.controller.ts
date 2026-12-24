import type { Request, Response } from "express";
import {
  generateWithOllama,
  getOllamaModel,
} from "../services/ollama.service";

export const testOllama = async (
  req: Request,
  res: Response,
): Promise<void> => {
const body = req.body as { prompt?: unknown } | undefined;
const prompt = body?.prompt;  

  if (typeof prompt !== "string" || !prompt.trim()) {
    res.status(400).json({
      status: "error",
      message: "A valid prompt is required",
    });
    return;
  }

  try {
    const result = await generateWithOllama(prompt);

    res.status(200).json({
      status: "success",
      model: getOllamaModel(),
      response: result,
    });
  } catch (error) {
    console.error("Ollama integration error:", error);

    res.status(503).json({
      status: "error",
      message: "Local AI service is unavailable",
    });
  }
};