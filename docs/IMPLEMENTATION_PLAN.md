# Implementation Plan

Sources: `AI_Capstone_Guidelines.md` (authoritative for repo, security, deployment and submission), the Master Build Prompt, and the cohort's Project A guidelines (bcryptjs at cost 10, JWT, and Bearer/route-protection concepts reused here).

## Phase 1: Analysis (done)
- The workspace (`ggs/`) was empty, and there was no existing git repository.
- Mandatory items mapped from the guidelines: public team repo, individual commits, skill files written before code, zero Critical/High issues, a live HTTPS deployment, a README with the live URL, roles and screenshots, and submission by **13 Dec 2026, 11:59 PM IST**.

## Phase 2: Skill files and scaffolding (done first)
`skills/SKILL.md`, `skills/security-review.md`, `.gitignore`, `.env.example` files, README skeleton.

## Phase 3–6: Build
| Area | Deliverable |
|---|---|
| Server core | Express 5, helmet, CORS allowlist, rate limits, sanitize, zod validation, error middleware |
| Auth | register / login / logout / me, bcryptjs cost 10, JWT in an httpOnly cookie |
| AI service | Single Gemini wrapper: JSON mode + response schema, zod validation, one retry, timeout, typed errors |
| Resume | Upload, then parse (pdf-parse / mammoth, magic-byte check), analyze, tailor, export PDF (pdfkit), analysis history |
| Interview | Create (generate questions), answer (evaluate), complete (final report), list / get / delete |
| Dashboard | Aggregated stats built only from the user's real records |
| Client | Landing, Login, Register, Dashboard, Analyzer, Tailor, Interview setup/session/report, History, detail views |

## Phase 7: Testing
Jest + Supertest. DB-backed tests use mongodb-memory-server. The AI is mocked **only inside tests**. `npm audit`, client production build, and a secret grep also run here.

## Phase 8–9: Deployment and documentation
Vercel (client, with `/api/*` rewritten to Render so the auth cookie is first-party), Render (server), MongoDB Atlas. Documents: README, `docs/DEPLOYMENT.md`, `docs/TESTING_REPORT.md`, `docs/SECURITY_AUDIT.md`.

## Suggested team split (one feature branch each, PRs into `main`)
| Member | Branch | Modules |
|---|---|---|
| Member 1 | `feat/auth-backend` | server config, auth, middleware, models |
| Member 2 | `feat/ai-services` | aiService, prompts, schemas, resume and interview services |
| Member 3 | `feat/frontend-ui` | client layouts, pages, components |
| Member 4 | `feat/tests-deploy` | tests, security audit, deployment, README |
