import { Router } from 'express';
import multer from 'multer';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';
import {
  createProject,
  listProjects,
  getProject,
  deleteProject,
} from '../controllers/projectsController.js';
import { env } from '../config/env.js';

const router = Router();
const maxBytes = env.maxFileSizeMb * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxBytes },
});

router.use(requireAuth);

router.post('/', upload.single('image'), asyncHandler(createProject));
router.get('/', asyncHandler(listProjects));
router.get('/:id', asyncHandler(getProject));
router.delete('/:id', asyncHandler(deleteProject));

export default router;
