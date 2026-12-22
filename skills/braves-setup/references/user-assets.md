# The user's own skills, MCPs and plugins

## Adoption

**Adoption of own skills, MCPs and plugins** — same behavior for the
three kinds of user assets. Always evaluate redundancy in one line,
adopt only with explicit approval, item by item; for redundant ones,
say what they collide with and suggest retiring (the user's decision,
never delete without permission).
- **Skills**: list the directories under `~/.claude/skills/` and the
  project's `.claude/skills/` that do NOT belong to the toolbox or to
  known plugins. Adopt = copy to `skills/<name>/` inside the
  braves-skills plugin and add to the `skills` array in
  `.claude-plugin/plugin.json`.
- **MCPs**: read the user's configured servers (`claude mcp list`)
  that are NOT in the curated set in `mcps.md`. Adopt = append the server to
  the curated list in `mcps.md`, next to this file (name, one-line purpose,
  install command with `PASTE_YOUR_KEY_HERE` for any secret) and
  record it in the config's `mcps`.
- **Plugins**: list installed plugins (`claude plugin list` or
  `~/.claude/plugins/`) that aren't braves-skills itself. Adopt =
  record the name in the config's `plugins` so setup on another
  machine offers to install them as part of the user's standard kit.

## Usage check

**Usage check (re-runs only)** — for each configured MCP, adopted or
user skill, and installed plugin, find its last use by searching the
session transcripts in `~/.claude/projects/*/*.jsonl` (`rg -l
"mcp__<server>__"` for MCPs; the skill/plugin name for the rest) and
taking the newest matching file's mtime. Report every item unused
for 30+ days with the days since last use. An item that never
appears must still get a number: report its install age (directory
birth time, `stat -f %B` on macOS) plus how many days the retained
history covers (oldest transcript's age) — e.g. "installed 90 days
ago, no use in the 45 days of history". Then ask item by item
whether to uninstall/retire it
(`claude mcp remove <name>`, delete the skill directory, `claude
plugin uninstall <name>`). Before each removal, check what it
collides with and say in one line how things end up: what else
references it (hooks, other skills' SKILL.md, config entries, index
skills) and what covers the gap afterwards — a native feature, a
toolbox skill, or nothing (a real loss the user accepts). After
removing, fix or flag any dangling reference found. Never remove
anything without an explicit yes, and keep `mcps`, `plugins` and
`adopted_skills` in the config in sync with the outcome.
