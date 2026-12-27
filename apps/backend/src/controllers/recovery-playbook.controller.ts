import { Request, Response } from "express";
import prisma from "../prisma";
import {
  getPlaybooksForSeverity,
  getRecoveryPlaybookById,
} from "../services/recovery-playbook.service";

// Get recovery playbooks eligible for an incident's severity
export const getIncidentRecoveryPlaybooks = async (
  req: Request,
  res: Response,
) => {
  try {
    const incidentId = req.params.id;

    if (!incidentId || Array.isArray(incidentId)) {
      return res.status(400).json({ message: "Invalid incident ID" });
    }

    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    const playbooks = getPlaybooksForSeverity(incident.severity);

    return res.status(200).json({
      incidentId: incident.id,
      severity: incident.severity,
      count: playbooks.length,
      playbooks,
      note: "Playbooks are filtered by severity eligibility, not verified incident signals.",
    });
  } catch (error) {
    console.error("Get recovery playbooks error:", error);
    return res.status(500).json({
      message: "Failed to retrieve recovery playbooks",
    });
  }
};

// Prepare a recovery action for future approval
export const prepareRecoveryAction = async (
  req: Request,
  res: Response,
) => {
  try {
    const incidentId = req.params.id;
    const { playbookId } = req.body;

    if (!incidentId || Array.isArray(incidentId)) {
      return res.status(400).json({ message: "Invalid incident ID" });
    }

    if (typeof playbookId !== "string" || !playbookId.trim()) {
      return res.status(400).json({
        message: "A valid playbook ID is required",
      });
    }

    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    const playbook = getRecoveryPlaybookById(playbookId);

    if (!playbook) {
      return res.status(404).json({ message: "Recovery playbook not found" });
    }

    if (!playbook.supportedSeverities.includes(incident.severity)) {
      return res.status(400).json({
        message: "This playbook is not eligible for the incident severity",
      });
    }

    const recoveryAction = await prisma.recoveryAction.create({
      data: {
        actionType: playbook.id,
        description: `${playbook.name}: ${playbook.description}`,
        status: "PENDING",
        incidentId: incident.id,
        result: {
          playbookName: playbook.name,
          steps: playbook.steps,
          riskLevel: playbook.riskLevel,
          requiresApproval: true,
        },
      },
    });

    return res.status(201).json({
      message: "Recovery action prepared successfully. Approval is required before execution.",
      recoveryAction,
    });
  } catch (error) {
    console.error("Prepare recovery action error:", error);
    return res.status(500).json({
      message: "Failed to prepare recovery action",
    });
  }
};