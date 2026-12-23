#!/bin/sh
# braves-skills voice replies: read Claude's answer aloud with the system voice.
#   braves-voice.sh speak  -> Stop: speak the answer, detached. Exits 1 when it
#                             has nothing to say, so hooks.json falls back to
#                             the "done" tone and the two never overlap.
#   braves-voice.sh hush   -> UserPromptSubmit / SessionEnd: stop talking.
#
# Costs no tokens: Claude Code hands the finished answer to the Stop hook, and
# `say` reads it locally.
#
# Opt-in ("voice_replies": { "enabled": true } in ~/.claude/braves-skills.json)
# and only for people who dictate with BravesTalk or Handy, the app it is
# forked from. macOS only.
#
# `say` runs WITHOUT -v on purpose: Siri voices cannot be picked by name (an
# unknown name silently falls back to the basic voice), but `say` does use one
# when it is the system voice. So the voice is chosen in System Settings.
ACTION="$1"
CONFIG="$HOME/.claude/braves-skills.json"
PIDFILE="$HOME/.claude/braves-voice.pid"

hush() {
  [ -f "$PIDFILE" ] || return 0
  pid=$(cat "$PIDFILE" 2>/dev/null)
  rm -f "$PIDFILE"
  # The pid may have been recycled since: only ever kill a `say`.
  case "$(ps -o command= -p "${pid:-0}" 2>/dev/null)" in
    *say\ -f\ -*) kill "$pid" 2>/dev/null ;;
  esac
  return 0
}

if [ "$ACTION" = "hush" ]; then
  hush
  exit 0
fi
[ "$ACTION" = "speak" ] || exit 1

payload=$(cat)
[ -f "$CONFIG" ] || exit 1
[ "$(uname -s)" = "Darwin" ] || exit 1
command -v python3 >/dev/null 2>&1 || exit 1

# Headless runs (claude -p, the SDK, the evals) have nobody listening.
case "$CLAUDE_CODE_ENTRYPOINT" in sdk*) exit 1 ;; esac

APPS="${BRAVES_APPS_DIR:-/Applications}"
[ -d "$APPS/BravesTalk.app" ] || [ -d "$APPS/Handy.app" ] ||
  [ -d "$HOME/Applications/BravesTalk.app" ] ||
  [ -d "$HOME/Applications/Handy.app" ] || exit 1

text=$(BRAVES_HOOK_PAYLOAD="$payload" python3 - <<'PY'
import json, os, re

try:
    with open(os.path.expanduser("~/.claude/braves-skills.json")) as f:
        cfg = json.load(f).get("voice_replies") or {}
    message = json.loads(os.environ["BRAVES_HOOK_PAYLOAD"]).get("last_assistant_message") or ""
except (OSError, ValueError, AttributeError):
    raise SystemExit(0)
if cfg.get("enabled") is not True:
    raise SystemExit(0)

MAX_CHARS = 600  # roughly 40 seconds of speech


def shorten_path(match):
    path = match.group(0)
    # "y/o" and "24/7" are words; anything longer is a path nobody wants read.
    if path.count("/") == 1 and path[0] not in "/~.":
        return path
    return path.rstrip("/").rsplit("/", 1)[-1]


def speakable(line):
    line = re.sub(r"^\s*(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)+", "", line)
    line = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", line)
    line = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", line)
    line = re.sub(r"https?://\S+", "", line)
    line = re.sub(r"[~.\w-]*(?:/[\w.@-]+)+/?", shorten_path, line)
    line = re.sub(r"\*\*|__|[`*]", "", line)
    line = re.sub(r"<[^>]+>|\[\[|\]\]", "", line)  # [[...]] are commands to `say`
    line = re.sub(r"\s+", " ", line).strip()
    if not re.search(r"\w", line):
        return ""
    return line if line[-1] in ".:;!?…" else line + "."


message = re.sub(r"(?ms)^\s*(```|~~~).*?(^\s*\1|\Z)", "", message)
lines = [speakable(l) for l in message.splitlines()
         if not re.match(r"\s*(\||[-*_]{3,}\s*$)", l)]
lines = [l for l in lines if l]
if not lines:
    raise SystemExit(0)

# A long answer is cut, but a closing question is what the user has to act on.
closing = lines[-1] if len(lines) > 1 and "?" in lines[-1] else ""
if len(closing) > MAX_CHARS // 2:
    closing = ""
body = " ".join(lines[:-1] if closing else lines)
budget = MAX_CHARS - len(closing)
if len(body) > budget:
    body = body[:budget]
    ends = [m.end() for m in re.finditer(r"[.!?…:;](?=\s)", body)]
    body = body[:ends[-1]] if ends else body.rsplit(" ", 1)[0]
print((body + " " + closing).strip())
PY
)
[ -n "$text" ] || exit 1

hush
# Detached, with every stream closed, so the hook never holds up the turn.
( printf '%s\n' "$text" | nohup say -f - >/dev/null 2>&1 &
  echo $! > "$PIDFILE" )
exit 0
