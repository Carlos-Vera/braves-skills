<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/Braves_Skills_white.svg">
    <img src="media/Braves_Skills_black.svg" alt="braves-skills" width="360">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/Carlos-Vera/braves-skills/releases"><img src="https://img.shields.io/github/v/release/Carlos-Vera/braves-skills" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Carlos-Vera/braves-skills" alt="License"></a>
  <a href="https://github.com/Carlos-Vera/braves-skills/graphs/contributors"><img src="https://img.shields.io/github/contributors/Carlos-Vera/braves-skills" alt="Contributors"></a>
  <a href="CONTRIBUTING.en.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen" alt="PRs welcome"></a>
</p>

**English** | [Español](README.md)

# braves-skills

The all-in-one toolbox I use in my work with Claude Code. It has 20 skills
covering a project's full lifecycle (13 lifecycle skills + 7 support
skills), because I was going crazy remembering 40 loose skills without
knowing whether they collided or not — braves-skills solves that.

Claude also hands work to Gemini and gives it back done. You need both
subscriptions.

## My work cycle with Claude Code
You can run it like this:

```
/braves-start → /fable-plan → /braves-opinion → [build] →
/braves-security → /braves-audit → /braves-fix → /braves-ship → /braves-save
```

| Skill | What it does |
|-------|----------|
| `/braves-setup` | Lets you set up your working environment so Claude can work with you professionally. Configures: git identity, commit signature (AI co-authorship OFF by default), PR/merge policy, optional Gemini Notebook, adoption of your own skills/MCPs/plugins and a usage check of what's installed. |
| `/braves-help` | Shows this help box so you know which skill to use for each task. |
| `/braves-start` | Project kickoff: helps you create PRD, TRD, UI/UX, Flow, Backend and Plan before touching code. |
| `/fable-plan` | Asks you the questions a senior architect asks before building, with the base ones in a single batch → a phased plan with verification. |
| `/braves-opinion` | Tenth Man: constructive criticism without flattery. Verdict SHIP / SHIP WITH CHANGES / RETHINK / KILL. |
| `/braves-gemini` | Hand a task to Gemini and it gets solved elsewhere, without spending your session's context. The statusline shows what it is doing while it does it. Your uncommitted changes stay safe, with no commits along the way. Frontend and UI go here by default. Needs a Gemini subscription on top of your Claude one. |
| `/braves-security` | The Padlock: runs an infrastructure audit (secrets, API proxying, RLS, pooling, cache, rate limits, load testing with k6/Artillery) + code (OWASP). It only reports what shows the damage: who attacks, which control breaks and what they get; anything that hinges on a fact outside the repo is flagged for validation, with no severity. |
| `/braves-audit` | Global Audit (security + over-engineering + performance + accessibility). Writes an executable `braves-audit-DATE.md` at the repo root. With `diff`, deep-reviews only the branch's changes. Every CRITICAL or HIGH first goes through a subagent that tries to refute it. |
| `/braves-fix` | Fixes bugs with mandatory evidence. If the fix is delicate or the bug had already come back, an agent that didn't write it reviews it. Also runs the `braves-audit-DATE.md` runbook if one exists. |
| `/braves-ship` | Professional close-out: pre-flight checks, commit with your signature, PR/merge per your configuration, release checklist. |
| `/braves-save` | Session close: memories + log entry to the AI Brain notebook (Gemini Notebook). Offers itself once past the context threshold, and if tasks remain it leaves the handoff ready for the next session you open in that project, with nothing to copy. Every log is prefixed with the project tag (`PRJ-…`) and goes to that project's notebook, never another one's. On an already registered project it uploads without asking. |
| `/braves-notebook` | Connects the full Gemini Notebook API (sources, podcasts, reports, quizzes, downloads) to Claude to use as memory and information source. Goes hand in hand with `/braves-save`: when the save runs it creates/feeds your AI Brain notebook with your session log; best to save before hitting 40% of session context. |
| `/braves-update` | Tells you at session start when a new Braves-skills version exists (checked once a day) and verifies/updates it whenever you say, showing what's new. |

### Support skills

| Skill | What it does |
|-------|----------|
| `/desarrollo` | Plan a feature and pick who builds it: Claude for small work, subagents for large work and Gemini for the frontend. |
| `codebase-memory` | Structural code queries via the codebase-memory-mcp graph. |
| `delegate-by-default` | Delegates only when it pays off: large work that splits into independent pieces goes to subagents, and what fits in a handful of tool calls is done directly, saving tokens without multiplying cost. Every subagent spawns with the house rules already injected (artifacts in English, smallest thing that works, no client names, verify before claiming done, commit signature). |
| `caveman` | Ultra-compressed replies: strips filler, keeps every technical detail. Spends far fewer tokens — for you and for the subagents you dispatch. |
| `explore` and `implementer` agents | Plugin subagents: `explore` (haiku, read-only) locates code and returns file:line pointers; `implementer` (sonnet) writes code from a spec and runs the checks. The orchestrator escalates to opus only when the implementer is blocked. |
| `humanizar` | Brand voice for Spanish copy — you can customize it with your own copy style. |
| `n8n-workflow-builder` | Build/debug n8n workflows with node validation and CVE (vulnerabilities) check. |
| `wordpress-spanish` | es_ES translation for WordPress plugins, ideal if you build WordPress plugins. |

