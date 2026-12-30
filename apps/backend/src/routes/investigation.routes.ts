import { Router } from "express";
import { getInvestigations } from "../controllers/investigation.controller";

const router = Router();

router.get("/", getInvestigations);

export default router;