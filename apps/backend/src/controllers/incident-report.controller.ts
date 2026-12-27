import type { Request, Response } from "express";
import prisma from "../prisma";

export async function getIncidentReport(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const incidentId = req.params.id;

    if (!incidentId || Array.isArray(incidentId)) {
      res.status(400).json({
        message: "Invalid incident ID",
      });
      return;
    }

    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: {
        alerts: {
          orderBy: { startsAt: "asc" },
        },
        investigations: {
          orderBy: { createdAt: "asc" },
        },
        recoveryActions: {
          orderBy: { createdAt: "asc" },
          include: {
            approvedBy: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
        },
        auditLogs: {
          orderBy: { createdAt: "asc" },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
        },
        reporter: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
    });

    if (!incident) {
      res.status(404).json({
        message: "Incident not found",
      });
      return;
    }

    const now = new Date();

    const durationEnd = incident.resolvedAt ?? now;
    const durationMs =
      durationEnd.getTime() - incident.startedAt.getTime();

    const report = {
      reportGeneratedAt: now.toISOString(),

      incident: {
        id: incident.id,
        title: incident.title,
        description: incident.description,
        severity: incident.severity,
        status: incident.status,
        source: incident.source,
        startedAt: incident.startedAt,
        resolvedAt: incident.resolvedAt,
        createdAt: incident.createdAt,
        updatedAt: incident.updatedAt,
        reporter: incident.reporter,
      },

      timeline: [
        ...incident.alerts.map((alert) => ({
          type: "ALERT",
          timestamp: alert.startsAt,
          event: alert.name,
          status: alert.status,
          details: alert.description,
        })),

        ...incident.investigations.map((investigation) => ({
          type: "INVESTIGATION",
          timestamp: investigation.createdAt,
          event: "Investigation recorded",
          details: investigation.summary,
        })),

        ...incident.recoveryActions.map((action) => ({
          type: "RECOVERY_ACTION",
          timestamp: action.createdAt,
          event: action.actionType,
          status: action.status,
          details: action.description,
        })),

        ...incident.auditLogs.map((log) => ({
          type: "AUDIT",
          timestamp: log.createdAt,
          event: log.event,
          details: log.details,
          performedBy: log.user,
        })),
      ].sort(
        (a, b) =>
          new Date(a.timestamp).getTime() -
          new Date(b.timestamp).getTime(),
      ),

      investigations: incident.investigations,

      recoveryActions: incident.recoveryActions,

      auditHistory: incident.auditLogs,

      metrics: {
        durationMs: Math.max(0, durationMs),
        durationMinutes: Math.max(
          0,
          Math.round(durationMs / 60000),
        ),
        alertCount: incident.alerts.length,
        investigationCount: incident.investigations.length,
        recoveryActionCount: incident.recoveryActions.length,
        auditEventCount: incident.auditLogs.length,
      },

      limitations: [
        "Incident status transition history is limited to recorded audit events.",
        "Recovery action approval does not imply successful execution.",
      ],
    };

    res.status(200).json({
      status: "success",
      report,
    });
  } catch (error) {
    console.error("Incident report generation error:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to generate incident report",
    });
  }
}