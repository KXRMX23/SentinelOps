import type { Request, Response } from "express";
import { queryLoki } from "../services/loki.service";

export async function getLogs(req: Request, res: Response) {
  try {
    const minutes = Number(req.query.minutes ?? 15);
    const limit = Number(req.query.limit ?? 100);

    const level =
      typeof req.query.level === "string"
        ? req.query.level.toLowerCase()
        : undefined;

    const statusCode =
      typeof req.query.statusCode === "string"
        ? req.query.statusCode
        : undefined;

    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().toLowerCase()
        : undefined;

    const validLevels = ["error", "warn", "info", "debug"];

    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
      return res.status(400).json({
        message: "Minutes must be between 1 and 1440",
      });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
      return res.status(400).json({
        message: "Limit must be between 1 and 1000",
      });
    }

    if (level && !validLevels.includes(level)) {
      return res.status(400).json({
        message: "Invalid log level",
      });
    }

    if (
      statusCode &&
      !/^[1-5]\d{2}$/.test(statusCode)
    ) {
      return res.status(400).json({
        message: "Invalid HTTP status code",
      });
    }

    const end = Date.now();
    const start = end - minutes * 60 * 1000;

    const logs = await queryLoki({
      start: start * 1_000_000,
      end: end * 1_000_000,
      limit,
    });

    const filteredLogs = logs.filter((log) => {
      let parsed: Record<string, unknown>;

      try {
        parsed = JSON.parse(log.line);
      } catch {
        parsed = {};
      }

      const logLevel =
        typeof parsed.level === "number"
          ? parsed.level >= 50
            ? "error"
            : parsed.level >= 40
              ? "warn"
              : parsed.level >= 30
                ? "info"
                : "debug"
          : String(log.labels.detected_level ?? "").toLowerCase();

      const matchesLevel = !level || logLevel === level;

      const matchesStatus =
        !statusCode || String(parsed.statusCode) === statusCode;

      const matchesSearch =
        !search || log.line.toLowerCase().includes(search);

      return matchesLevel && matchesStatus && matchesSearch;
    });

    return res.status(200).json({
      count: filteredLogs.length,
      totalRetrieved: logs.length,
      timeRangeMinutes: minutes,
      filters: {
        level: level ?? null,
        statusCode: statusCode ?? null,
        search: search ?? null,
      },
      logs: filteredLogs,
    });
  } catch (error) {
    console.error("Failed to retrieve logs:", error);

    return res.status(502).json({
      message: "Unable to retrieve logs from Loki",
    });
  }
}