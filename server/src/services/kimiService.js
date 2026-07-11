import fs from 'fs/promises';
import { env } from '../config/env.js';

const SYSTEM_PROMPT = `You are an expert frontend developer. Analyze the uploaded website/UI design image and generate ONLY a single React functional component using Tailwind CSS utility classes.

Rules:
- Output ONLY valid JSX component code. No explanations, no markdown, no code fences.
- Use Tailwind CSS exclusively for styling. No inline style objects unless absolutely necessary.
- No backend code, no API routes, no database logic.
- Use semantic HTML and accessible patterns where visible in the design.
- Make the layout responsive (mobile-first with sm/md/lg breakpoints).
- Match the layout width shown in the design image. If the screenshot shows a wide desktop layout with horizontal navigation, build that desktop layout by default. Do not use a mobile hamburger menu unless the design image clearly shows one.
- Use placeholder images via https://placehold.co or descriptive alt text when needed.
- Export the component as default export.
- Name the main component GeneratedComponent unless the design suggests a better name.
- Keep the code readable, modular, and reusable.
- Do not wrap output in markdown code blocks.
- Use plain JavaScript JSX only. No TypeScript, no type annotations, no "as Type" casts.`;

const USER_PROMPT = `Convert this UI design image into a production-ready React component with Tailwind CSS. Return only the component source code.`;

export async function generateCodeFromImage(imagePath, mimeType = 'image/png') {
  if (!env.kimiApiKey) {
    throw new Error('KIMI_API_KEY is not configured. Add your Moonshot API key to server/.env');
  }

  const buffer = await fs.readFile(imagePath);
  const base64 = buffer.toString('base64');
  const dataUrl = `data:${mimeType};base64,${base64}`;

  const response = await fetch(`${env.kimiApiBaseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.kimiApiKey}`,
    },
    body: JSON.stringify({
      model: env.kimiModel,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: dataUrl } },
            { type: 'text', text: USER_PROMPT },
          ],
        },
      ],
      max_tokens: 8192,
      temperature: 0.6,
      thinking: { type: 'disabled' },
    }),
    signal: AbortSignal.timeout(120_000),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Kimi API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Kimi API returned empty content');
  }

  return content;
}
