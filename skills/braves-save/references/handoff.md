# Handoff block

Write ONE markdown block, in the user's `language`, that a fresh conversation
starts from. It is the only thing that survives the context reset, so it
carries the state, not the story:

````markdown
```markdown
# Continuación: <session name>

**Dónde quedamos:** <1-2 lines: what was just finished and what is half done>

**Siguiente tarea:** <the very next concrete action, with file paths>

**Pendientes:** <ordered list of the remaining tasks>

**Contexto necesario:**
- Repo/branch: <repo>, `<branch>`, <clean | uncommitted changes in X>
- Key files: <paths that matter, with what they do>
- Decisions already made (do not re-litigate): <the ones that constrain the work>
- Blockers/open questions: <anything waiting on the user or a third party>

**Bitácora:** `~/.claude/sessions/<log-name>.md` (also in the AI Brain notebook)
```
````

Write it — the inner markdown, without the outer fence — to `CONTEXTO.md` in the project root (the root registered in Step 0, not the cwd),
with mode 600, and make sure the `.gitignore` there lists `CONTEXTO.md` —
append the line if it is missing and tell the user you did. The block carries
the state of the work: paths on the user's disk, settled decisions, third
parties. The root of a repo is exactly where an unignored file gets committed
by accident, and in a public repo that commit is the leak.

The `braves-handoff` SessionStart hook serves it to the next session opened in
this project and stamps it as served, so the user stops carrying it between
conversations by hand. The file itself stays put: the user sees it between
sessions, misses it when it is gone, and it travels with the project instead of
being orphaned the moment the folder changes path.

Don't print it in the chat. A screen of handoff nobody reads buries the
confirmation. Give its path instead (Step 5): a session opened outside the
project root, on another machine, or without the plugin opens that file and
pastes it.

Rules:
- Concrete over narrative: paths, branch names, commands. No recap of the
  conversation.
- Carry the decisions, not the debate. The new session must not reopen what
  was already settled.
- Never inline secrets — Step 1.5 sanitization applies here too.
- Tell the user in one line that the next session in this project picks it up
  on its own, and give the path of `CONTEXTO.md` for any other case.
