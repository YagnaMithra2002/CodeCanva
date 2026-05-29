import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';
import {
  triggerGeneration,
  getGeneratedCode,
  downloadZip,
} from '../controllers/generateController.js';

const router = Router();

router.use(requireAuth);

router.post('/:projectId', asyncHandler(triggerGeneration));
router.get('/:projectId/code', asyncHandler(getGeneratedCode));
router.get('/:projectId/zip', asyncHandler(downloadZip));

export default router;
