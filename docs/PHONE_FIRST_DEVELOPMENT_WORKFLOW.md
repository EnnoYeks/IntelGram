# IntelGram Phone-First Development Workflow

**Repository:** `EnnoYeks/IntelGram`  
**Working mode:** phone-first, milestone-based independent review  
**Owner:** Enno Yeks

## 1. Operating model

The founder works primarily from an Android phone/tablet. Do not make a local terminal, desktop IDE, or manual file editing a requirement for routine tasks.

Use:
- **GitHub mobile/web:** inspect issues, commits, branches, pull requests, CI results and approve/merge reviewed PRs.
- **A repository coding agent (Codex where available):** implement one scoped task in a feature branch, run commands in its own development environment, and open a PR.
- **ChatGPT:** maintain product context, define tasks and acceptance criteria, inspect diffs, coordinate milestones and explain results.
- **GitHub Actions:** run repeatable checks automatically.
- **Independent reviewer:** review the whole milestone, not every tiny PR. Use a different model/tool or human reviewer where available.

Tool availability depends on account access. If a coding agent is unavailable, use GitHub edits for small documentation changes or a connected coding environment; do not pretend a phone-only chat can execute a full local build.

## 2. One source of truth

- Repository: `EnnoYeks/IntelGram`.
- Product order: `.agents/skills/intelgram-build/SKILL.md`.
- Scope: `.agents/skills/one-town-ship/SKILL.md`.
- Database/auth: `.agents/skills/intelgram-supabase/SKILL.md`.
- Screen rules: `.agents/skills/intelgram-screen/SKILL.md`.
- Product plan: `docs/MASTER_EXECUTION_PLAN.md` when merged.
- Current milestone and acceptance evidence: the milestone issue and its linked PRs.

If a roadmap document conflicts with the build skill, the build skill controls the implementation order. Do not silently broaden the first-town product.

## 3. Task cycle from a phone

1. Open the current milestone issue in GitHub.
2. Copy the task prompt from the issue into the coding agent.
3. Ask the agent to work only on the named task and branch from current `main`.
4. Agent inspects the relevant existing files before editing.
5. Agent implements the smallest complete change and adds tests.
6. Agent runs the relevant commands in its environment.
7. Agent opens a PR and reports changed files, commands, outcomes and limitations.
8. Review the PR summary and CI checks on GitHub mobile.
9. Merge only when the PR is within the current milestone and its required checks pass.
10. Move to the next task only after the previous task is merged or explicitly blocked.

Never ask an agent to implement several unrelated milestones in one prompt. Never let two agents edit the same branch concurrently.

## 4. Coding-agent task prompt

Copy and adapt this prompt for each task:

> Work only in `EnnoYeks/IntelGram`. Read `AGENTS.md` and the required IntelGram skills before editing. Follow the exact next unfinished step in `.agents/skills/intelgram-build/SKILL.md`; do not skip ahead or add out-of-scope features. Inspect the existing implementation first and preserve working behaviour. Create a new branch from current `main`. Implement only: [TASK]. Acceptance criteria: [CRITERIA]. Add or update focused tests. Run the relevant checks available in your environment and report the exact commands and results. Do not claim tests passed if they were not run. Do not expose, request, commit or print secrets. Do not apply a migration that the live database already has. Open a PR with a concise summary, test evidence, screenshots for UI changes, and any blocked items. Do not merge.

## 5. Milestone review model

Independent review happens at the end of each milestone, not on every small PR.

At milestone close:
1. Freeze new feature work briefly.
2. Collect every PR merged into the milestone and its CI results.
3. Have an independent reviewer inspect the complete diff from the milestone's starting commit to its ending commit.
4. Review architecture, data model, authorisation/RLS, privacy, error handling, accessibility, mobile usability, performance, tests and scope discipline.
5. Run the full quality gate.
6. Fix all critical/high findings before marking the milestone complete.
7. Record medium/low findings with owners and a planned milestone.
8. Founder checks the real user journey on a phone.
9. Publish a milestone report with evidence and a go/no-go decision.

A review is not a rubber stamp. If the reviewer finds a serious flaw, the milestone remains open.

## 6. Quality gates

Run in the coding agent's repository environment or CI:

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm test:db
pnpm build
```

Only run commands that are configured and supported by the current repository. If a lockfile or script is missing, fix the reproducibility gap before claiming a frozen install or full gate. Mark each result:
- **VERIFIED** — command/test ran and passed.
- **FAILED** — command/test ran and failed.
- **BLOCKED** — external dependency or setup prevents the check.
- **NOT RUN** — not attempted.

CI passing is necessary but not sufficient. Database security, payment reconciliation, map privacy and real mobile usability need dedicated tests.

## 7. Phone-friendly review checklist

Before approving a PR, the founder should be able to answer:
- Does this PR belong to the current milestone?
- Does its description explain what changed?
- Are screenshots or a short recording attached for visible UI changes?
- Are CI checks green?
- Are any database migrations new, and are they safe to apply exactly once?
- Are any credentials or personal data exposed?
- Does the agent clearly state what was not tested?
- Is the PR small enough to understand?

If anything is unclear, ask for a simpler explanation or a revised PR. Do not merge based only on a green checkmark.

## 8. Security and account boundaries

- Secrets belong only in local secret stores or encrypted deployment environment variables.
- Never paste service-role, R2 secret, MTN, or other private keys into chat or GitHub issues.
- A coding agent must not access production secrets unless the task genuinely requires it and access is appropriately scoped.
- Do not use production customer data in tests.
- Database migrations must be reviewed against the actual migration history before application.
- Production MTN contracts, KYC and live merchant approvals require an appropriately authorised adult account holder.

## 9. Milestone report format

Every milestone close-out must include:

| Field | Required report |
|---|---|
| Milestone | ID and objective |
| Delivered | Features and PR links |
| Verification | Exact commands, CI links and manual test evidence |
| Security review | Findings and resolutions |
| Independent review | Reviewer and findings |
| Blockers | Credentials, decisions or external dependencies |
| Remaining work | Deferred items |
| Decision | PASS, HOLD or REWORK |

## 10. First execution order

Follow the repository build skill, not the broad long-term company roadmap:

1. Reconcile and commit the applications insert-column migration if missing from `main`; do not reapply it to the live database if already present there.
2. Implement email/password trader sign-up.
3. Fix logged-out publishing behaviour.
4. Implement required product photo upload.
5. Build the home feed.
6. Pause for the first-town founder market walk.
7. Only after validation, continue to live pins/map, private threads, SMS, business approval and shop checkout.

The founder's phone is the primary acceptance device. Every customer-facing milestone must be checked at narrow mobile widths and on a real phone before it is called done.
