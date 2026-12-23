#!/bin/sh
# Behaviour tests for the hooks.
#
# `sh -n` and shellcheck prove a hook parses. They cannot prove it does the one
# thing it exists for, and these hooks fail *silently* when they break: a
# handoff that stops being served and a checkpoint that stops firing both look
# exactly like a quiet session.
#
# Every case runs against a throwaway HOME, so a test can never read or write
# the real ~/.claude.

# The hooks skip themselves when python3 is missing, so without it these cases
# would report nine empty failures instead of the one thing that is wrong.
command -v python3 >/dev/null 2>&1 || { echo "tests/hooks.sh needs python3" >&2; exit 2; }

ROOT=$(cd "$(dirname "$0")/.." && pwd)
PASSED=0
FAILED=0

pass() { printf 'ok   %s\n' "$1"; PASSED=$((PASSED + 1)); }
fail() { printf 'FAIL %s\n     %s\n' "$1" "$2"; FAILED=$((FAILED + 1)); }

# A fresh HOME plus a registered project, so each case starts from a known
# config instead of inheriting the previous one's writes.
setup_home() {
  HOME=$(mktemp -d)
  export HOME
  PROJECT="$HOME/repo"
  mkdir -p "$PROJECT/pkg" "$HOME/.claude/sessions"
  cat > "$HOME/.claude/braves-skills.json" <<EOF
{
  "language": "es",
  "projects": {
    "$PROJECT": { "tag": "TEST", "name": "Test project", "notebook": "nb-id" }
  },
  "context_checkpoint": { "enabled": true, "threshold": 40 }
}
EOF
}

run_hook() {
  # run_hook <hook name> <json payload> [hook argument]
  printf '%s' "$2" | sh "$ROOT/hooks/$1" ${3:+"$3"} 2>&1
}

expect_silent() {
  # expect_silent <case name> <captured output>
  if [ -z "$2" ]; then pass "$1"; else fail "$1" "got: $2"; fi
}

# --- braves-handoff -------------------------------------------------------

# CONTEXTO.md is written by braves-save into the project root, not into
# ~/.claude — a test that writes it anywhere else proves nothing.
write_contexto() {
  # write_contexto <text> — always lands newer than the served stamp, so the
  # re-arm case does not depend on the clock ticking over a whole second.
  printf '%s' "$1" > "$PROJECT/CONTEXTO.md"
  python3 -c 'import os,sys,time; os.utime(sys.argv[1], (time.time()+2,)*2)' "$PROJECT/CONTEXTO.md"
}

setup_home
write_contexto '# Continuación

**Dónde quedamos:** a medias.
'

out=$(run_hook braves-handoff.sh "{\"cwd\":\"$PROJECT\"}")
case "$out" in
  *"BRAVES HANDOFF (TEST)"*"Dónde quedamos"*) pass "handoff: serves the block in a registered project" ;;
  *) fail "handoff: serves the block in a registered project" "got: $out" ;;
esac

# Handing over the text is only half the job. Without a standing order to catch
# up and open with the state, the session sits on the block until the user asks
# "where were we" — which is exactly the chore the handoff exists to remove.
case "$out" in
  *"BEFORE you answer the user's first message"*"bitacora"*)
    pass "handoff: orders the session to catch up and open with the state" ;;
  *) fail "handoff: orders the session to catch up and open with the state" \
    "the block was served without the startup order" ;;
esac

# The whole point of moving it into the repo: the user keeps seeing it. A hook
# that consumes the file would look identical on the first start and be wrong.
if [ -f "$PROJECT/CONTEXTO.md" ] && [ -f "$HOME/.claude/sessions/.contexto-served-TEST" ]; then
  pass "handoff: stamps it served and leaves CONTEXTO.md in place"
else
  fail "handoff: stamps it served and leaves CONTEXTO.md in place" \
    "CONTEXTO.md was removed, or no stamp was written"
fi

out=$(run_hook braves-handoff.sh "{\"cwd\":\"$PROJECT\"}")
expect_silent "handoff: stays silent on the second start" "$out"

# The next /braves-save rewrites the file, which must re-arm it — otherwise the
# stamp silences every handoff after the first one, forever.
write_contexto 'rewritten by the next save
'
out=$(run_hook braves-handoff.sh "{\"cwd\":\"$PROJECT\"}")
case "$out" in
  *"rewritten by the next save"*) pass "handoff: a rewrite re-arms it" ;;
  *) fail "handoff: a rewrite re-arms it" "got: $out" ;;
