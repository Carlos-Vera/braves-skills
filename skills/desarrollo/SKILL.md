---
name: desarrollo
description: Use when the user asks to implement, build, or fix code features ("desarrolla"/"implement", "implementa"/"build", "crea la feature"/"create the feature", "programa esto"/"code this", "/desarrollo") and someone has to pick who writes it (Claude directly, a delegated agent, or Gemini for frontend)
---

# Desarrollo — Plan, Pick The Executor, Review

## Principle

Claude plans and reviews. Frontend goes to Gemini. Backend work that fits in
a handful of tool calls Claude writes directly; larger backend work that
splits into independent pieces goes to the executor in the triage table (see
`delegate-by-default` for when delegating pays).

## Flow

1. **Plan**: read the minimum necessary context, break into tasks with
   clear acceptance criteria.
2. **Triage and dispatch** (table below). The prompt to the executor
   carries: context, files with ABSOLUTE PATHS, acceptance criteria, and
   "execute, don't explain."
3. **Review**: read the real diff (`git diff`), not the executor's report.
4. **Verify**: lint/tests/build per the project. Never report "done"
   without evidence.
5. **Iterate**: feedback to Gemini by re-dispatching through the wrapper
   with `-c`; to Claude subagents via SendMessage.

## Triage

| Task | Executor | How |
|---|---|---|
| Frontend — UI, views, HTML, CSS, interface JS, components. ALWAYS, no exception | Gemini (the user picks the model) | `agy` (command below) |
| Backend that fits in a handful of tool calls | Claude, directly | No dispatch |
| Larger simple backend — CRUD, mechanical refactor, tests | `braves-skills:implementer` (sonnet) | Agent tool with `subagent_type: "braves-skills:implementer"` |
| Larger complex backend — architecture, critical business logic, migrations, security | `braves-skills:implementer` (sonnet); opus only on escalation (BLOCKED, two failed correction rounds, repeated error), per delegate-by-default | Agent tool with `subagent_type: "braves-skills:implementer"` |

Mixed task → split it: the frontend part still goes to Gemini.

## Dispatch to Gemini (agy)

```bash
GEMINI_MODEL=<slug the user picked> \
  sh "${CLAUDE_SKILL_DIR}/../../scripts/gemini-dispatch.sh" \
  "/absolute/path/to/project" "<task with absolute paths and acceptance criteria>"
```

Ask the user which model first — `braves-gemini`'s "Models" section says
how. Run it with `dangerouslyDisableSandbox: true` and a generous timeout. Add
`-y` if the task needs a shell (install, build, tests), `-c` to iterate on
the same project's conversation. Never call `agy` directly: its `-c` is
global and will resume another project's conversation. Models, the
permission modes and the failure cases live in the `braves-gemini` skill —
read it before dispatching anything non-obvious.

## Common mistakes

- Delegating frontend to a Claude subagent → NO: frontend always goes to
  Gemini.
- Relative paths in the dispatch → files end up in the wrong scratch dir.
- Trusting the executor's "I'm done" → the diff and verification are the
  only source of truth.
- Dispatching without acceptance criteria → the executor improvises scope.
- Assuming `--model` applied → check the log to see which model actually
  propagated.
