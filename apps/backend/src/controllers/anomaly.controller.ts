import { Request, Response } from "express";
import { detectAnomalies } from "../services/anomaly.service";

export async function getAnomalies(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const result = await detectAnomalies();

    res.status(200).json({
      status: "success",
      data: result,
    });
  } catch (error) {
    console.error("Anomaly detection failed:", error);

    res.status(503).json({
      status: "error",
      message: "Failed to evaluate application anomalies",
    });
  }
}