esac

# A package inside a registered root inherits its entry (braves-save Step 0),
# and reads the root's CONTEXTO.md, not one of its own.
setup_home
write_contexto 'nested
'
out=$(run_hook braves-handoff.sh "{\"cwd\":\"$PROJECT/pkg\"}")
case "$out" in
  *"BRAVES HANDOFF (TEST)"*"nested"*) pass "handoff: a nested path inherits the project" ;;
  *) fail "handoff: a nested path inherits the project" "got: $out" ;;
esac

# An unregistered directory must never receive another project's handoff.
setup_home
write_contexto 'unrelated
'
out=$(run_hook braves-handoff.sh "{\"cwd\":\"$HOME\"}")
expect_silent "handoff: stays silent outside a registered project" "$out"

# A moved repo: the file came along, the registry still points at the old path.
# The hook must point at it without ever printing what is inside — an
# unregistered repo could have arrived as a clone, handoff included.
setup_home
MOVED="$HOME/moved-repo"
mkdir -p "$MOVED/.git"
printf 'secreto que no debe volcarse\n' > "$MOVED/CONTEXTO.md"
out=$(run_hook braves-handoff.sh "{\"cwd\":\"$MOVED\"}")
case "$out" in
  *"secreto que no debe volcarse"*)
    fail "handoff: an unregistered repo is flagged, never printed" "it printed the block" ;;
  *"not registered in braves-skills.json"*)
    pass "handoff: an unregistered repo is flagged, never printed" ;;
  *) fail "handoff: an unregistered repo is flagged, never printed" "got: $out" ;;
esac

# Same repo, no handoff in it: nothing to flag, so nothing to say.
rm -f "$MOVED/CONTEXTO.md"
out=$(run_hook braves-handoff.sh "{\"cwd\":\"$MOVED\"}")
expect_silent "handoff: an unregistered repo with no handoff stays silent" "$out"

# --- braves-context -------------------------------------------------------

setup_home
mkdir -p "$HOME/.claude/braves-ctx"

# No cached percentage means the window usage is genuinely unknown. Saying
# nothing is the contract; a hardcoded window is the bug this replaced.
out=$(run_hook braves-context.sh '{"session_id":"sid"}')
expect_silent "context: silent when no percentage was cached" "$out"

printf '12' > "$HOME/.claude/braves-ctx/sid.pct"
out=$(run_hook braves-context.sh '{"session_id":"sid"}')
expect_silent "context: silent below the threshold" "$out"

printf '70' > "$HOME/.claude/braves-ctx/sid.pct"
out=$(run_hook braves-context.sh '{"session_id":"sid"}')
case "$out" in
  *"BRAVES CONTEXT CHECKPOINT"*"70%"*) pass "context: fires past the threshold, with the real percentage" ;;
  *) fail "context: fires past the threshold, with the real percentage" "got: $out" ;;
esac

# Same level twice must not nag twice.
out=$(run_hook braves-context.sh '{"session_id":"sid"}')
expect_silent "context: does not repeat at the same level" "$out"

# It runs on UserPromptSubmit, where plain stdout reaches Claude and the user
# sees nothing. On Stop the only way to reach Claude was to block, which Claude
# Code shows the user as "Stop hook error" with the instruction dumped raw. So
# the output must stay plain text: a decision/reason envelope means it regressed
# to the shape that leaked onto the user's screen.
printf '95' > "$HOME/.claude/braves-ctx/sid2.pct"
out=$(run_hook braves-context.sh '{"session_id":"sid2"}')
case "$out" in
  *'"decision"'*|*'"reason"'*|*'"hookSpecificOutput"'*)
    fail "context: speaks to Claude as plain text, not as a block decision" "got JSON: $out" ;;
  *"BRAVES CONTEXT CHECKPOINT"*)
    pass "context: speaks to Claude as plain text, not as a block decision" ;;
  *) fail "context: speaks to Claude as plain text, not as a block decision" "got: $out" ;;
esac

