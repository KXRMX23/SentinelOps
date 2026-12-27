import { Router } from "express";
import { analyzeIncidentWithAIController } from "../controllers/ai-analysis.controller";

const router = Router();

router.post("/:id/analyze", analyzeIncidentWithAIController);

export default router;