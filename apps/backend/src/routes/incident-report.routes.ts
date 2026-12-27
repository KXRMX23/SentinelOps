import { Router } from "express";
import { getIncidentReport } from "../controllers/incident-report.controller";
import { authenticateToken } from "../middleware/auth.middleware";

const router = Router();

router.get(
  "/:id/report",
  authenticateToken,
  getIncidentReport,
);

export default router;