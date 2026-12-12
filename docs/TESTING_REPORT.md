# Testing Report

Tools: **Jest 30 + Supertest 7**, **mongodb-memory-server** for DB-backed tests, and the **Vite** production build plus **oxlint** for the client.
The AI service is mocked **only inside `server/tests/`**. The application itself has no fake AI responses.

## Results from the build environment (12 Dec 2026)
| Check | Command | Result |
|---|---|---|
| Unit + HTTP tests (no DB) | `cd server && npm run test:unit` | ✅ **50 passed, 0 failed** (4 suites) |
| DB integration tests | `cd server && npm test` | ⚠️ **Not run in the build environment.** Its network blocked the MongoDB binary download (`fastdl.mongodb.org`), so the 24 integration tests could not start there. **Run `npm test` on a team machine and paste the result below.** |
| Client production build | `cd client && npm run build` | ✅ Built successfully (≈418 KB JS / 130 KB gzipped) |
| Client lint | `cd client && npm run lint` | ✅ 0 warnings, 0 errors |
| UI render check | Headless Chromium on the production build at 1440 px and 390 px (landing, register, dashboard, analysis report, interview, setup, history) | ✅ Pages rendered with **no console errors**. Authenticated pages were checked against stubbed API responses for layout only. |
| Live Gemini calls | – | ⚠️ **Not run.** No API key was available in the build environment. Verify locally with your key (checklist below). |
| Deployed app (Incognito) | – | ⏳ Pending deployment. See DEPLOYMENT.md §5. |

### Suites
| File | Tests | Covers |
|---|---|---|
| `unit.validation.test.js` | 12 | Register/login/interview/answer/id schemas, NoSQL-operator rejection, sanitize middleware (`$`/dotted/`__proto__` keys) |
| `unit.files.test.js` | 9 | Real PDF and DOCX text extraction, extension/content mismatch → 415, empty file → 400, image-like/short PDF → 422 (no AI call), corrupted PDF → 422, magic bytes, PDF export round-trip |
| `unit.ai.test.js` | 10 | JSON mode + schema sent, score clamping, technicalCorrectness nulling, retry-once, AI_BAD_RESPONSE after 2 failures (no fake fallback), 429 → AI_RATE_LIMITED, 5xx → AI_UNAVAILABLE without leaking details, blocked prompt, fenced JSON, prompt-injection fencing + truthfulness rule |
| `api.noauth.test.js` | 19 | All 10 private endpoints → 401 without a session, forged and `alg=none` tokens → 401, validation 400 with details, operator injection on login → 400, malformed JSON without a stack trace, 404 JSON, helmet headers, CORS allow/deny, logout clears the cookie |
| `api.integration.test.js` | 24 | **Registration**, **password hashing** (`$2a$10$`/`$2b$10$` in DB), **duplicate email** 409, **login**, **invalid credentials** (same message for unknown email), logout, **resume upload/parse**, **invalid upload** 415, oversized upload 413, **analysis** stored, short text rejected before AI, **AI error handling** (nothing stored), **tailoring**, **PDF export**, **data ownership** (Bob gets 404 on Alice's record and cannot delete it), **interview generation**, **answer evaluation**, AI failure keeps the question unanswered, cross-user answer/complete/delete blocked, completion score computed from real per-question scores, completed interview rejects answers, **history** list, dashboard real data and empty state, delete |

## To run on your machine
```bash
cd server
npm install
npm test           # all 74 tests (first run downloads MongoDB ~600 MB)
npm run test:unit  # 50 tests, no DB needed
```
Result on team machine: `<paste "Tests: X passed, Y total" here>`

## Manual end-to-end checklist (with a real Gemini key)
- [ ] Analyze a real resume: the report references actual content from it
- [ ] Upload a scanned/image PDF: you get a helpful 422 and **no** score
- [ ] Tailor against a JD that asks for a skill you don't have: it appears under *Needs your verification*, **not** in the resume
- [ ] Interview: an off-topic answer gets a low score and specific feedback
- [ ] Disconnect Wi-Fi and submit an answer: an error is shown, the answer text is still in the box, and Retry works
- [ ] Mobile width (≈390 px): sidebar drawer, forms and reports are usable
