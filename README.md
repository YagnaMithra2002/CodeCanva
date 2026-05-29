# CodeCanva

Turn website design images into React + Tailwind component code using Kimi K2.5.

## Project structure

```
codecanva/
├── client/          # React + Vite + Tailwind frontend
├── server/          # Express REST API
├── docs/
│   ├── schema.sql   # Supabase tables + RLS
│   └── SETUP.md     # Detailed setup guide
└── README.md
```

## Prerequisites

- Node.js 18+
- [Supabase](https://supabase.com) project (Auth, PostgreSQL, Storage)
- [Moonshot API key](https://platform.moonshot.ai) for Kimi K2.5

## Quick start

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run `docs/schema.sql` in the SQL Editor.
3. Create a Storage bucket named **`project-images`** (public recommended for image thumbnails).
4. Apply storage policies from the comments at the bottom of `schema.sql`.
5. Enable **Email**, **Google**, and **GitHub** — see **[docs/OAUTH.md](./docs/OAUTH.md)** for OAuth setup.
6. Set Site URL to `http://localhost:5173` and add redirect URLs:
   - `http://localhost:5173/auth/callback`
   - `http://localhost:5173/dashboard`
   - `http://localhost:5173/reset-password`

### 2. Environment variables

**Server** — copy `server/.env.example` to `server/.env`:

```env
PORT=3001
CLIENT_URL=http://localhost:5173
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key
KIMI_API_KEY=your-moonshot-api-key
KIMI_API_BASE_URL=https://api.moonshot.ai/v1
KIMI_MODEL=kimi-k2.5
MAX_FILE_SIZE_MB=10
```

**Client** — copy `client/.env.example` to `client/.env`:

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://localhost:3001
```

### 3. Install and run

```bash
# Terminal 1 — API
cd server
npm install
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm run dev
```

- Frontend: http://localhost:5173  
- API health: http://localhost:3001/api/health  

## Features

| Area | Status |
|------|--------|
| Landing, auth (email + OAuth), password reset | ✅ Implemented |
| Dashboard, upload, project detail + polling | ✅ Implemented |
| Express API + Kimi K2.5 integration | ✅ Implemented (requires API key) |
| ZIP export (Component.jsx, App.jsx, README.md) | ✅ Implemented |
| Supabase RLS schema | ✅ SQL provided |
| Deployment of generated sites | ❌ Out of scope |
| Retry on failed generation | ❌ Out of scope (v1) |

## API routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/projects` | Create project + upload image (multipart) |
| GET | `/api/projects` | List user projects |
| GET | `/api/projects/:id` | Project + generation details |
| POST | `/api/generate/:projectId` | Manually trigger generation |
| GET | `/api/generate/:projectId/code` | Poll generation status + code |
| GET | `/api/generate/:projectId/zip` | Download ZIP |

All project/generate routes require `Authorization: Bearer <supabase_access_token>`.

## Configuration checklist

- [ ] Supabase schema applied
- [ ] Storage bucket `project-images` created
- [ ] OAuth providers configured (Google, GitHub) — [docs/OAUTH.md](./docs/OAUTH.md)
- [ ] `server/.env` filled (especially `SUPABASE_SERVICE_ROLE_KEY`, `KIMI_API_KEY`)
- [ ] `client/.env` filled
- [ ] Moonshot API key with access to `kimi-k2.5` vision model

See [docs/SETUP.md](./docs/SETUP.md) for step-by-step instructions.

## License

MIT — portfolio project.

## Deploying to GitHub

This repo is **source code only**. After cloning:

1. Copy `client/.env.example` → `client/.env` and `server/.env.example` → `server/.env`
2. Add your Supabase and Moonshot keys (never commit `.env` files)
3. Run `npm install` in both `client/` and `server/`
4. Follow [docs/SETUP.md](./docs/SETUP.md)

Live hosting (Vercel + Railway, etc.) is not included in v1 — run locally or deploy manually.
