import { Router } from 'express';
import { getIncidentIntelligence } from '../controllers/intelligence.controller';

const router = Router();

router.get('/:id/intelligence', getIncidentIntelligence);

export default router;