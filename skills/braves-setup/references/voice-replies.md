# Picking the voice for spoken replies

The hook reads with the **system voice**, so the user picks it in System
Settings → Accessibility → the spoken content section → System voice. The
basic voices sound robotic; recommend, in this order:

1. A **Siri** voice in their language.
2. Any voice marked **Premium** or **Enhanced**. Free, downloaded from the
   same list.

Siri voices only work as the system voice: `say -v` can't select them, and
given a name it doesn't know it falls back to the basic voice without an
error. Never add `-v` to the hook.

Play a sample once they've chosen, in their `language`:

```bash
say "Hola, así van a sonar mis respuestas."
```

What it reads: the prose of the answer. Code blocks, tables and URLs are
skipped; a path is read as its file name and inline code is read as text. A
long answer is cut at about 40 seconds, keeping the closing question. To turn it off, set `"voice_replies": { "enabled": false }`.

In Spanish, a few English terms the voice garbles (commit, bug, GitHub) are
respelled in `SPANISH_RESPELL`, in `hooks/braves-voice.sh`.
