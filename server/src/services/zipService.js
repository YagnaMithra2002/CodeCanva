import archiver from 'archiver';
import { PassThrough } from 'stream';
import {
  buildAppJsx,
  buildReadme,
  extractComponentName,
} from './codeCleaner.js';

export function createProjectZip(componentCode) {
  const componentName = extractComponentName(componentCode);
  const appJsx = buildAppJsx(componentName);
  const readme = buildReadme(componentName);

  return new Promise((resolve, reject) => {
    const archive = archiver('zip', { zlib: { level: 9 } });
    const stream = new PassThrough();
    const chunks = [];

    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
    archive.on('error', reject);

    archive.pipe(stream);
    archive.append(componentCode, { name: 'Component.jsx' });
    archive.append(appJsx, { name: 'App.jsx' });
    archive.append(readme, { name: 'README.md' });
    archive.finalize();
  });
}
