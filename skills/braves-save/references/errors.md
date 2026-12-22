# Errors and prerequisites

## Error Handling

- If Gemini Notebook authentication fails: save memories locally, skip the
  notebook upload, warn the user
- If the Brain notebook was deleted: recreate it and update the saved ID
- If the notebook registered for the project no longer exists: say which
  project and tag it belonged to, then offer to pick another or create it —
  never fall back to whichever notebook is at hand
- If the project resolves to no tag and the user can't be asked (unattended
  run): save locally with no prefix and skip the upload; an untagged log is
  recoverable, one in the wrong notebook is not
- If there's nothing significant to save: just say so, don't force empty
  memories
- If the `notebooklm` CLI isn't found: try `~/.local/bin/notebooklm`; if
  that fails, point the user to the braves-notebook install (`uv tool`)
- If the sessions directory can't be created: warn the user, don't fall back
  to `/tmp`
- If a stored notebook ID fails validation: warn the user it may be
  corrupted, ask them to run `notebooklm list --json` to get the correct ID
- If the CLI has no `label` command (notebooklm-py < 0.8.0): upload without a
  label, say so once, and suggest upgrading — never fail the save over it
- If the label registered for the project no longer exists in the notebook:
  say which one is missing and offer the current list; never silently pick a
  neighbouring label

## Prerequisites

This skill requires the `notebooklm-py` CLI (only if `notebooklm.enabled` is
`true`). See the braves-notebook skill for setup instructions:
1. Install: `uv tool install "notebooklm-py[browser]"` plus Chromium for
   Playwright (exact commands in braves-notebook)
2. Authenticate with braves-notebook's login script, not `notebooklm login`
3. The skill handles everything else automatically on first run

### CLI Integrity Verification

Before first use in any session, verify the notebooklm CLI is legitimate:
1. Run: `which notebooklm || echo 'not found'` to locate the binary
2. Verify `uv tool list` shows `notebooklm-py` and that the binary resolves
   into `$(uv tool dir)/notebooklm-py/` (`readlink "$(which notebooklm)"`)
3. If the binary exists but isn't that uv tool, warn the user it may not be
   legitimate and do NOT run it
