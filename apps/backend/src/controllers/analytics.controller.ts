import type { Request, Response } from "express";
import prisma from "../prisma";

export const getAnalytics = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const now = new Date();

    // Last 30 days
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalIncidents,
      openIncidents,
      resolvedIncidents,
      severityGroups,
      statusGroups,
      recentIncidents,
      resolvedRecords,
      recoveryGroups,
      totalInvestigations,
      confidenceRecords,
    ] = await Promise.all([
      prisma.incident.count(),

      prisma.incident.count({
        where: {
          status: {
            in: ["OPEN", "INVESTIGATING", "AWAITING_APPROVAL", "RESOLVING"],
          },
        },
      }),

      prisma.incident.count({
        where: {
          status: {
            in: ["RESOLVED", "CLOSED"],
          },
        },
      }),

      prisma.incident.groupBy({
        by: ["severity"],
        _count: {
          _all: true,
        },
      }),

      prisma.incident.groupBy({
        by: ["status"],
        _count: {
          _all: true,
        },
      }),

      prisma.incident.findMany({
        where: {
          createdAt: {
            gte: thirtyDaysAgo,
            lte: now,
          },
        },
        select: {
          createdAt: true,
        },
      }),

      prisma.incident.findMany({
        where: {
          resolvedAt: {
            not: null,
          },
        },
        select: {
          startedAt: true,
          resolvedAt: true,
        },
      }),

      prisma.recoveryAction.groupBy({
        by: ["status"],
        _count: {
          _all: true,
        },
      }),

      prisma.investigation.count(),

      prisma.investigation.findMany({
        where: {
          confidenceScore: {
            not: null,
          },
        },
        select: {
          confidenceScore: true,
        },
      }),
    ]);

    // Build daily incident trend for the last 30 days.
    const dailyCounts = new Map<string, number>();

    for (let i = 0; i < 30; i++) {
      const date = new Date(thirtyDaysAgo);
      date.setDate(date.getDate() + i);

      const key = date.toISOString().slice(0, 10);
      dailyCounts.set(key, 0);
    }

    for (const incident of recentIncidents) {
      const key = incident.createdAt.toISOString().slice(0, 10);
      dailyCounts.set(key, (dailyCounts.get(key) ?? 0) + 1);
    }

    const incidentTrend = Array.from(dailyCounts, ([date, count]) => ({
      date,
      count,
    }));

    // Calculate average resolution time in hours.
    const resolutionDurations = resolvedRecords
      .filter((incident) => incident.resolvedAt !== null)
      .map(
        (incident) =>
          incident.resolvedAt!.getTime() - incident.startedAt.getTime(),
      )
      .filter((duration) => duration >= 0);

    const averageResolutionHours =
      resolutionDurations.length > 0
        ? resolutionDurations.reduce((sum, duration) => sum + duration, 0) /
          resolutionDurations.length /
          (1000 * 60 * 60)
        : null;

    // Recovery success rate.
    const totalRecoveryActions = recoveryGroups.reduce(
      (sum, group) => sum + group._count._all,
      0,
    );

    const successfulRecoveryActions =
      recoveryGroups.find((group) => group.status === "SUCCEEDED")?._count
        ._all ?? 0;

    const recoverySuccessRate =
      totalRecoveryActions > 0
        ? (successfulRecoveryActions / totalRecoveryActions) * 100
        : null;

    // Average investigation confidence.
    const confidenceValues = confidenceRecords
      .map((record) => record.confidenceScore)
      .filter((score): score is number => score !== null);

    const averageInvestigationConfidence =
      confidenceValues.length > 0
        ? confidenceValues.reduce((sum, score) => sum + score, 0) /
          confidenceValues.length
        : null;

    res.status(200).json({
      status: "success",
      data: {
        overview: {
          totalIncidents,
          openIncidents,
          resolvedIncidents,
          totalInvestigations,
          totalRecoveryActions,
        },
        severityDistribution: severityGroups.map((group) => ({
          severity: group.severity,
          count: group._count._all,
        })),
        statusDistribution: statusGroups.map((group) => ({
          status: group.status,
          count: group._count._all,
        })),
        incidentTrend,
        resolution: {
          averageResolutionHours:
            averageResolutionHours !== null
              ? Number(averageResolutionHours.toFixed(2))
              : null,
          resolvedIncidentCount: resolutionDurations.length,
        },
        recovery: {
          totalActions: totalRecoveryActions,
          successfulActions: successfulRecoveryActions,
          successRate:
            recoverySuccessRate !== null
              ? Number(recoverySuccessRate.toFixed(2))
              : null,
          distribution: recoveryGroups.map((group) => ({
            status: group.status,
            count: group._count._all,
          })),
        },
        investigation: {
          totalInvestigations,
          averageConfidence:
            averageInvestigationConfidence !== null
              ? Number(averageInvestigationConfidence.toFixed(2))
              : null,
          confidenceSampleCount: confidenceValues.length,
        },
      },
      generatedAt: now.toISOString(),
    });
  } catch (error) {
    console.error("Get analytics error:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to fetch analytics",
    });
  }
};