# Common mistakes

- `agy models` missing a version Google already announced → the local
  cache is stale. Run
  `agy update`; it refreshes the list even when the binary is current.
- Trusting `--version` alone: it has reported a stale number while the
  installed binary was newer.
- Relative paths in the prompt → the diff is empty and the files are in the
  scratch dir.
- A dispatch that returns nothing and exits 1 → the task needed a shell you
  should have run for it. `--watch` names the step it died on. Read the diff
  before re-running: that message means *a* tool was denied, not that
  nothing happened. Gemini often finishes the edits and only dies at the
  end, reaching for a shell to verify its own work. Re-dispatching blind
  then does the job twice.
- Dispatching a task whose shadcn components aren't installed → it stalls
  trying to add them. `pnpm dlx shadcn@latest add <them>` first.
- A dispatch that goes quiet for minutes → a `run_command` waiting on
  something that never exits. `--watch` names it. See "Why it stalls".
- Asking one dispatch to build the feature *and* verify it → that is where
  the servers and watch-mode tests come from. Split it: Gemini edits, you
  verify.
- Calling `agy -c` directly → you may be resuming another project's
  conversation. Go through the wrapper.
- Dispatching without the snapshot → when the diff comes out wrong you
  have nothing to restore, and the user's uncommitted work is now tangled
  with Gemini's.
- Letting Gemini commit or push → it commits, you review. A commit it made
  is one you have not read yet.
- Dispatching a mixed frontend/backend task whole: split it, the backend
  half belongs to a Claude subagent.
