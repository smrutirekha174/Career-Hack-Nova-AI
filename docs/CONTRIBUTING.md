# Team Git Workflow (required for grading)

The rubric verifies **individual commits from every member** (GitHub Insights → Contributors). Single-author repos and bulk zip uploads lose marks.

## One-time setup
1. **One member** creates a **public** repo named `<team-name>-ai-resume-coach` and adds the others as collaborators (Settings → Collaborators).
2. **Every member**, on their own machine:
   ```bash
   git config --global user.name  "Your Name"
   git config --global user.email "the-email-on-your-github-account@example.com"
   git config user.name && git config user.email   # verify
   ```
3. The repo creator pushes the skill files and scaffolding first (commit 1). The guidelines require skills before major code:
   ```bash
   git init -b main
   git add .gitignore .env.example server/.env.example client/.env.example skills/ docs/IMPLEMENTATION_PLAN.md README.md
   git commit -m "docs: add SKILL.md, security-review skill and project scaffolding"
   git remote add origin https://github.com/<team>/<repo>.git
   git push -u origin main
   ```

## Splitting the existing code into honest, per-member commits
Each member commits **the modules they own** (see the README roles) from **their own account**, on a feature branch, then opens a Pull Request:
```bash
git checkout -b feat/<area>
git add <your files>
git commit -m "feat(auth): register/login with bcrypt + httpOnly JWT cookie"
git push -u origin feat/<area>
# open a PR on GitHub → a teammate reviews → merge
```
Suggested ownership:
| Member | Paths |
|---|---|
| 1 | `server/package*.json`, `server/src/config`, `server/src/middleware`, `server/src/models`, `server/src/routes`, `server/src/controllers/authController.js`, `server/src/app.js`, `server/src/server.js`, `server/src/utils` |
| 2 | `server/src/services`, `server/src/prompts`, `server/src/schemas`, `server/src/controllers/{resume,interview,history}Controller.js` |
| 3 | `client/` (can be split further: pages vs components) |
| 4 | `server/tests`, `docs/`, `render.yaml`, `client/vercel.json`, README updates, screenshots |

Keep improving after the first push (UI polish, extra tests, README screenshots) so every member has several meaningful commits. **Never commit `.env`.**
