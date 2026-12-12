# Architecture

## Request flow
1. The React SPA calls `/api/...` with `withCredentials`. In dev, Vite proxies to `localhost:5000`. In prod, a Vercel rewrite forwards to Render.
2. Express middleware chain: `helmet` → `cors` (allowlist) → `express.json` (200 KB) → `cookieParser` → `sanitize` (strips `$`/`.` keys) → `globalLimiter` → router.
3. Private routers apply `protect`, which verifies the JWT (HS256) from the `rc_token` cookie or a Bearer header and loads the user.
4. `validate(zodSchema)` parses the body and params into `req.valid`. Controllers only ever read `req.valid`.
5. Services hold the business logic. All DB access is scoped by `user: req.user.id`.
6. `aiService.generateJson()` is the only Gemini caller. It uses JSON mode with a `responseJsonSchema`, validates the output with zod, retries once, has a timeout, and maps provider errors to `AI_RATE_LIMITED` / `AI_UNAVAILABLE` / `AI_BAD_RESPONSE` / `AI_TIMEOUT`.
7. `errorMiddleware` returns `{ success:false, error:{ code, message } }` and never sends a stack trace.

## Data model
| Model | Key fields | Notes |
|---|---|---|
| `User` | name, email (unique, lowercase), password (bcrypt, `select:false`) | `toJSON` strips the hash |
| `ResumeAnalysis` | user, kind (`analysis`/`tailor`), fileName, targetRole, company, score, result (validated AI JSON) | Uploaded files are **never stored** |
| `InterviewSession` | user, role, config, questions[{text, category, focus, answer, feedback}], status, finalScore, summary{…, breakdown} | `finalScore` = mean of per-question scores (unanswered = 0), computed by the server, not the AI |

## AI tasks
| Task | Prompt | Schema | Temp | Notes |
|---|---|---|---|---|
| Resume analysis | `prompts/resumeAnalysis.js` | `resumeAnalysis` | 0.3 | Refuses before the AI call if extracted text is < 200 chars |
| Resume tailoring | `prompts/resumeTailor.js` | `resumeTailor` | 0.3 | Truthfulness rules; gaps go to `suggestionsRequiringVerification` |
| Interview questions | `prompts/interviewQuestions.js` | `interviewQuestions` | 0.8 | De-duplicated on the server |
| Answer evaluation | `prompts/answerEvaluation.js` | `answerEvaluation` | 0.3 | `technicalCorrectness` is null when not applicable |
| Final summary | `prompts/interviewSummary.js` | `interviewSummary` | 0.4 | Narrative only; numbers come from the stored feedback |

All user content is wrapped in tags (`<resume>`, `<answer>`, …). Closing-tag sequences inside user text are neutralised, and the system instruction tells the model to treat tag content as data, not instructions (prompt-injection guard).

## API reference
| Method | Path | Auth | Body |
|---|---|---|---|
| POST | /api/auth/register | – | name, email, password |
| POST | /api/auth/login | – | email, password |
| POST | /api/auth/logout | – | – |
| GET | /api/auth/me | ✓ | – |
| POST | /api/resume/parse | ✓ | multipart `resume` (PDF/DOCX ≤ 5 MB) |
| POST | /api/resume/analyze | ✓ AI | resumeText, fileName |
| POST | /api/resume/tailor | ✓ AI | resumeText, jobDescription, targetRole?, company?, fileName? |
| POST | /api/resume/export-pdf | ✓ | content, fileName? → `application/pdf` |
| GET | /api/resume/analyses[?kind=] | ✓ | – |
| GET / DELETE | /api/resume/analyses/:id | ✓ | – |
| GET | /api/interviews | ✓ | – (history list) |
| POST | /api/interviews | ✓ AI | role, jobDescription?, experienceLevel, interviewType, difficulty, questionCount |
| GET / DELETE | /api/interviews/:id | ✓ | – |
| POST | /api/interviews/:id/answers | ✓ AI | questionIndex, answer |
| POST | /api/interviews/:id/complete | ✓ AI | – |
| GET | /api/dashboard | ✓ | – |
| GET | /api/health | – | – |
