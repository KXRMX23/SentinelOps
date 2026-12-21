import { Request, Response } from "express";
import prisma from "../prisma";

const getIncidentId = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] ?? "" : id;
};

const validSeverities = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
const validSources = ["ALERT", "MANUAL", "ANOMALY"];
const validStatuses = [
  "OPEN",
  "INVESTIGATING",
  "AWAITING_APPROVAL",
  "RESOLVING",
  "RESOLVED",
  "CLOSED",
];

const allowedStatusTransitions: Record<string, string[]> = {
  OPEN: ["INVESTIGATING", "CLOSED"],
  INVESTIGATING: [
    "AWAITING_APPROVAL",
    "RESOLVING",
    "RESOLVED",
    "CLOSED",
  ],
  AWAITING_APPROVAL: ["INVESTIGATING", "RESOLVING", "CLOSED"],
  RESOLVING: ["INVESTIGATING", "RESOLVED", "CLOSED"],
  RESOLVED: ["CLOSED"],
  CLOSED: [],
};

// Create incident
export const createIncident = async (req: Request, res: Response) => {
  try {
    const { title, description, severity, source } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "A valid title is required" });
    }

    if (!validSeverities.includes(severity)) {
      return res.status(400).json({ message: "Invalid incident severity" });
    }

    if (!validSources.includes(source)) {
      return res.status(400).json({ message: "Invalid incident source" });
    }

    const incident = await prisma.incident.create({
      data: {
        title: title.trim(),
        description,
        severity,
        source,
      },
    });

    return res.status(201).json({
      message: "Incident created successfully",
      incident,
    });
  } catch (error) {
    console.error("Create incident error:", error);
    return res.status(500).json({ message: "Failed to create incident" });
  }
};

// Get all incidents
export const getIncidents = async (_req: Request, res: Response) => {
  try {
    const incidents = await prisma.incident.findMany({
      orderBy: { createdAt: "desc" },
      include: { alerts: true },
    });

    return res.status(200).json({
      count: incidents.length,
      incidents,
    });
  } catch (error) {
    console.error("Get incidents error:", error);
    return res.status(500).json({ message: "Failed to retrieve incidents" });
  }
};

// Get incident by ID
export const getIncidentById = async (req: Request, res: Response) => {
  try {
    const incidentId = getIncidentId(req);

if (!incidentId) {
  return res.status(400).json({ message: "Invalid incident ID" });
}
    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: {
        alerts: true,
        investigations: true,
        recoveryActions: true,
      },
    });

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    return res.status(200).json({ incident });
  } catch (error) {
    console.error("Get incident error:", error);
    return res.status(500).json({ message: "Failed to retrieve incident" });
  }
};

// Update incident
export const updateIncident = async (req: Request, res: Response) => {
  try {
    const incidentId = getIncidentId(req);

if (!incidentId) {
  return res.status(400).json({ message: "Invalid incident ID" });
}
    const { title, description, severity, status } = req.body;

    if (
      severity !== undefined &&
      !validSeverities.includes(severity)
    ) {
      return res.status(400).json({ message: "Invalid incident severity" });
    }

    if (status !== undefined && !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid incident status" });
    }

    const existing = await prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!existing) {
      return res.status(404).json({ message: "Incident not found" });
    }

    if (
  status !== undefined &&
  status !== existing.status &&
  !allowedStatusTransitions[existing.status].includes(status)
) {
  return res.status(400).json({
    message: `Invalid status transition: ${existing.status} → ${status}`,
  });
}

    const incident = await prisma.incident.update({
      where: { id: incidentId },
      data: {
        title,
        description,
        severity,
        status,
        ...(status === "RESOLVED" || status === "CLOSED"
          ? { resolvedAt: new Date() }
          : {}),
      },
    });

    return res.status(200).json({
      message: "Incident updated successfully",
      incident,
    });
  } catch (error) {
    console.error("Update incident error:", error);
    return res.status(500).json({ message: "Failed to update incident" });
  }
};

// Delete incident
export const deleteIncident = async (req: Request, res: Response) => {
  try {
    const incidentId = getIncidentId(req);

    if (!incidentId) {
      return res.status(400).json({ message: "Invalid incident ID" });
    }

    const existing = await prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!existing) {
      return res.status(404).json({ message: "Incident not found" });
    }

    await prisma.incident.delete({
      where: { id: incidentId },
    });

    return res.status(200).json({
      message: "Incident deleted successfully",
    });
  } catch (error) {
    console.error("Delete incident error:", error);
    return res.status(500).json({ message: "Failed to delete incident" });
  }
};