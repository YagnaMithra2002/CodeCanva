import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRoutes from './routes/health.js';
import projectsRoutes from './routes/projects.js';
import generateRoutes from './routes/generate.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.locals.maxFileSizeMb = env.maxFileSizeMb;

app.use(
  cors({
    origin: env.clientUrls,
    credentials: true,
  })
);
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/generate', generateRoutes);

app.use(errorHandler);

export default app;
