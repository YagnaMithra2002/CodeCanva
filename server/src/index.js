import app from './app.js';
import { env } from './config/env.js';
import fs from 'fs/promises';
import path from 'path';

const tempDir = path.join(process.cwd(), 'temp');

await fs.mkdir(tempDir, { recursive: true });

app.listen(env.port, () => {
  console.log(`CodeCanva API running on http://localhost:${env.port}`);
});
