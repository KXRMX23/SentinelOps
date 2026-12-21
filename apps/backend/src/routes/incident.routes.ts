import { Router } from "express";

import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
} from "../controllers/incident.controller";

const router = Router();

router.post("/", createIncident);
router.get("/", getIncidents);
router.get("/:id", getIncidentById);
router.patch("/:id", updateIncident);
router.delete("/:id", deleteIncident);

export default router;