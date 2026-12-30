import { Router } from "express";
import { getInfrastructureStats } from "../controllers/infrastructure.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

const router = Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN", "OPERATOR"),
  getInfrastructureStats,
);

export default router;