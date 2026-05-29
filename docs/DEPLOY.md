# Deploy CodeCanva (HTTPS)

Deploy **frontend** on Vercel and **backend** on Render. Supabase stays as-is (update redirect URLs).

## 1. Backend — Render

1. Go to [render.com](https://render.com) → **New → Blueprint** (or Web Service).
2. Connect GitHub repo `YagnaMithra2002/CodeCanva`.
3. Render reads `render.yaml` at repo root.
4. Add environment variables (from your local `server/.env`):
   - `CLIENT_URL` — set after Vercel deploy (e.g. `https://codecanva.vercel.app`)
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`
   - `KIMI_API_KEY`
5. Deploy → copy URL: `https://codecanva-api.onrender.com` (name may vary).

Test: `https://YOUR-API.onrender.com/api/health`

## 2. Frontend — Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import `CodeCanva`.
2. **Root Directory:** `client`
3. Framework: Vite (auto-detected)
4. Environment variables (from `client/.env`):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_URL` = your Render backend URL (no trailing slash)
5. Deploy → copy URL: `https://codecanva.vercel.app`

## 3. Link them

1. In **Render**, set `CLIENT_URL` to your Vercel URL → **Redeploy** backend.
2. In **Supabase → Authentication → URL Configuration**:
   - Site URL: your Vercel URL
   - Redirect URLs: `https://your-app.vercel.app/auth/callback`, `/dashboard`, `/reset-password`
3. Enable **Google** and **GitHub** — see **[docs/OAUTH.md](./OAUTH.md)**.

## CLI (optional)

```bash
# Frontend
cd client
npx vercel --prod

# Backend: use Render dashboard with render.yaml
```
