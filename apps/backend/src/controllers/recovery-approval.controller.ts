import type { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import prisma from "../prisma";

export async function decideRecoveryAction(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const actionId = req.params.actionId;
    const { decision, reason } = req.body;

    if (!actionId || Array.isArray(actionId)) {
      res.status(400).json({ message: "Invalid recovery action ID" });
      return;
    }

    if (!["APPROVE", "REJECT"].includes(decision)) {
      res.status(400).json({
        message: "Decision must be APPROVE or REJECT",
      });
      return;
    }

    if (reason !== undefined && typeof reason !== "string") {
      res.status(400).json({
        message: "Reason must be a string",
      });
      return;
    }

    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

const result = await prisma.$transaction(async (tx) => {
  const action = await tx.recoveryAction.findUnique({
    where: { id: actionId },
  });

  if (!action) {
    throw new Error("RECOVERY_ACTION_NOT_FOUND");
  }

  const approved = decision === "APPROVE";

  // Atomically allow only one decision on a pending action
  const updateResult = await tx.recoveryAction.updateMany({
    where: {
      id: actionId,
      status: {
        in: ["PENDING", "AWAITING_APPROVAL"],
      },
    },
    data: {
      status: approved ? "APPROVED" : "REJECTED",
      approvedAt: approved ? new Date() : null,
      approvedById: approved ? userId : null,
    },
  });

  if (updateResult.count === 0) {
    throw new Error("RECOVERY_ACTION_ALREADY_DECIDED");
  }

  const updatedAction = await tx.recoveryAction.findUniqueOrThrow({
    where: { id: actionId },
  });

  const auditLog = await tx.auditLog.create({
    data: {
      event: approved
        ? "RECOVERY_ACTION_APPROVED"
        : "RECOVERY_ACTION_REJECTED",
      details: {
        recoveryActionId: actionId,
        actionType: action.actionType,
        decision,
        reason: reason?.trim() || null,
        decidedBy: userId,
        previousStatus: action.status,
        newStatus: updatedAction.status,
      },
      userId,
      incidentId: action.incidentId,
    },
  });

  return { updatedAction, auditLog };
});

res.status(200).json({
      message: `Recovery action ${decision.toLowerCase()}d successfully`,
      recoveryAction: result.updatedAction,
      auditLog: result.auditLog,
      executionStarted: false,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "RECOVERY_ACTION_NOT_FOUND") {
        res.status(404).json({ message: "Recovery action not found" });
        return;
      }

      if (error.message === "RECOVERY_ACTION_ALREADY_DECIDED") {
        res.status(409).json({
          message: "Recovery action has already been decided",
        });
        return;
      }
    }

    console.error("Recovery approval error:", error);
    res.status(500).json({
      message: "Failed to process recovery decision",
    });
  }
}

export async function getPendingRecoveryActions(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const actions = await prisma.recoveryAction.findMany({
      where: {
        status: {
          in: ["PENDING", "AWAITING_APPROVAL"],
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      select: {
        id: true,
        actionType: true,
        description: true,
        status: true,
        createdAt: true,
        incidentId: true,
        result: true,
      },
    });

    res.status(200).json({
      count: actions.length,
      pendingActions: actions,
    });
  } catch (error) {
    console.error("Get pending recovery actions error:", error);

    res.status(500).json({
      message: "Failed to retrieve pending recovery actions",
    });
  }
}
