import { Router } from "express";
import {
  getIncidentRecoveryPlaybooks,
  prepareRecoveryAction,
} from "../controllers/recovery-playbook.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

const router = Router();

// View available recovery playbooks
router.get(
  "/:id/playbooks",
  authenticateToken,
  getIncidentRecoveryPlaybooks,
);

// Prepare recovery action — operators/admins only
router.post(
  "/:id/recovery-actions",
  authenticateToken,
  authorizeRoles("ADMIN", "OPERATOR"),
  prepareRecoveryAction,
);

export default router;