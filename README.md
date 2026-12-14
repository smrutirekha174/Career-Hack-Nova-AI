# CareerPilot AI: AI Resume Tailor & Mock Interview Coach

> Cohort 1: USBM <> Mohs10 · Final AI Capstone Project

## Overview
**Problem statement.** Students and early-career job seekers send the same generic resume to every job and rarely get realistic interview practice or honest feedback. ATS filters reject resumes that lack the job's keywords, and generic "AI resume builders" often **fabricate** experience. That is dishonest and risky.

**Target users.** Students, freshers and junior professionals preparing for placements and job applications.

**Key AI features (real Google Gemini integration, no mock data):**
| Feature | What it does |
|---|---|
| **Resume Analyzer** | You upload a PDF or DOCX. The server extracts the text and you get a scored report: ATS compatibility, structure, skills, experience, education, formatting, missing information, weak bullet points with rewrites, and prioritized recommendations. |
| **Resume Tailor** | You give a resume and a job description. You get a job match score, matched and missing keywords, a tailored resume you can edit, the key changes made, and an **ATS-friendly PDF export**. A strict guardrail means the AI **never invents** experience, degrees, skills, dates or employers. Gaps are listed separately under "Needs your verification". |
| **Mock Interview Coach** | Choose HR, Technical, Behavioral or Mixed · Fresher to Experienced · Easy, Medium or Hard · 3–10 questions. Questions appear one at a time and the AI evaluates each answer for relevance, clarity, technical correctness and communication. It lists missing points and gives an improved version of *your* answer. The final report covers readiness, strengths, weaknesses, topics to study and a breakdown. |
| **History & Dashboard** | Every analysis and interview is saved to your account. You can compare attempts (trend charts, score changes) and delete your own data. The dashboard is built only from your real records. |


## Live Application

**Frontend Application:** [CareerPilot AI](https://careerhacknovaai.vercel.app)

**Backend API:** [CareerPilot AI Backend](https://project-yww2.onrender.com)

**API Health Check:** [Check Backend Health](https://project-yww2.onrender.com/api/health)

### Deployment Information
- Frontend Hosting: Vercel
- Backend Hosting: Render
- Database: MongoDB Atlas
- AI Integration: Google Gemini

**Deployment Status:** Deployed.

## Team Members & Roles
| Full Name | GitHub Handle | Modules Built |
|---|---|---|
| `Priyanka Rout` | `@prout0641- coder` | Server setup, auth (bcrypt/JWT/cookies), middleware, models |
| `Smruti Rekha Nayak` | `@smrutirekha174` | AI service, prompts, output schemas, resume & interview services |
| `Subhalaxmi Panda` | `@subhalaxmi2703` | React UI: layouts, design system, all pages |
| `Sunita Sahoo` | `@sunitasahoo2004` | Tests, security audit, deployment, documentation |

*(Each member must push their own commits from their personal GitHub account. See [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md).)*

## Tech Stack & Architecture
- **Frontend:** React 19 + Vite, Tailwind CSS v4, React Router, Axios, lucide-react (deployed on **Vercel**)
- **Backend:** Node.js + Express 5 REST API, helmet, CORS allowlist, express-rate-limit, zod validation (deployed on **Render**)
- **Database:** MongoDB Atlas + Mongoose
- **Auth:** bcryptjs (cost 10) + JWT stored in an **httpOnly, Secure, SameSite=Lax cookie** (never in localStorage)
- **AI API / Model:** Google Gemini via `@google/genai`. The model is set by `GEMINI_MODEL` (default `gemini-3.5-flash`). It runs in JSON mode with a response schema, and every response is validated with zod.
- **Backup LLM:** if Gemini fails or runs out of quota, the same request goes to any OpenAI-compatible API (default: Groq, `llama-3.3-70b-versatile`), set with `FALLBACK_AI_API_KEY` / `FALLBACK_AI_BASE_URL` / `FALLBACK_AI_MODEL`. Its answers pass the same zod validation.
- **Parsing / export:** `pdf-parse` (PDF), `mammoth` (DOCX), `pdfkit` (PDF export)

```
 Browser (React SPA on Vercel)
    │  same-origin  /api/*   (Vercel rewrite → Render, so the auth cookie stays first-party)
    ▼
 Express API (Render) ── helmet · CORS · rate limits · sanitize · zod · protect(JWT cookie)
    ├── /api/auth        register · login · logout · me
    ├── /api/resume      parse (multer memory + magic bytes) · analyze · tailor · export-pdf · analyses CRUD
    ├── /api/interviews  create · answer · complete · list · get · delete
    └── /api/dashboard   aggregates the user's own records
          │
          ├── services/aiService.js ──► Google Gemini (JSON schema → zod validation → 1 retry → typed errors)
          └── Mongoose ──► MongoDB Atlas (User · ResumeAnalysis · InterviewSession, all owner-scoped)
```
See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

## AI-Assisted Development & Skill Files
The project was built with AI coding assistants (Claude Code) guided by structured Skill files. The files were written **before** the application code and committed first:
- **[skills/SKILL.md](skills/SKILL.md)** covers project context, architecture and folder conventions, API and error conventions, AI prompt structure, output schemas, truthfulness guardrails, security rules enforced before any feature is "done", testing and dependency rules, and UI rules.
- **[skills/security-review.md](skills/security-review.md)** is the audit checklist: secret scanning, authN/authZ, upload validation, sanitization, dependency audit, AI output validation, env and deployment checks.

How the skills shaped the code:
- Separate prompt modules (`server/src/prompts/*`), a single AI gateway (`aiService.js`) and zod output schemas (`schemas/aiSchemas.js`) all follow SKILL.md §3.
- Owner-scoped queries, magic-byte upload checks, and no stack traces in errors follow SKILL.md §4.
- The test suite and the reports in `docs/` follow SKILL.md §5 and security-review.md.

## Local Setup
**Prerequisites:** Node.js 20+ (22 LTS recommended), a MongoDB Atlas cluster (free M0) or local MongoDB, and a Gemini API key from https://aistudio.google.com/apikey

```bash
git clone https://github.com/smrutirekha174/project.git
cd project
# 1) API
cd server
npm install
copy .env.example .env        # macOS/Linux: cp .env.example .env
# edit server/.env → MONGO_URI, JWT_SECRET (32+ chars), GEMINI_API_KEY, CLIENT_ORIGIN=http://localhost:5173
npm run dev                   # http://localhost:5000/api/health

# 2) Client (new terminal)
cd client
npm install
npm run dev                   # http://localhost:5173 (Vite proxies /api to :5000)
```
Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

**Tests:** `cd server && npm test` runs all suites. The DB tests download a MongoDB binary on first run. `npm run test:unit` runs only the tests that need no database.

**Deployment:** see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Screenshots
*Add 2–3 screenshots of the **live** app to `docs/screenshots/` and link them here:*
- `docs/screenshots/dashboard.png`
- `docs/screenshots/resume-analysis.png`
- `docs/screenshots/mock-interview.png`

## Security
Zero Critical/High findings are targeted. See [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) and [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md).
Summary: no secrets in the repo (`.env` is git-ignored), every AI call is server-side, bcrypt hashing, httpOnly JWT cookie, owner-scoped data access, zod validation, NoSQL-operator stripping, upload type, size and magic-byte checks, rate limits (global, auth and AI), helmet headers, CORS allowlist, and generic error messages with no stack traces.

## License
MIT. This is an academic capstone project.
sunita sahoo mobile responsiveness