# The checkpoint now rides on the user's own message, so it must never tell
# Claude to drop what they asked for.
case "$out" in
  *"Answer what the user actually asked"*) pass "context: tells Claude to answer the user first" ;;
  *) fail "context: tells Claude to answer the user first" "got: $out" ;;
esac

# It is wired to UserPromptSubmit, and the Stop lane keeps only the sound.
if jq -e '.hooks.UserPromptSubmit[0].hooks[0].command | contains("braves-context.sh")' "$ROOT/hooks/hooks.json" >/dev/null &&
   ! jq -e '[.hooks.Stop[].hooks[].command] | join(" ") | contains("braves-context.sh")' "$ROOT/hooks/hooks.json" >/dev/null; then
  pass "context: wired to UserPromptSubmit, not to Stop"
else
  fail "context: wired to UserPromptSubmit, not to Stop" "hooks.json still runs the checkpoint on Stop"
fi

# --- braves-voice ---------------------------------------------------------

# A fake `say` records what it was told to read, and a fake `uname` makes the
# hook believe it is on a Mac, so CI on Linux runs the same cases.
setup_voice() {
  setup_home
  mkdir -p "$HOME/bin" "$HOME/apps/BravesTalk.app"
  printf '#!/bin/sh\necho Darwin\n' > "$HOME/bin/uname"
  # shellcheck disable=SC2016 # $HOME must expand when the stub runs, not now
  printf '#!/bin/sh\ncat > "$HOME/said.tmp"; mv "$HOME/said.tmp" "$HOME/said"; sleep 5\n' > "$HOME/bin/say"
  chmod +x "$HOME/bin/uname" "$HOME/bin/say"
  printf '{ "voice_replies": { "enabled": true } }' > "$HOME/.claude/braves-skills.json"
}

# speak <answer> — prints what `say` received; returns the hook's exit code.
speak() {
  rm -f "$HOME/said"
  jq -n --arg m "$1" '{session_id: "mine", last_assistant_message: $m}' |
    PATH="$HOME/bin:$PATH" BRAVES_APPS_DIR="$HOME/apps" \
    CLAUDE_CODE_ENTRYPOINT="${ENTRYPOINT:-cli}" sh "$ROOT/hooks/braves-voice.sh" speak || return 1
  tries=0
  while [ ! -f "$HOME/said" ] && [ "$tries" -lt 30 ]; do sleep 0.1; tries=$((tries + 1)); done
  cat "$HOME/said" 2>/dev/null
}

setup_voice
# shellcheck disable=SC2016 # the backticks are Markdown under test
out=$(speak '## Listo

Mira `hooks/deep/braves-voice.sh` y [la guía](https://example.com/x).

```sh
rm -rf secreto
```

| Columna | Otra |
|---|---|

- Tests y/o CI: **bien**')
want='Listo. [[slnc 350]] Mira braves-voice.sh y la guía. [[slnc 350]] Tests y/o CI: bien.'
if [ "$out" = "$want" ]; then pass "voice: reads the prose, skips code, tables, links and paths"
else fail "voice: reads the prose, skips code, tables, links and paths" "got: $out"; fi

# gone <pid> — waits up to 3s for the process to finish dying.
gone() {
  tries=0
  while kill -0 "$1" 2>/dev/null; do
    [ "$tries" -lt 30 ] || return 1
    sleep 0.1; tries=$((tries + 1))
  done
}

read -r pid _ < "$HOME/.claude/braves-voice.pid"
if kill -0 "$pid" 2>/dev/null; then
  sh "$ROOT/hooks/braves-voice.sh" hush
  if ! gone "$pid"; then fail "voice: a new prompt silences it" "say is still running"
  else pass "voice: a new prompt silences it"; fi
else
  fail "voice: a new prompt silences it" "say was not running under the recorded pid"
fi

# Closing another session must not cut this one off; closing this one must.
speak "Hola." >/dev/null
read -r pid _ < "$HOME/.claude/braves-voice.pid"
run_hook braves-voice.sh '{"session_id":"other"}' end >/dev/null
sleep 0.3
if ! kill -0 "$pid" 2>/dev/null; then
  fail "voice: only its own session's end silences it" "another session cut it off"
else
  run_hook braves-voice.sh '{"session_id":"mine"}' end >/dev/null
  if gone "$pid"; then pass "voice: only its own session's end silences it"
  else fail "voice: only its own session's end silences it" "it kept talking"; fi
fi

# A recycled pid must never cost the user some other process.
sleep 5 & other=$!
printf '%s' "$other" > "$HOME/.claude/braves-voice.pid"
sh "$ROOT/hooks/braves-voice.sh" hush
if kill -0 "$other" 2>/dev/null; then pass "voice: hush only ever kills say"
else fail "voice: hush only ever kills say" "it killed an unrelated process"; fi
kill "$other" 2>/dev/null
wait "$other" 2>/dev/null

long=$(i=0; while [ "$i" -lt 60 ]; do printf 'Esta es la frase %s. ' "$i"; i=$((i + 1)); done)
out=$(speak "$long

¿Lo publico?")
case "$out" in
  *"frase 59"*) fail "voice: cuts a long answer but keeps the closing question" "it read everything" ;;
  *". [[slnc 350]] ¿Lo publico?") pass "voice: cuts a long answer but keeps the closing question" ;;
  *) fail "voice: cuts a long answer but keeps the closing question" "got: $out" ;;
