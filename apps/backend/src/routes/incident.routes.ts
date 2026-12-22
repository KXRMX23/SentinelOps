import { Router } from "express";

import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
} from "../controllers/incident.controller";

import { getIncidentLogs } from "../controllers/incident-log.controller";

const router = Router();

router.post("/", createIncident);
router.get("/", getIncidents);
router.get("/logs/:id", getIncidentLogs);
router.get("/:id", getIncidentById);
router.patch("/:id", updateIncident);
router.delete("/:id", deleteIncident);

export default router;