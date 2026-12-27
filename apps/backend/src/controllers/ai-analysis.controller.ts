import type { Request, Response } from "express";
import prisma from "../prisma";
import { analyzeIncident } from "../services/rca.service";
import { analyzeIncidentWithAI } from "../services/ai-analysis.service";

export async function analyzeIncidentWithAIController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const incidentId = req.params.id;
    const id = Array.isArray(incidentId) ? incidentId[0] : incidentId;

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

    const incident = await prisma.incident.findUnique({
      where: { id },
    });

    if (!incident) {
      res.status(404).json({
        status: "error",
        message: "Incident not found",
      });
      return;
    }

    const rcaResult = await analyzeIncident(id, windowMinutes, false);

    if (!rcaResult) {
      res.status(404).json({
        status: "error",
        message: "Incident not found",
      });
      return;
    }

    const aiAnalysis = await analyzeIncidentWithAI(
      incident,
      rcaResult,
    );

    const existingInvestigation = await prisma.investigation.findFirst({
  where: { incidentId: id },
  orderBy: { createdAt: "desc" },
});

const investigation = existingInvestigation
  ? await prisma.investigation.update({
      where: { id: existingInvestigation.id },
      data: {
        summary: aiAnalysis.summary,
        rootCause: aiAnalysis.rootCause,
        confidenceScore: aiAnalysis.confidence,
        recommendations: aiAnalysis.recommendations,
      },
    })
  : await prisma.investigation.create({
      data: {
        incidentId: id,
        summary: aiAnalysis.summary,
        rootCause: aiAnalysis.rootCause,
        confidenceScore: aiAnalysis.confidence,
        recommendations: aiAnalysis.recommendations,
      },
    });

    res.status(200).json({
      status: "success",
      data: {
        rca: rcaResult,
        aiAnalysis,
        investigationId: investigation.id,
      },
    });
  } catch (error) {
    console.error("AI incident analysis failed:", error);

    res.status(502).json({
      status: "error",
      message: "AI incident analysis failed",
    });
  }
}