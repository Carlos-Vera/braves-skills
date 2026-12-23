---
name: braves-setup
description: >
  Use when the user says "/braves-setup", "configura braves" (set up
  braves), "onboarding braves" (braves onboarding), when the SessionStart
  hook detects a first-time install (no ~/.claude/braves-skills.json
  exists), or when braves-ship or braves-save need configuration that
  doesn't exist yet.
license: MIT
---

# Braves Setup

One-time onboarding for the toolbox. Ask the questions ONE AT A TIME
(wait for the answer before the next; in Claude Code use AskUserQuestion
when applicable) and save the result to `~/.claude/braves-skills.json`.

## Questions (in this order)

Some questions point to a file with the detail: read it when you reach that
question, not before. In those files, `<skill-dir>` stands for
`${CLAUDE_SKILL_DIR}`.

1. **Language** — "Which language should Claude use to talk with you?"
   Offer at least Español / English plus free text for any other, with
   Español as the recommended default. Store it as
   `"language": "<short code or name, e.g. es, en>"`. From the
   moment the user answers, the rest of the onboarding continues in that
   language.
2. **Identity for commits** — GitHub username and email to use in
   commits. Propose the ones from `git config --global user.name /
   user.email` if they exist; the user confirms or corrects.
3. **Do I make the commits for you?** — options: `always` (I commit when
   closing out work), `ask` (I propose a message and wait for ok),
   `never` (I only prepare the message, the user commits).
4. **Commit signature** — free text that goes in the footer of every
   commit (can be empty). Show an example:
   ```
   Author: Name <email>
   ---
   Optional personal line.
   ```
5. **AI co-authorship** — explain in one line: "by default I do NOT add
   `Co-Authored-By: Claude...` lines or AI mentions in commits". Only
   enable it if the user explicitly requests it here. Default: `false`.
6. **PR and merge** — do I create PRs or just branches? preferred merge
   strategy (merge / squash / rebase)? can I merge myself or does the
   user always merge? is direct push to main allowed? (default: no).
   Then, releases:
   - **Versioning convention** — bump `0.0.1` (patch) on every change,
     classic semver (patch=fix, minor=feature, major=breaking), or their
     own rule (free text, stored verbatim).
   - **When to release** — releases are NEVER published without asking
     first, and never one per change. Claude recommends a release at key
     moments (feature complete, security fix, breaking change) and waits
     for an explicit yes. Ask if the user wants those recommendations
     (default: yes).
7. **Gemini Notebook** — explain in 2-3 lines: "braves-save can upload a log
   of each session to an 'AI Brain' notebook in Gemini Notebook,
   searchable and one you can chat with or generate podcasts/reports
   from (braves-notebook). Uses the unofficial notebooklm-py library
   with your Google account." Ask if they want to enable it.
   - If YES: follow "Step 0: Setup (Runs Automatically on First Use)"
     from the braves-notebook skill (install the CLI as a global `uv`
     tool + browser-assisted login) and once done verify with
     `notebooklm auth check`. Save `enabled: true`.
   - If NO: save `enabled: false`. braves-save will work locally only.
   - Either way, don't ask for project tags or notebooks here: braves-save
     registers each project in `projects` the first time it saves from it
     (tag for the filename, notebook for the upload), so the question lands
     when it has an obvious answer.
8. **Copy voice** — the `humanizar` skill rewrites copy with BravesLab's
   brand voice by default. Ask if the user wants to customize it with
   their own voice.
   - If NO: save `"voice": { "custom": false }` (BravesLab voice).
   - If YES: ask the necessary questions ONE AT A TIME — brand/project
     name, tone (e.g. warm, professional, technical), tuteo or usted,
     target audience, words/phrases to prefer, words to ban, and 1-2
     short example snippets the user likes. Write the resulting style
     guide to `~/.claude/braves-voice.md` and save
     `"voice": { "custom": true, "file": "~/.claude/braves-voice.md" }`.
9. **Sound alerts** — Claude can play one sound when it needs permission
   (or has been waiting on the user) and another when it finishes a task.
   Ask if the user wants them (default: yes).
   - If NO: don't write the `sounds` block — the hooks stay silent.
   - If YES: save `"sounds": { "permission": "Illuminate", "done":
     "Stargaze" }`. On macOS, ask whether they want to pick the sounds
     themselves; if so, follow `${CLAUDE_SKILL_DIR}/references/sounds.md`.
   - **Voice replies** — only on macOS with BravesTalk or Handy in
     `/Applications` or `~/Applications`; otherwise don't mention it.
     Explain in two lines: "I can read my answers aloud with your Mac's
     voice, instead of the finish sound. It runs locally, spends no tokens,
     and stops when you send another message." Ask if they want it
     (default: no). If YES, save `"voice_replies": { "enabled": true }` and
     follow `${CLAUDE_SKILL_DIR}/references/voice-replies.md` to pick a good
     voice.
10. **Context checkpoint** — explain in two lines: "when the session passes a
    percentage of the context window I'll offer to run /braves-save, and if
    tasks are left the next session in this project picks them up." Ask
    whether they want it (default: yes) and at what percentage (default: 40).
    - If NO: save `"context_checkpoint": { "enabled": false }`.
    - If YES: save `"context_checkpoint": { "enabled": true, "threshold": 40 }`
      with their percentage, then wire it to the statusline following
      `${CLAUDE_SKILL_DIR}/references/context-checkpoint.md`. Unwired, it
      never fires. Never overwrite a statusline the user already has.