esac

# Same promise when the question shares the paragraph, or is itself long.
asks=$(i=0; while [ "$i" -lt 60 ]; do printf 'muy '; i=$((i + 1)); done)
out=$(speak "$long ¿Es ${asks}${asks}largo?")
case "$out" in
  *"frase 59"*) fail "voice: keeps a long question inside the last paragraph" "it read everything" ;;
  *"largo?") pass "voice: keeps a long question inside the last paragraph" ;;
  *) fail "voice: keeps a long question inside the last paragraph" "got: $out" ;;
esac

out=$(speak 'Mira hooks/braves-voice.sh, 24/7. Si x < 5 y z > 3, a | b.

Archivo | Estado
--- | ---
main.py | listo

Fin.')
want='Mira braves-voice.sh, 24/7. Si x < 5 y z > 3, a | b. [[slnc 350]] Fin.'
if [ "$out" = "$want" ]; then pass "voice: short paths, comparisons and borderless tables"
else fail "voice: short paths, comparisons and borderless tables" "got: $out"; fi

# Each of these must exit non-zero, which is what makes hooks.json play the tone.
expect_mute() {
  if out=$(speak "Hola."); then fail "$1" "it spoke: $out"; else pass "$1"; fi
}
if speak '```
solo código
```' >/dev/null; then fail "voice: an answer with no prose falls back to the tone" "it spoke"
else pass "voice: an answer with no prose falls back to the tone"; fi
ENTRYPOINT=sdk-cli; expect_mute "voice: silent in headless runs"; ENTRYPOINT=cli
printf '{}' > "$HOME/.claude/braves-skills.json"
expect_mute "voice: off unless the user enabled it"
setup_voice; rm -rf "$HOME/apps/BravesTalk.app"
expect_mute "voice: off without BravesTalk or Handy"
mkdir "$HOME/apps/Handy.app"
out=$(speak "Hola.")
if [ "$out" = "Hola." ]; then pass "voice: works with Handy too"; else fail "voice: works with Handy too" "got: $out"; fi

# The respelling is for the Spanish voice: in English it would break the word.
printf '{ "language": "es", "voice_replies": { "enabled": true } }' > "$HOME/.claude/braves-skills.json"
es=$(speak "El commit está en GitHub, sin debug.")
printf '{ "language": "en", "voice_replies": { "enabled": true } }' > "$HOME/.claude/braves-skills.json"
en=$(speak "The commit is on GitHub.")
if [ "$es" = "El cómit está en guítjab, sin debug." ] && [ "$en" = "The commit is on GitHub." ]; then
  pass "voice: respells English terms only for a Spanish voice"
else fail "voice: respells English terms only for a Spanish voice" "got: $es / $en"; fi

if jq -e '[.hooks.Stop[].hooks[].command] | length == 1 and (.[0] | test("braves-voice.sh\" speak \\|\\| .*braves-sound.sh\" done"))' "$ROOT/hooks/hooks.json" >/dev/null; then
  pass "voice: the done tone is the fallback, never a second sound"
else
  fail "voice: the done tone is the fallback, never a second sound" "check hooks.Stop in hooks.json"
fi

printf '\n%s passed, %s failed\n' "$PASSED" "$FAILED"
[ "$FAILED" -eq 0 ]
