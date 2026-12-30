import { Router } from "express";
import { getAuditLogs } from "../controllers/audit.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

const router = Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN", "OPERATOR"),
  getAuditLogs
);

export default router;