# CodeCanva Setup Guide

## Supabase setup

### Database

1. Open your Supabase project → **SQL Editor**.
2. Paste and run the full contents of `docs/schema.sql`.
3. Confirm tables: `profiles`, `projects`, `generations`.

### Storage

1. Go to **Storage** → **New bucket**.
2. Name: `project-images`
3. For simplest local dev, set **Public bucket** ON so `image_url` thumbnails work on the dashboard.
4. If you keep the bucket private, you must switch the app to signed URLs (not included in v1 defaults).

Run the storage policy SQL from the bottom of `schema.sql` (uncomment the block).

### Authentication

1. **Authentication → Providers → Email**: enable, confirm email optional/required per your preference.
2. **Google**: enable, add OAuth client ID/secret from Google Cloud Console.
3. **GitHub**: enable, add OAuth app credentials from GitHub Developer Settings.
4. **URL Configuration**:
   - Site URL: `http://localhost:5173`
   - Redirect URLs:
     - `http://localhost:5173/dashboard`
     - `http://localhost:5173/reset-password`
     - `http://localhost:5173/**` (wildcard for dev)

### API keys

From **Project Settings → API**:

| Variable | Where |
|----------|--------|
| `SUPABASE_URL` | Project URL → server + client `.env` |
| `SUPABASE_ANON_KEY` | anon public → client `.env` + server `.env` |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role → **server only** (never expose to client) |

## Kimi K2.5 (Moonshot)

1. Sign up at https://platform.moonshot.ai
2. Create an API key.
3. Add to `server/.env`:

```env
KIMI_API_KEY=sk-...
KIMI_API_BASE_URL=https://api.moonshot.ai/v1
KIMI_MODEL=kimi-k2.5
```

The server sends your uploaded image as base64 with a strict system prompt and stores **only cleaned** component code.

## Running locally

```bash
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| 401 on API calls | Sign in again; check token in Network tab |
| Storage upload fails | Bucket name must be `project-images`; check service role key |
| Kimi errors | Verify API key, model name, and billing/credits |
| OAuth redirect error | Add exact redirect URL in Supabase + provider console |
| Images not showing | Use public bucket or implement signed URLs |

## Production notes

- Set `CLIENT_URL` to your production frontend origin.
- Restrict CORS in `server/src/app.js` to your domain.
- Never commit `.env` files.
- Rotate service role key if leaked.