11. **MCP servers** — read `${CLAUDE_SKILL_DIR}/references/mcps.md` and offer
    every server it lists, adopted ones included (multi-select, none
    pre-selected). For each one selected, follow the same file for its key
    and install command.
    **Never ask the user to paste an API key into the chat**: install with
    `PASTE_YOUR_KEY_HERE` and point them to the spot in `~/.claude.json`
    where they paste it themselves. Save the names in `"mcps": [...]`.
12. **Adoption of own skills, MCPs and plugins** — if the user has any
    outside the toolbox, follow "Adoption" in
    `${CLAUDE_SKILL_DIR}/references/user-assets.md`. Adopt only with explicit
    approval, item by item.
13. **Usage check (re-runs only)** — follow "Usage check" in the same file:
    report what has gone unused for 30+ days and ask item by item whether to
    retire it. Never remove anything without an explicit yes.
14. **Subagent house rules** — explain in one line: "when I delegate work
    to a subagent it starts blind to this session's context, so a hook
    injects a short version of the house rules (English artifacts,
    lazy-code discipline, no client names, modern CLI tooling, your
    commit footer if configured) into every one." Ask if they want it
    enabled (default: yes — matches what the hook already does when the
    key is absent).
    - If YES (or default): save `"subagent_rules": { "enabled": true }`.
    - If NO: save `"subagent_rules": { "enabled": false }` — subagents
      start with no injected context.
15. **Caveman mode for subagents** — explain in one line: "caveman mode
    (`braves-skills:caveman`) makes a dispatched subagent report back
    compressed — far fewer tokens spent, full technical accuracy kept;
    it never touches the code or files it produces." Ask if they want it
    on for every dispatched subagent (default: yes).
    - If YES (or default): save `"caveman": true` inside `subagent_rules`.
    - If NO: save `"caveman": false` — subagents report in normal prose.
16. **Side panel** — explain in two lines: "besides the status bar
    (bravesline, which stays as it is) there's an optional panel beside the
    conversation: session, tokens, context, cost, Gemini and tools, with an
    animated mascot; `/braves-panel` opens and closes it. It needs Claude
    Code's fullscreen layout to dock beside the transcript (from 110
    columns); narrower, it sits above the prompt." Ask if they want it
    (default: no — the bar already covers the essentials).
    - If YES: install it from the marketplace this plugin ships, then tell
      them to run `/reload-plugins` (or restart) and `/braves-panel`:
      ```bash
      claude plugin marketplace add "${CLAUDE_SKILL_DIR}/../.."
      claude plugin install braves-panel@braves-skills
      ```
      Save `"panel": { "enabled": true }`.
    - If NO: save `"panel": { "enabled": false }`. On a re-run that turns
      it off, offer `claude plugin uninstall braves-panel@braves-skills`
      and run it only on an explicit yes.
17. **Modern Web Guidance** — skip if `claude plugin list` already shows
    `modern-web-guidance`. Explain in two lines: "Google Chrome's official
    skill: when Claude writes web code it looks up expert guidance on
    modern browser APIs, layouts, accessibility and Baseline compatibility
    through a local CLI (offline, no API key)." Recommend it (default: yes
    when the user builds for the web) and install only on an explicit yes:
    ```bash
    claude plugin marketplace add GoogleChrome/modern-web-guidance
    claude plugin install modern-web-guidance@googlechrome
    ```
    The skill already prefers `pnpx` when pnpm exists. Then offer to
    allowlist its CLI so each lookup doesn't prompt: append
    `Bash(pnpx modern-web-guidance@latest *)` (or
    `Bash(npx -y modern-web-guidance@latest *)` without pnpm) to
    `permissions.allow` in `~/.claude/settings.json`, never a bare
    `pnpx *`/`npx *`. Record `modern-web-guidance` in the config's
    `plugins` and tell them to run `/reload-plugins`.

## Writing the configuration

Save to `~/.claude/braves-skills.json`:

```json
{
  "version": 1,
  "language": "es",
  "github_user": "user",
  "git_email": "email",
  "commits_by_claude": "always|ask|never",
  "coauthor_ai": false,
  "commit_signature": "signature text or \"\"",
  "pr": { "create": true, "merge_strategy": "squash", "who_merges": "user", "direct_push_main": false },
  "releases": { "versioning": "patch-per-change|semver|<custom rule>", "always_ask": true, "recommend_at_key_moments": true },
  "notebooklm": { "enabled": false },
  "projects": { "/abs/path/to/repo": { "tag": "PRJ", "name": "Project name", "notebook": "<id>" } },
  "voice": { "custom": false },
  "sounds": { "permission": "Illuminate", "done": "Stargaze" },
  "voice_replies": { "enabled": false },
  "context_checkpoint": { "enabled": true, "threshold": 40 },
  "mcps": [],
  "plugins": [],
  "adopted_skills": [],
  "subagent_rules": { "enabled": true, "caveman": true },
  "panel": { "enabled": false }
}
```

`subagent_rules.enabled` (boolean, default `true`) controls whether the
SubagentStart hook (`hooks/braves-subagent.sh`) injects the house-rules
block (English artifacts, lazy-code discipline, no client names, modern
CLI tooling, commit footer if configured) into every delegated subagent.
The hook already behaves as enabled when the key is absent, so it only
needs to be written when the user opts out.

`subagent_rules.caveman` (boolean, default `true`) tells the
`delegate-by-default` flow whether to instruct each dispatched subagent to
report in caveman mode (`braves-skills:caveman`). Treated as on when the
key is absent, so it only needs writing on opt-out.

## Closing

Confirm in 2-3 lines: configuration saved, what got enabled, and that
`/braves-help` shows the full toolbox. If the user declines onboarding,
don't push it: the hook will remind them next session.

## Limits

Doesn't make commits or touch the user's repos; only configures.
Re-runnable: if the config already exists, show the current values and
ask what to change.
