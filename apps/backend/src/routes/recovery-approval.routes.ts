import { Router } from "express";
import {
  decideRecoveryAction,
  getPendingRecoveryActions,
} from "../controllers/recovery-approval.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

const router = Router();

// Approve or reject a pending recovery action
router.patch(
  "/:actionId/decision",
  authenticateToken,
  authorizeRoles("ADMIN", "OPERATOR"),
  decideRecoveryAction,
);

// Get all pending recovery actions
router.get(
  "/pending",
  authenticateToken,
  authorizeRoles("ADMIN", "OPERATOR"),
  getPendingRecoveryActions,
);

export default router;