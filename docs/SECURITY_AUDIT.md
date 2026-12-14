# Security Audit Report

Performed with [`skills/security-review.md`](../skills/security-review.md) on **12 Dec 2026** in the build environment.
Status key: ✅ verified · ⏳ must be done by the team (needs your accounts or the deployed app) · ➖ not applicable yet

## Summary
| Severity | Open findings |
|---|---|
| Critical | **0** |
| High | **0** |
| Moderate | 19 in **dev-only** test tooling (Jest's transitive `glob`/`minimatch`). These are not shipped to production. |

## 1. Secret scanning
| Check | Result |
|---|---|
| Regex scan of the repo for Gemini keys (`AIza…`), Mongo URIs with credentials, `sk-…` | ✅ No matches |
| No `.env` files present; `.gitignore` covers `.env`, `.env.*`, `node_modules/`, `__pycache__/`, `dist/` | ✅ |
| `.env.example` files hold placeholders only | ✅ |
| Git history scan (`git log -p \| grep …`) | ⏳ Run after your first commits (no git history exists yet) |
| GitHub Secret scanning + Dependabot enabled | ⏳ Repo Settings → Code security |

## 2. Authentication
| Check | Result |
|---|---|
| bcryptjs cost 10 (`SALT_ROUNDS = 10`), `password` uses `select:false` and is stripped in `toJSON` | ✅ Code review; DB-level assertion is in the integration suite (⏳ run on a team machine) |
| Generic "Invalid email or password" plus a dummy bcrypt compare for unknown emails (no enumeration or timing leak) | ✅ |
| JWT HS256 only (`algorithms:['HS256']`), expiry via `JWT_EXPIRES_IN`, secret must be ≥ 32 chars or the server refuses to start in prod | ✅ Tested (forged and `alg=none` → 401) |
| Cookie is `httpOnly`, `secure` (prod), `sameSite=lax`, `path=/`; logout clears it | ✅ Tested |
| Token is never stored in localStorage | ✅ |

## 3. Authorization
| Check | Result |
|---|---|
| `protect` on every resume, interview and dashboard route | ✅ 10 endpoints tested → 401 |
| Every query filtered by `{ _id, user: req.user.id }`; no `findById` on owned data | ✅ Code review |
| Cross-user read, answer, complete and delete → 404 | ⏳ Test written (integration suite); run `npm test` on a team machine to confirm |
| Invalid ObjectId → 400 | ✅ |

## 4. File uploads
| Check | Result |
|---|---|
| multer `memoryStorage`, 5 MB, 1 file, field allowlist | ✅ |
| Extension, MIME **and** magic bytes (`%PDF-`, `PK\x03\x04`) | ✅ Tested |
| Empty, short-text, corrupted or encrypted files → 4xx, **no AI call, no fake score** | ✅ Tested |
| Files never written to disk or the DB; parse timeout of 15 s | ✅ |

## 5. Input sanitization / XSS / injection
| Check | Result |
|---|---|
| zod on every body and param; length caps (resume 20k, JD 10k, answer 4k) | ✅ |
| `sanitize` middleware strips `$`, dotted and `__proto__` keys; Mongoose `sanitizeFilter` on | ✅ Tested |
| No `dangerouslySetInnerHTML`, `eval` or `new Function` in client or server | ✅ grep |
| AI text rendered as plain React text | ✅ |
| No shell/child_process usage (no command-injection surface) | ✅ |

## 6. Dependency audit (`npm audit --omit=dev`)
| Package | Critical | High | Moderate | Low |
|---|---|---|---|---|
| server (prod deps) | 0 | 0 | 0 | 0 |
| client (all deps) | 0 | 0 | 0 | 0 |
| server dev deps (jest chain) | 0 | 0 | 19 | 0 |
✅ Re-run before deploying: `npm audit --omit=dev` in both folders.

## 7. API security
| Check | Result |
|---|---|
| helmet (CSP, nosniff, frameguard, HSTS); `x-powered-by` removed | ✅ Tested |
| CORS allowlist from `CLIENT_ORIGIN`, `credentials:true`, no wildcard (prod refuses `*`) | ✅ Tested allow and deny |
| Rate limits: global 300/15 min/IP, auth 20/15 min/IP, AI 20/15 min/user | ✅ Configured |
| JSON body ≤ 200 KB | ✅ |
| Error handler never returns `err.stack`; 500 is generic | ✅ Tested |
| `trust proxy = 1` for correct client IPs behind Render/Vercel | ✅ |

## 8. AI output validation
| Check | Result |
|---|---|
| JSON mode + `responseJsonSchema` on every call | ✅ Tested |
| zod validation, score clamping, one retry, then `AI_BAD_RESPONSE` (no fake output) | ✅ Tested |
| User content fenced in tags, closing tags neutralised, injection guard in the system prompt | ✅ Tested |
| Tailoring truthfulness rules; unverified additions isolated in the UI | ✅ Prompt and UI |
| `maxOutputTokens`, 60 s timeout, per-user AI rate limit | ✅ |

## 9. Environment variables
| Check | Result |
|---|---|
| `config/env.js` validates `MONGO_URI`, `JWT_SECRET` length, an AI key — `GEMINI_API_KEY` or `FALLBACK_AI_API_KEY` (at least one required in prod), `CLIENT_ORIGIN` | ✅ Verified: the server refuses to start without them |
| Render/Vercel variables set in dashboards only | ⏳ |

## 10. Deployment checks
| Check | Result |
|---|---|
| HTTPS on both URLs | ⏳ (Vercel and Render provide HTTPS by default) |
| Atlas least-privilege DB user | ⏳ |
| Incognito end-to-end test, `curl` of a private endpoint → 401 | ⏳ |

> Items marked ⏳ require your accounts or the live deployment. Tick them off here once they are done. Don't mark them as passed before then.
