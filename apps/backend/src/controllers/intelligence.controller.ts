import type { Request, Response } from "express";
import prisma from "../prisma";
import { detectAnomalies } from "../services/anomaly.service";
import { queryLoki } from "../services/loki.service";

const getIncidentId = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] ?? "" : id;
};

export const getIncidentIntelligence = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const incidentId = getIncidentId(req);

  if (!incidentId) {
    res.status(400).json({ message: "Invalid incident ID" });
    return;
  }

  try {
    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: {
        alerts: {
          orderBy: { startsAt: "desc" },
        },
        investigations: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        recoveryActions: {
          orderBy: { createdAt: "desc" },
        },
        auditLogs: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!incident) {
      res.status(404).json({ message: "Incident not found" });
      return;
    }

    const limitations: string[] = [];

    const [anomalyResult, logResult] = await Promise.allSettled([
      detectAnomalies(),
      (async () => {

        const start = incident.startedAt.getTime();
        const end = start + 15 * 60 * 1000;

        const logs = await queryLoki({
          start: start * 1_000_000,
          end: end * 1_000_000,
          limit: 1000,
        });

        const relevantLogs = logs.flatMap((log) => {
          const logTime = Number(log.timestamp) / 1_000_000;

          if (
            !Number.isFinite(logTime) ||
            logTime < start ||
            logTime > end
          ) {
            return [];
          }

          let parsed: Record<string, unknown>;

          try {
            parsed = JSON.parse(log.line);
          } catch {
            parsed = {};
          }

          const level =
            typeof parsed.level === "number" ? parsed.level : null;

          const statusCode =
            typeof parsed.statusCode === "number"
              ? parsed.statusCode
              : null;

          if (
            !(level !== null && level >= 50) &&
            !(statusCode !== null && statusCode >= 400)
          ) {
            return [];
          }

          return [{
            ...log,
            severity:
              level === null
                ? "unknown"
                : level >= 50
                  ? "error"
                  : level >= 40
                    ? "warn"
                    : "info",
            statusCode,
          }];
        });

        return {
          windowMinutes: 15,
          totalLogsRetrieved: logs.length,
          relevantLogs: relevantLogs.length,
          logs: relevantLogs,
        };
      })(),
    ]);

    let anomalies = null;
    let logCorrelation = null;

    if (anomalyResult.status === "fulfilled") {
      anomalies = anomalyResult.value;
    } else {
      limitations.push("Anomaly detection is currently unavailable.");
    }

    if (logResult.status === "fulfilled") {
      logCorrelation = logResult.value;
    } else {
      limitations.push("Loki log correlation is currently unavailable.");
    }

    const latestInvestigation = incident.investigations[0] ?? null;

    res.status(200).json({
      status: "success",
      generatedAt: new Date().toISOString(),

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
      },

      intelligence: {
        alerts: incident.alerts,
        latestInvestigation,
        anomalySnapshot: {
          scope: "system-wide",
          data: anomalies,
        },
        logCorrelation,
        recoveryActions: incident.recoveryActions,
        auditHistory: incident.auditLogs,
      },

      summary: {
        alertCount: incident.alerts.length,
        investigationAvailable: latestInvestigation !== null,
        recoveryActionCount: incident.recoveryActions.length,
        auditEventCount: incident.auditLogs.length,
        anomalyCount: anomalies?.anomalies.length ?? null,
        relevantLogCount: logCorrelation?.relevantLogs ?? null,
      },

      limitations,
    });
  } catch (error) {
    console.error("Incident intelligence error:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to generate incident intelligence",
    });
  }
};