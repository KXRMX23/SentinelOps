import { Router } from 'express';
import { testOllama } from '../controllers/ai.controller';

const router = Router();

router.post('/test', testOllama);

export default router;