## Installation

Clone (or copy) into Claude Code's skills directory:

```bash
git clone https://github.com/Carlos-Vera/braves-skills ~/.claude/skills/braves-skills
```

It auto-loads on the next session as `braves-skills@skills-dir` (or run
`/reload-plugins` to load it right away). On the first session, a hook
detects there's no configuration yet and offers to run `/braves-setup`.

Optional: a side panel with the session's usage and an animated mascot
(bravesline stays the status bar). `/braves-setup` installs it if you want
it, or by hand:

```bash
claude plugin marketplace add ~/.claude/skills/braves-skills
claude plugin install braves-panel@braves-skills
```

Also optional: `image-preview` shows a pasted image when you hover its
`[Image #N]`:

```bash
claude plugin install image-preview@braves-skills
```

And `quick-peek` turns paths into links, both the ones Claude writes and
the ones in the messages you send: hover to see the file, click to open it
in Finder:

```bash
claude plugin install quick-peek@braves-skills
```

And `narrator` tells you out loud, in one or two sentences, what Claude did
each turn. It uses your system's best voice and Haiku writes the summary, so
it takes a little of your quota. Turn it on with `/narrator`:

```bash
claude plugin install narrator@braves-skills
```

**Questions?** Ask in
[Discussions](https://github.com/Carlos-Vera/braves-skills/discussions) — the
forum runs in Spanish, but English is answered too. Bugs go to
[Issues](https://github.com/Carlos-Vera/braves-skills/issues).

## Configuration

`/braves-setup` is a one-time configuration and onboarding flow (re-runnable
any time to change values later). It asks one question at a time:

1. Language Claude should use with you.
2. Git identity for commits.
3. Whether Claude commits for you (always / ask / never).
4. Commit signature (free-text footer).
5. AI co-authorship in commits — OFF by default.
6. PR & merge policy (create PRs?, merge strategy, who merges, direct push to main — default no) and release policy (versioning convention — patch-per-change, semver or your own; releases are never published without asking, with recommendations at key moments).
7. Optional Gemini Notebook integration (session logs sent to an "AI Brain" notebook via the unofficial `notebooklm-py` CLI, installed as a global `uv` tool, no venv; browser-assisted Google login).
8. Copy voice: by default `humanizar` writes with BravesLab's voice; if you want your own, the setup asks you the necessary questions (brand, tone, tuteo/usted, audience, banned words, examples) and saves your style in `~/.claude/braves-voice.md`.
9. Sound alerts: one tone when Claude needs permission and another when it finishes the task, so you don't have to babysit the terminal. On a Mac you pick them from the ~120 system tones (alert sounds, ringtones and AlertTones) and the setup plays them back announcing each one by number and name, spoken in your language; if you'd rather not choose, it uses Illuminate for permissions and Stargaze for task done. On Windows the standard system sounds play.
10. Context checkpoint: once the session passes the percentage you choose (40% by default) Claude offers to run `/braves-save` at the first clean boundary — never mid-edit — and if tasks are left it prepares the handoff so you don't have to copy anything: the next session you open in that project picks it up on its own and carries on exactly where you were. **You open it and it already knows where things stand — no catching it up.** The handoff lands in a `CONTEXTO.md` at the repo root, so you can see it and it travels with the project when you move the folder; `braves-save` adds it to `.gitignore` the first time, because it carries the state of your work. If you resume from another machine or outside the project, open that file and paste it. It never saves without your yes, and it warns again every 15 points above the threshold.
11. Optional MCP servers, with guided configuration: Perplexity (AI web search), Firecrawl (site crawling/scraping), Chrome DevTools (frontend debugging), Playwright (browser automation and testing), Codebase memory (code knowledge graph), n8n (workflow building), Context7 (up-to-date library docs).
12. Adoption of your own skills, MCPs and plugins into the toolbox: skills are copied into the plugin, extra MCPs join the curated set, and plugins are recorded as part of your standard kit for new machines.
13. Usage check (on re-runs): audits every MCP, skill and plugin against your session transcripts and tells you the days since last use — always as a number: if something was never used, it shows when it was installed and how many days of history the analysis covers. Before retiring anything it tells you what it collides with and what covers the gap; nothing gets uninstalled without your explicit yes.
14. House rules for subagents: every subagent starts out knowing how you work (ON by default).
15. Caveman in subagents: they report back short and spend fewer tokens (ON by default).
16. Side panel with the session's usage and an animated mascot (OFF by default).
17. Modern Web Guidance: recommends Google Chrome's official skill for web work (modern APIs, accessibility and Baseline compatibility, looked up through a local CLI, no API key) and, if you say yes, installs it and adds its CLI to your permissions so it doesn't ask on every lookup.

The configuration lives at `~/.claude/braves-skills.json`:

```json
{
  "version": 1,
  "language": "en",
  "github_user": "your-github-user",
  "git_name": "Your Name",
  "git_email": "you@example.com",
  "commits_by_claude": "ask",
  "coauthor_ai": false,
  "commit_signature": "Author: Your Name <you@example.com>",
  "pr": {
    "create": true,
    "merge_strategy": "squash",
    "who_merges": "user",
    "direct_push_main": false
  },
  "notebooklm": { "enabled": false },
  "projects": {
    "/absolute/path/to/repo": { "tag": "PRJ", "name": "Project name", "notebook": "notebook-id" }
  },
  "voice": { "custom": false },
  "sounds": { "permission": "Illuminate", "done": "Stargaze" },
  "context_checkpoint": { "enabled": true, "threshold": 40 },
  "releases": { "versioning": "semver", "always_ask": true, "recommend_at_key_moments": true },
  "mcps": [],
  "plugins": [],
  "adopted_skills": [],
  "subagent_rules": { "enabled": true, "caveman": true },
  "panel": { "enabled": false }
}
```

All skills speak to you in the configured `language` (fallback: defaults to
Spanish if `language` is unset).

## Contributing

See [CONTRIBUTING.en.md](CONTRIBUTING.en.md) to learn how to collaborate on the project.

The skills are tested too: 11 cases in `evals/` check that 7 of them respond
as they should. If you change one, you know whether you broke it before
opening the PR.

## Contributors

`master` is protected: work happens on a new branch → PR → the maintainer
verifies and merges (details in [CONTRIBUTING.en.md](CONTRIBUTING.en.md)).
Every merged PR adds you to this grid and counts toward your GitHub badges
(Pull Shark and friends) — the achievements belong to whoever contributes,
not just the maintainer:

<a href="https://github.com/Carlos-Vera/braves-skills/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=Carlos-Vera/braves-skills" alt="Contributors" />
</a>

## Credits

- The audit skills inherit the philosophy and format of
  [ponytail](https://github.com/DietrichGebert/ponytail) (MIT, Dietrich
  Gebert), of which this project is a conceptual fork.
- `caveman` is adapted from the benchmark comparison arm
  `benchmarks/arms/caveman-SKILL.md` in
  [ponytail](https://github.com/DietrichGebert/ponytail) (MIT, Dietrich
  Gebert), redistributed with changes: wenyan levels dropped, Spanish
  triggers added, an explicit language boundary, and a reinforced safety
  carve-out.
- `braves-audit`'s `diff` mode adapts the rubrics of
  [Thermos](https://github.com/cursor/plugins/tree/main/thermos) (MIT,
  Cursor), and its accessibility pass, checklist and contrast script come
  from `antislop-human` in
  [anti-slop](https://github.com/miqdadbadjuber/anti-slop) (MIT, Miqdad
  Badjuber), which in turn adapts
  [web-quality-skills](https://github.com/addyosmani/web-quality-skills) (MIT,
  Addy Osmani). Their copyrights are in the [LICENSE](LICENSE).
- The finding gate, severity anchors and refuter in `braves-security`
  and `braves-audit` adapt
  [security-audit-skill](https://github.com/cloudflare/security-audit-skill)
  (MIT, Cloudflare). Its copyright is in the [LICENSE](LICENSE).
- The `image-preview` mod is a port of
  [better-claude](https://github.com/midudev/better-claude/tree/main/plugins/image-preview)
  (MIT, Miguel Ángel Durán). Its copyright is in
  [mods/image-preview/LICENSE](mods/image-preview/LICENSE).
- The `quick-peek` mod is a port of
  [better-claude](https://github.com/midudev/better-claude/tree/main/plugins/quick-peek)
  (MIT, Miguel Ángel Durán). Its copyright is in
  [mods/quick-peek/LICENSE](mods/quick-peek/LICENSE).
- The `narrator` mod is a port of
  [better-claude](https://github.com/midudev/better-claude/tree/main/plugins/narrator)
  (MIT, Miguel Ángel Durán). Its copyright is in
  [mods/narrator/LICENSE](mods/narrator/LICENSE).
- `braves-save` and `braves-notebook` are ports of
  [BrainClaude](https://github.com/Carlos-Vera/BrainClaude) (Carlos Vera).

## License

MIT — see [LICENSE](LICENSE).

---

<p align="center">
  Author: Carlos Vera &lt;carlos@braveslab.com&gt;<br>
  <em>“I can do all things through Christ who strengthens me.” Phil 4:13</em>
</p>
