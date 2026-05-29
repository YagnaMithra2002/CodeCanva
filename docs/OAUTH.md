# Google & GitHub OAuth Setup

CodeCanva uses **Supabase Auth** for OAuth. The app UI is ready; you must enable providers in Supabase and register OAuth apps with Google and GitHub.

After setup, users click **Continue with Google** or **Continue with GitHub** → redirect to provider → return to `/auth/callback` → dashboard.

---

## Step 0 — Supabase redirect URLs

In **Supabase Dashboard → Authentication → URL Configuration**:

| Setting | Local dev | Production (Vercel) |
|---------|-----------|---------------------|
| **Site URL** | `http://localhost:5173` | `https://client-beta-two-46.vercel.app` |
| **Redirect URLs** | See list below | See list below |

Add **all** of these redirect URLs:

```
http://localhost:5173/auth/callback
http://localhost:5173/dashboard
http://localhost:5173/reset-password
https://client-beta-two-46.vercel.app/auth/callback
https://client-beta-two-46.vercel.app/dashboard
https://client-beta-two-46.vercel.app/reset-password
```

Replace the Vercel URL if your deployment uses a different domain.

Copy your **Supabase callback URL** (you need it for Google and GitHub):

```
https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback
```

Find it in **Authentication → Providers → Google** (shown at the top when configuring).

---

## Step 1 — Google OAuth

### 1. Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create or select a project
3. **APIs & Services → OAuth consent screen**
   - User type: **External**
   - App name: `CodeCanva`
   - User support email: your email
   - Authorized domains: `supabase.co` (and your Vercel domain if you want)
   - Save
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID**
   - Application type: **Web application**
   - Name: `CodeCanva`
   - **Authorized JavaScript origins:**
     - `http://localhost:5173`
     - `https://client-beta-two-46.vercel.app`
   - **Authorized redirect URIs:**
     - `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
5. Copy **Client ID** and **Client secret**

### 2. Supabase

1. **Authentication → Providers → Google**
2. Enable Google
3. Paste Client ID and Client secret
4. Save

---

## Step 2 — GitHub OAuth

### 1. GitHub Developer Settings

1. Go to [GitHub → Settings → Developer settings → OAuth Apps](https://github.com/settings/developers)
2. **New OAuth App**
   - Application name: `CodeCanva`
   - Homepage URL: `https://client-beta-two-46.vercel.app` (or `http://localhost:5173` for dev)
   - **Authorization callback URL:**
     - `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
3. Register → copy **Client ID**
4. Generate a **Client secret**

### 2. Supabase

1. **Authentication → Providers → GitHub**
2. Enable GitHub
3. Paste Client ID and Client secret
4. Save

---

## Step 3 — Update profile trigger (optional)

OAuth users get name/avatar from provider metadata. If you already ran `schema.sql`, run this in the SQL Editor to improve profile creation:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ),
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'avatar_url',
      NEW.raw_user_meta_data->>'picture'
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## Step 4 — Test

### Local

```bash
cd client && npm run dev
```

1. Open http://localhost:5173/auth
2. Click **Continue with Google** or **Continue with GitHub**
3. You should land on `/auth/callback` briefly, then `/dashboard`

### Production

1. Deploy client to Vercel (if not already)
2. Confirm Supabase redirect URLs include your Vercel `/auth/callback` URL
3. Test the same flow on the live site

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `redirect_uri_mismatch` (Google) | Redirect URI in Google Console must be exactly `https://YOUR-REF.supabase.co/auth/v1/callback` |
| `redirect_uri is not associated` (GitHub) | Same — callback URL must be the Supabase URL, not your app URL |
| `OAuth redirect error` in app | Add `/auth/callback` to Supabase redirect URLs |
| Button does nothing | Check browser console; verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` on Vercel |
| Stuck on "Completing sign in…" | Redirect URL missing from Supabase; or provider not enabled |
| User created but no profile | Re-run the profile trigger SQL above |

---

## How it works in code

| File | Role |
|------|------|
| `client/src/components/OAuthButtons.jsx` | Starts OAuth flow |
| `client/src/pages/AuthCallbackPage.jsx` | Handles return from provider |
| `client/src/lib/supabase.js` | PKCE session detection |
| `docs/schema.sql` | Auto-creates profile on first sign-in |

No backend changes are required — OAuth is handled entirely by Supabase and the React client.
