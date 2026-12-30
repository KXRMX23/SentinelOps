import type { Request, Response } from "express";
import  prisma  from "../prisma";

export async function getAuditLogs(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const event =
      typeof req.query.event === "string" ? req.query.event.trim() : "";

    const where = event
      ? { event: { contains: event, mode: "insensitive" as const } }
      : {};

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    res.status(200).json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch audit logs:", error);
    res.status(500).json({
      message: "Failed to retrieve audit logs",
    });
  }
}