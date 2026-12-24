import type { Request, Response } from "express";
import { analyzeIncident } from "../services/rca.service";

export async function analyzeIncidentController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const incidentId = req.params.id;
    const id = Array.isArray(incidentId)
      ? incidentId[0]
      : incidentId;

    const windowMinutes = Number(req.query.minutes ?? 15);

    if (!id) {
      res.status(400).json({
        status: "error",
        message: "A valid incident ID is required",
      });
      return;
    }

    if (
      !Number.isInteger(windowMinutes) ||
      windowMinutes < 1 ||
      windowMinutes > 1440
    ) {
      res.status(400).json({
        status: "error",
        message: "Minutes must be between 1 and 1440",
      });
      return;
    }

    const result = await analyzeIncident(id, windowMinutes);

    if (!result) {
      res.status(404).json({
        status: "error",
        message: "Incident not found",
      });
      return;
    }

    res.status(200).json({
      status: "success",
      data: result,
    });
  } catch (error) {
    console.error("Incident RCA failed:", error);

    res.status(502).json({
      status: "error",
      message: "Failed to analyze incident",
    });
  }
}