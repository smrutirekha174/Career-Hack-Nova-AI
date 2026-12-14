# security-review.md — Security Audit Skill

> This is a specialized skill for AI assistants and reviewers. Run the whole checklist before merging a feature PR and again before every deployment. Record the results in `docs/SECURITY_AUDIT.md`. **Never mark an item as passed unless you actually performed the check.** Write "not run", plus the reason, otherwise.

Severity guide: **Critical** = secret leak, auth bypass, or reading/deleting another user's data · **High** = injection, XSS, unrestricted upload, missing rate limit on auth/AI · **Medium** = verbose errors, weak headers · **Low** = hygiene.
The capstone requires **zero Critical and zero High** findings.

---

## 1. Secret scanning
- [ ] `git ls-files | grep -E "(^|/)\.env$"` returns nothing.
- [ ] `.gitignore` contains `.env`, `node_modules/`, `__pycache__/`, `dist/`.
- [ ] `.env.example` files contain placeholders only.
- [ ] Grep the source and git history:
  ```bash
  git grep -nE "AIza[0-9A-Za-z_-]{20,}|mongodb\+srv://[^<\s]+:[^<\s]+@|sk-[A-Za-z0-9]{20,}|JWT_SECRET\s*=\s*[^<\s]"
  git log -p | grep -nE "AIza[0-9A-Za-z_-]{20,}|mongodb\+srv://[^<\s]+:[^<\s]+@"
  ```
- [ ] GitHub → Settings → Code security: **Secret scanning** and **Dependabot alerts** are enabled.
- [ ] If a key was ever committed, **rotate it**. Deleting the commit is not enough.

## 2. Authentication checks
- [ ] Passwords are hashed with bcryptjs at cost ≥ 10 (`$2a$10$` / `$2b$10$` in Atlas).
- [ ] `password` uses `select: false` and is removed in `toJSON`.
- [ ] The login error message is the same for an unknown email and a wrong password (no account enumeration).
- [ ] The JWT is signed with `JWT_SECRET` (≥ 32 random chars) and has an expiry.
- [ ] The cookie is `httpOnly`, `secure` in production, `sameSite=lax`, `path=/`.
- [ ] Logout clears the cookie.
- [ ] Password policy: 8–128 chars with at least one letter and one digit.

## 3. Authorization checks
- [ ] Every route in `resumeRoutes`, `interviewRoutes` and `dashboardRoutes` uses `protect`.
- [ ] Every DB read, update or delete on private models filters by `user: req.user.id`.
- [ ] Test: user B requesting user A's `/api/interviews/:id` gets **404**, and DELETE does nothing.
- [ ] Invalid ObjectIds return 400 and don't throw a CastError stack.

## 4. File upload validation
- [ ] multer uses `memoryStorage`, a 5 MB limit, and exactly one file.
- [ ] Extension is `.pdf`/`.docx`, MIME type is in the allowlist, and magic bytes match.
- [ ] Empty, corrupt, encrypted or image-only PDFs return 422 with a helpful message and **no** AI call.
- [ ] Files are never written to disk or stored in the DB.

## 5. Input sanitization
- [ ] zod schemas cover every body, param and query.
- [ ] The `sanitize` middleware removes `$`-prefixed and dotted keys.
- [ ] No `dangerouslySetInnerHTML`, `eval` or `new Function` in the client or server (`git grep`).
- [ ] Text length limits apply to the resume, JD and answers.

## 6. Dependency auditing
```bash
cd server && npm audit --omit=dev
cd client && npm audit --omit=dev
```
- [ ] 0 critical and 0 high. Paste the summary into `docs/SECURITY_AUDIT.md`.

## 7. API security
- [ ] `helmet()` is enabled.
- [ ] CORS allowlist comes from `CLIENT_ORIGIN`. No `*` with credentials.
- [ ] Rate limits: global `/api`, `/api/auth` (stricter), AI endpoints (per user).
- [ ] The JSON body limit is ≤ 1 MB.
- [ ] `app.disable('x-powered-by')` (Helmet does this).
- [ ] The error handler never returns `err.stack` and the 500 message is generic.
- [ ] `trust proxy` is set to `1` on Render so rate limiting sees real IPs.

## 8. AI output validation
- [ ] Every Gemini call uses JSON mode plus a response schema.
- [ ] Every response is validated with zod before use and retried once on failure.
- [ ] Scores are clamped to 0–100 integers.
- [ ] Prompts wrap user content in tags and include the injection guard.
- [ ] Tailoring output is checked by a human in the UI ("Needs your verification" section).
- [ ] No mocked AI responses outside `tests/`.

## 9. Environment variable verification
- [ ] `config/env.js` refuses to start in production without `MONGO_URI`, `JWT_SECRET` (≥ 32 chars), an AI key (`GEMINI_API_KEY` or `FALLBACK_AI_API_KEY`) and `CLIENT_ORIGIN`.
- [ ] Render env vars are set in the dashboard, not in the repo.
- [ ] `client/vercel.json` rewrite destination points to the real Render URL (a public URL, not a secret).

## 10. Deployment security checks
- [ ] Both URLs are HTTPS.
- [ ] The Atlas network access list and DB user have the least privilege needed (readWrite on one DB).
- [ ] `NODE_ENV=production` on Render.
- [ ] Open the live URL in an **Incognito** window and check register, login, every feature, logout, and that `/api/resume/analyses` returns 401 after logout.
- [ ] `curl -i https://<backend>/api/interviews` without a cookie returns 401.
