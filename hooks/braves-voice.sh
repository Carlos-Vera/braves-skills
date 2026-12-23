#!/bin/sh
# braves-skills voice replies: read Claude's answer aloud with the system voice.
#   braves-voice.sh speak  -> Stop: speak the answer, detached. Exits 1 when it
#                             has nothing to say, so hooks.json falls back to
#                             the "done" tone and the two never overlap.
#   braves-voice.sh hush   -> UserPromptSubmit: stop talking, whichever session
#                             started it, because the user is busy now.
#   braves-voice.sh end    -> SessionEnd: stop talking only if this session
#                             started it.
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
  read -r pid _ < "$PIDFILE"
  rm -f "$PIDFILE"
  # The pid may have been recycled since: only ever kill a `say`.
  case "$(ps -o command= -p "${pid:-0}" 2>/dev/null)" in
    say\ -f\ -|*/say\ -f\ -) kill "$pid" 2>/dev/null ;;
  esac
  return 0
}

if [ "$ACTION" = "hush" ]; then
  hush
  exit 0
fi

payload=$(cat)
session=$(printf '%s' "$payload" | tr -d '\n' |
  sed -n 's/^[^{]*{[^{]*"session_id"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')

if [ "$ACTION" = "end" ]; then
  [ -f "$PIDFILE" ] && read -r _ owner < "$PIDFILE"
  [ -n "$session" ] && [ "$owner" = "$session" ] && hush
  exit 0
fi
[ "$ACTION" = "speak" ] || exit 1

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
        config = json.load(f)
    cfg = config.get("voice_replies") or {}
    message = json.loads(os.environ["BRAVES_HOOK_PAYLOAD"]).get("last_assistant_message") or ""
except (OSError, ValueError, AttributeError):
    raise SystemExit(0)
if cfg.get("enabled") is not True:
    raise SystemExit(0)

MAX_CHARS = 600  # roughly 40 seconds of speech
PAUSE = " [[slnc 350]] "  # between paragraphs, or they run into each other

# English terms the Spanish Siri voice garbles, respelled the way they sound.
# Only words checked by transcribing the audio: it says most terms fine as is.
SPANISH_RESPELL = {"commit": "cómit", "commits": "cómits", "bug": "bag",
                   "github": "guítjab", "worktree": "uórktri"}


def shorten_path(match):
    path = match.group(0)
    name = path.rstrip("/").rsplit("/", 1)[-1]
    # "y/o" and "24/7" are words; a path is longer, rooted or ends in a file.
    if path.count("/") == 1 and path[0] not in "/~." and not re.search(r"\.\w", name):
        return path
    return name


def speakable(line):
    line = re.sub(r"^\s*(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)+", "", line)
    line = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", line)
    line = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", line)
    line = re.sub(r"https?://\S+", "", line)
    # Anchored to the token start: unanchored it goes quadratic on long tokens.
    line = re.sub(r"(?<![~.\w-])[~.\w-]*(?:/[\w.@-]+)+/?", shorten_path, line)
    line = re.sub(r"\*\*|__|[`*]", "", line)
    line = re.sub(r"</?[a-zA-Z][^<>]*>|\[\[|\]\]", "", line)  # [[...]] are commands to `say`
    line = re.sub(r"\s+", " ", line).strip()
    if not re.search(r"\w", line):
        return ""
    return line if line[-1] in ".:;!?…" else line + "."


message = re.sub(r"(?ms)^\s*(```|~~~).*?(^\s*\1|\Z)", "", message)
prose, in_table = [], False
for line in message.splitlines():
    if "|" in line and re.fullmatch(r"[\s|:-]*-[\s|:-]*", line):
        # The delimiter row is what makes it a table: drop its header too.
        if prose and "|" in prose[-1]:
            prose.pop()
        in_table = True
        continue
    in_table = in_table and "|" in line
    if not in_table and not re.match(r"\s*(\||[-*_]{3,}\s*$)", line):
        prose.append(line)
lines = [l for l in map(speakable, prose) if l]
if not lines:
    raise SystemExit(0)

# A long answer is cut, but a closing question is what the user has to act on.
body, closing = "\n".join(lines), ""
last = re.split(r"(?<=[.!?…])\s+", lines[-1])[-1]
if "?" in last:
    body, closing = body[:-len(last)].rstrip(), last
budget = max(MAX_CHARS - len(closing), 0)
if len(body) > budget:
    body = body[:budget]
    ends = [m.end() for m in re.finditer(r"[.!?…:;](?=\s|$)", body)]
    body = body[:ends[-1]] if ends else body.rsplit(" ", 1)[0]
spoken = (body + "\n" + closing).strip()
if config.get("language") == "es":
    spoken = re.sub(r"\b(%s)\b" % "|".join(SPANISH_RESPELL),
                    lambda m: SPANISH_RESPELL[m.group(0).lower()], spoken, flags=re.I)
print(spoken.replace("\n", PAUSE))
PY
)
[ -n "$text" ] || exit 1

hush
# Detached, with every stream closed, so the hook never holds up the turn.
( printf '%s\n' "$text" | nohup say -f - >/dev/null 2>&1 &
  echo "$! $session" > "$PIDFILE" )
exit 0
