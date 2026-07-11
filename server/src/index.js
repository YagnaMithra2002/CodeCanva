import app from './app.js';
import { env } from './config/env.js';
import fs from 'fs/promises';
import path from 'path';
import { recoverStaleGenerations } from './services/generationWorker.js';

const tempDir = path.join(process.cwd(), 'temp');

await fs.mkdir(tempDir, { recursive: true });

try {
  const recovered = await recoverStaleGenerations();
  if (recovered > 0) {
    console.log(`[startup] Marked ${recovered} stale generating project(s) as failed`);
  }
} catch (err) {
  console.warn('[startup] Could not recover stale generations:', err.message);
}

app.listen(env.port, '0.0.0.0', () => {
  console.log(`CodeCanva API running on port ${env.port}`);
});
