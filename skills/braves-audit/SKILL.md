---
name: braves-audit
description: >
  Use when the user says "/braves-audit", "auditoría completa" (full
  audit), "audita todo el proyecto" (audit the whole project), "audita
  el repo" (audit the repo), "braves-global", or wants the real state of
  the project (security + over-engineering + performance +
  accessibility) with an executable remediation plan written to the
  root. Also "/braves-audit diff", "revisa la rama" (review the
  branch), "revisa el diff" (review the diff), "thermos": a deep review
  of only the current branch's changes.
license: MIT
---

# Braves Audit

> Refuter adapted from Cloudflare security-audit-skill (MIT; see the root LICENSE).

Two modes:

- **Full mode** (default): the whole project in four passes. ALWAYS
  ends by writing `braves-audit-YYYY-MM-DD.md` to the project root: a
  runbook a fresh agent can run in a brand-new conversation with no
  prior context (braves-fix runs it).
- **Diff mode** (`/braves-audit diff`): a deep review of only the
  current branch's changes. NEVER writes a runbook; the findings go in
  the conversation. See **Diff mode** below.

Everything up to **Diff mode** is full mode.

## The four passes

1. **Security** — REQUIRED SUB-SKILL: full braves-security (Pass A
   infra + Pass B code).
2. **Over-engineering** — tags inherited from ponytail, one line per
   finding:
   - `delete:` dead code, unused flexibility, speculative feature.
   - `stdlib:` reimplementation of something the standard library
     already provides.
   - `native:` dependency or code that the platform already covers
     (CSS > JS, DB constraint > app-level validation, `<input
     type="date">` > custom picker).
   - `yagni:` abstraction with a single implementation, config nobody
     changes, layer with a single caller.
   - `reuse:` existing code in the repo, or the stdlib, already does
     it (name the path).
   - `shrink:` same logic in fewer lines — show the short form.

   Every finding needs a concrete case (this input or situation → this
   wrong result or waste); no case, no finding. Before calling anything
   dead, grep the whole tree for it: tests, fixtures, config, and string
   or dynamic references.
3. **Basic performance** — N+1 queries, missing indexes on
   filtered/joined columns, bloated bundle (heavy deps for one
   function), sequential request waterfalls that could be
   parallelized, unoptimized images, obvious re-render/hot-loop issues.
4. **Accessibility** — only if the project ships a UI (HTML, JSX/TSX,
   Vue, Svelte, templates). Audit against
   `${CLAUDE_SKILL_DIR}/a11y/CHECKLIST.md`; its contrast script is
   `python3 "${CLAUDE_SKILL_DIR}/a11y/contrast-check.py" "#777" "#fff"`
   (quote the colours: an unquoted `#` starts a shell comment). No UI →
   skip the pass and say so in one line.

## Refuter (both modes)

Before reporting, every CRITICAL/HIGH goes to a fresh refuter: one
background `general-purpose` subagent per finding (launch them in the
same message), that did not find it and whose only job is to disprove
it. Brief:

```text
You did not write this finding. Try to refute it by reading the code.
Finding: <severity> <tag> <what> [path:line]. Repo root: <abs path>.
1. Trace the path from the less-trusted entry point to the claimed
   effect. Confirm both ends exist.
2. Look for whatever stops it: auth/ownership check, validation,
   framework default, middleware, RLS policy, unreachable route.
3. If the outcome depends on a fact not in the repo (proxy, dashboard,
   platform setting), say which fact.
Read only. No exploits, no network, no edits, no subagents.
Reply with one line: confirmed | refuted | needs_validation, then the
evidence (path:line of the guard or of the open path, or the missing fact).
```

Refuted → drop it, or downgrade if a weaker issue remains.
`needs_validation` → no severity, goes to "Requires platform access"
(diff mode: listed separately). Only `confirmed` keeps its severity.

## The runbook (mandatory)

Write `braves-audit-YYYY-MM-DD.md` to the root of the audited project —
the git root / wherever the code's manifest lives (package.json,
pyproject, …). If the workspace contains several nested projects,
confirm which one is being audited BEFORE starting. Structure:

```markdown
# Braves Audit — <project> — <YYYY-MM-DD>

## Instructions for the executing agent
1. Read this file COMPLETELY before touching anything.
2. Run the steps in order. Don't skip or reorder them.
3. After each step, run its **Verification** block and mark `[x]` ONLY
   if the result matches what's expected.
4. If a verification fails: stop at that step, fix it, re-verify. Don't
   move forward with red verifications.
5. Once all steps are done, run the full **Final verification** and
   report the table step → status with evidence (command + output).

## Context
- Project: <name> — <one line of what it is>
- Root: <absolute path> | Stack: <summary>
- Commands: install `<cmd>` · build `<cmd>` · lint `<cmd>` · test `<cmd>`

## Findings
| # | Severity | Tag | Finding | Path |
|---|-----------|-----|----------|------|

## Execution plan
### Step 1 — <title> [CRITICAL]
- Finding: #<n>
- Action: <what to change, concrete>
- Files: <paths>
- **Verification**: `<non-destructive command>` → expected: <result>
- [ ] Verified

### Step 2 — ...

## Final verification
- [ ] All verifications from all steps re-run green
- [ ] Production build with no errors: `<cmd>`
- [ ] No secret in the bundle/client: `<rg over the build>` → no matches
- [ ] Lint/tests (if any) green

## Requires platform access (the user handles this, not the agent)
- <fixes that live in an external dashboard (Supabase, Cloudflare,
  EasyPanel): what to enable, where, and how to verify it afterward>

## Out of scope (logged, not executed)
- <LOW findings / product decisions the user must make>
```

