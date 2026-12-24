import { Router } from "express";
import { analyzeIncidentController } from "../controllers/rca.controller";

const router = Router();

router.post("/:id/analyze", analyzeIncidentController);

export default router;