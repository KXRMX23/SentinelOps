import type { Request, Response } from "express";
import prisma from "../prisma";
import { queryLoki } from "../services/loki.service";

const getIncidentId = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] ?? "" : id;
};

export const getIncidentLogs = async (req: Request, res: Response) => {
  try {
    const incidentId = getIncidentId(req);
    const minutes = Number(req.query.minutes ?? 15);

    if (!incidentId) {
      return res.status(400).json({
        message: "Invalid incident ID",
      });
    }

    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
      return res.status(400).json({
        message: "Minutes must be between 1 and 1440",
      });
    }

    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: { alerts: true },
    });

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found",
      });
    }

    const end = Date.now();
    const start = incident.startedAt.getTime() - minutes * 60 * 1000;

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

      const pinoLevel =
        typeof parsed.level === "number" ? parsed.level : null;

      const statusCode =
        typeof parsed.statusCode === "number"
          ? parsed.statusCode
          : null;

      const severity =
        pinoLevel === null
          ? "unknown"
          : pinoLevel >= 50
            ? "error"
            : pinoLevel >= 40
              ? "warn"
              : pinoLevel >= 30
                ? "info"
                : "debug";

      const reasons: string[] = [];

      if (severity === "error" || severity === "warn") {
        reasons.push(`Log severity: ${severity}`);
      }

      if (statusCode !== null && statusCode >= 400) {
        reasons.push(`HTTP status: ${statusCode}`);
      }

      if (reasons.length === 0) {
        return [];
      }

      return [{
        ...log,
        severity,
        statusCode,
        correlationReasons: reasons,
      }];
    });

    return res.status(200).json({
      incident: {
        id: incident.id,
        title: incident.title,
        severity: incident.severity,
        status: incident.status,
        startedAt: incident.startedAt,
      },
      correlation: {
        windowMinutes: minutes,
        startTime: new Date(start).toISOString(),
        endTime: new Date(end).toISOString(),
        totalLogsRetrieved: logs.length,
        relevantLogs: relevantLogs.length,
      },
      logs: relevantLogs,
    });
  } catch (error) {
    console.error("Incident log correlation error:", error);

    return res.status(502).json({
      message: "Failed to correlate incident logs",
    });
  }
};