## Runbook rules

- Self-contained: the executor did NOT see this conversation. Absolute
  paths, full commands, zero references to "what we discussed".
- Every step has an executable, non-destructive verification with an
  observable expected result. A step without verification doesn't make
  it into the plan.
- Ordered by severity: CRITICAL → HIGH → MEDIUM → LOW.
- Over-engineering, performance and accessibility severity: never
  exceeds MEDIUM — MEDIUM if it causes bugs, costs money or locks people
  out today (N+1 in a hot path, incorrect logic, a form keyboard users
  can't submit, body text under 4.5:1), LOW otherwise. CRITICAL and
  HIGH are exclusive to security.
- braves-security findings get folded into the findings table (one row
  each); its `exposure: ...` line only goes in the conversation
  summary, not duplicated in the file.
- A fix that lives in an external dashboard (rate limits, managed
  pooling, domain restrictions) → "Requires platform access" section
  with its follow-up verification; the executing agent can't touch it.
- Findings that require a user decision (deleting features, switching
  providers) go to "Out of scope", not the plan.
- If a previous `braves-audit-*.md` already exists in the root, mention
  it and ask whether to replace it or generate a new one with a
  different date.

## Full mode output

Short summary: total findings by severity, the 3 most serious ones in
one line each, and the path to the generated runbook. The detail lives
in the file, don't duplicate it in the chat.

## Diff mode

1. **Scope.** Base = the PR's base if there is one
   (`gh pr view --json baseRefName -q .baseRefName`), else the default
   branch (`git symbolic-ref --short refs/remotes/origin/HEAD`, minus
   its `origin/` prefix). Run `git fetch` and compare against
   `origin/<base>` so a stale local branch doesn't drag in upstream
   commits. Changes =
   `git diff $(git merge-base origin/<base> HEAD)` (commits, staged and
   unstaged) plus every untracked file from
   `git ls-files --others --exclude-standard`, read in full. Nothing in
   either → say so and stop.
2. **Two reviewers in parallel**, launched in the same message as
   background `general-purpose` subagents on `opus`. Each brief carries
   the base, the diff command, the list of changed and untracked files,
   and the absolute path of its rubric, to read first and follow:
   - `${CLAUDE_SKILL_DIR}/diff/correctness.md`: bugs, breakage, devex,
     feature-flag leaks, and security via braves-security Pass B
     (pass `${CLAUDE_SKILL_DIR}/../braves-security/SKILL.md` too).
   - `${CLAUDE_SKILL_DIR}/diff/quality.md`: missed simplifications,
     spaghetti growth, files past 1k lines, wrong layer, muddy contracts.
   If the diff touches UI, the quality brief also carries
   `${CLAUDE_SKILL_DIR}/a11y/CHECKLIST.md` and the contrast script
   `${CLAUDE_SKILL_DIR}/a11y/contrast-check.py`, as absolute paths,
   and tells it to audit the UI changes against them.
   Neither reviewer spawns further subagents or edits files.
3. **Synthesize.** Deduplicate across both; a finding both reported
   weighs more. Run every HIGH through the **Refuter** before reporting
   it, and settle the remaining disagreements with your own judgment.

Severity is about the branch: correctness findings use HIGH / MEDIUM /
LOW, and a change that breaks existing behaviour can be HIGH even if it
isn't security. Quality and `a11y:` findings never exceed MEDIUM.

Output: a one-line verdict (ready / needs changes), then the findings
most severe first, each in this shape, labels in the user's language:

```markdown
**MEDIUM · Correctness · Quick fix**

`path/to/file.ts:42`

**Check there is something to save before asking.**

On an unregistered project the user is asked for a tag and a notebook
before the session is reviewed. If nothing happened, they answer for
nothing and the config is written anyway.

Move the check to the top of Step 0.
```

- Labels: severity, type (correctness, security, quality, a11y) and
  effort (quick fix, or larger change).
- Title: an instruction that says what to do, not the name of the problem.
- Problem: one short paragraph, the concrete case and its consequence.
- Fix: one or two sentences that don't repeat the problem. If it needs a
  decision from the user, say which one instead.

No tables, badges or collapsed blocks. Fixes are applied only if the user
asks (braves-fix).

## Limits

Audits and reports; does NOT apply the fixes (that's braves-fix, or a
fresh agent with the runbook). Analysis by reading
code only: no exploits, no production data.
