import { Router } from "express";
import {
  getIncidentRecoveryPlaybooks,
  prepareRecoveryAction,
} from "../controllers/recovery-playbook.controller";

const router = Router();

router.get("/:id/playbooks", getIncidentRecoveryPlaybooks);
router.post("/:id/recovery-actions", prepareRecoveryAction);

export default router;