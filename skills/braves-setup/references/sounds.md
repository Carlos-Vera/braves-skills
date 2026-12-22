# Picking the alert sounds

- **On macOS**: ask whether they want to pick the sounds
  themselves. If they decline, use the defaults `Illuminate`
  (permission) and `Stargaze` (done). If they accept, play them a
  batch — the hook has a preview mode that announces each tone by
  number and localized name, spoken in the user's `language`, then
  plays it:
  ```bash
  sh "<skill-dir>/../../hooks/braves-sound.sh" preview Illuminate Stargaze Glass Complete
  ```
  Enumerate the catalogs at runtime (`ls`), never from a hardcoded
  list, since Apple changes the sets between releases:
  ```
  /System/Library/Sounds/*.aiff                      # 14 alert sounds
  $TL/Ringtones/*.m4r                                # ringtones
  $TL/AlertTones/Modern/*.m4r                        # short cues
  $TL/AlertTones/Classic/*.m4r                       # short cues
  # TL=/System/Library/PrivateFrameworks/ToneLibrary.framework/Versions/A/Resources
  ```
  There are ~120 of them: never dump the whole list or preview it in
  one go. Offer 4-6 per round, ask which one they liked, and let them
  ask for more. Pass **file base names** (`Illuminate`, `News Flash`)
  — no extension, no path — and store that same name in the config;
  the hook resolves the path and the display name on its own.
- **On Windows or Linux**: nothing to choose — Windows plays the
  standard system sounds (Exclamation for permission, Asterisk for
  done) and Linux falls back to `paplay`. Save the macOS defaults
  anyway so the same config works on a Mac later.

Save `"sounds": { "permission": "Illuminate", "done": "Stargaze" }`.
