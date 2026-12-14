# Deployment Guide (free tiers)

Order: **MongoDB Atlas → Gemini key → Render (API) → Vercel (client) → connect them → verify in Incognito.**
Everything below needs **your** accounts. Never paste keys into code or commit them.

## 1. MongoDB Atlas
1. https://cloud.mongodb.com → create a free **M0** cluster.
2. **Database Access** → add a database user with a strong password and the role *Read and write to any database* (or readWrite on `resume_coach`).
3. **Network Access** → add `0.0.0.0/0`. Render's free tier has no static IPs, so this is required; the strong password is your protection.
4. **Connect → Drivers** → copy the URI and insert your user/password plus the DB name:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/resume_coach?retryWrites=true&w=majority`

## 2. Gemini API key
1. https://aistudio.google.com/apikey → **Create API key**.
2. Check that the model in `GEMINI_MODEL` is listed for your key (default `gemini-3.5-flash`). If AI calls fail with "model unavailable", set `GEMINI_MODEL` to a Flash model shown in AI Studio.

### Backup LLM (optional, recommended)
If Gemini runs out of free quota or is down, the server automatically retries the same request with a backup LLM.
Any **OpenAI-compatible** API works; the defaults are for Groq.
1. https://console.groq.com/keys → **Create API Key** (free tier, no card).
2. Set `FALLBACK_AI_API_KEY` to that key. The defaults are `FALLBACK_AI_BASE_URL=https://api.groq.com/openai/v1` and `FALLBACK_AI_MODEL=llama-3.3-70b-versatile,openai/gpt-oss-120b,llama-3.1-8b-instant` — a comma-separated list; if a model isn't available for your key, the next one is used. For another provider (e.g. OpenRouter: `https://openrouter.ai/api/v1`) set both variables to match it.
3. After a Gemini quota error the server skips Gemini for 10 minutes (`AI_PRIMARY_COOLDOWN_MS`) and uses the backup directly. Answers from both providers pass the same schema validation.

## 3. Backend on Render
1. Push the repo to GitHub (public, team name).
2. https://render.com → **New → Web Service** → connect the repo. You can also use **New → Blueprint**, which reads `render.yaml`.
3. Settings: **Root Directory** `server` · **Build** `npm ci --omit=dev` · **Start** `npm start` · **Instance** Free · **Health check** `/api/health`.
4. **Environment variables** (dashboard only):
   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `MONGO_URI` | your Atlas URI |
   | `JWT_SECRET` | 48+ random characters |
   | `JWT_EXPIRES_IN` | `1d` |
   | `GEMINI_API_KEY` | your key |
   | `GEMINI_MODEL` | `gemini-3.5-flash` |
   | `FALLBACK_AI_API_KEY` | backup LLM key, e.g. Groq (optional) |
   | `FALLBACK_AI_BASE_URL` | `https://api.groq.com/openai/v1` (optional) |
   | `FALLBACK_AI_MODEL` | `llama-3.3-70b-versatile,openai/gpt-oss-120b,llama-3.1-8b-instant` (optional; tried in order) |
   | `CLIENT_ORIGIN` | your Vercel URL, e.g. `https://team-resume-coach.vercel.app` (no trailing slash; comma-separate several) |
5. Deploy, then open `https://<service>.onrender.com/api/health` and expect `{"success":true,"data":{"status":"ok"}}`.
   The free tier sleeps after inactivity, so the first request can take about 50 seconds.

## 4. Frontend on Vercel
1. Edit `client/vercel.json` and replace `https://YOUR-RENDER-SERVICE.onrender.com` with your real Render URL. Commit and push.
2. https://vercel.com → **Add New Project** → import the repo.
3. **Root Directory** `client` · Framework preset **Vite** · Build `npm run build` · Output `dist`.
4. Environment variables: none needed. Leave `VITE_API_BASE_URL` unset so the app calls `/api` on the same origin and Vercel forwards it to Render.
5. Deploy. Copy the production URL into Render's `CLIENT_ORIGIN` and redeploy Render if you changed it.

**Why the rewrite?** The auth token is an httpOnly cookie. If the browser called `onrender.com` directly from `vercel.app`, the cookie would be third-party, and Incognito, Safari and Brave block those. Proxying `/api` through Vercel keeps the cookie first-party and secure.

## 5. Verify (Incognito window)
- [ ] Landing page loads over HTTPS.
- [ ] Register a new account → you land on the dashboard with its empty state.
- [ ] Resume Analyzer: upload a real PDF → see the preview → Analyze → report appears.
- [ ] Resume Tailor: paste a JD → tailored resume → edit → Export PDF downloads.
- [ ] Mock Interview: 3 questions → answer each → feedback → finish → report.
- [ ] History shows the interview and the reports. Delete one.
- [ ] Log out → visiting `/dashboard` redirects to login.
- [ ] `curl -i https://<service>.onrender.com/api/interviews` returns **401**.
- [ ] In Atlas → Browse Collections → `users`, the password starts with `$2a$10$` / `$2b$10$`.

## 6. GitHub settings
Repo → **Settings → Code security** → enable **Dependabot alerts** and **Secret scanning**.

## Troubleshooting
| Symptom | Fix |
|---|---|
| `503 AI_UNAVAILABLE … not configured` | Neither `GEMINI_API_KEY` nor `FALLBACK_AI_API_KEY` is set on Render |
| `503 … model is unavailable` | Change `GEMINI_MODEL` to a model listed in AI Studio |
| `429 AI_RATE_LIMITED` | Free-tier quota reached on every configured provider; add/check `FALLBACK_AI_API_KEY`, or wait |
| Render log: `Gemini quota/rate limit hit; using the backup LLM` | Expected: Gemini is out of quota and the backup is answering |
| Render log: `backup model "…" is not available at <host>` | The key can't use that model; the next model in `FALLBACK_AI_MODEL` is tried. Check `<host>` is your provider (e.g. `api.groq.com`) |
| Login works locally but not live | `CLIENT_ORIGIN` doesn't exactly match the Vercel URL, or the `vercel.json` rewrite URL is wrong |
| Render logs `MongoServerSelectionError` | Atlas Network Access is missing `0.0.0.0/0`, or the URI password is wrong (URL-encode special characters) |
