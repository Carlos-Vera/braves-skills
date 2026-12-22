# This toolbox runs inside agy too

`agy plugin install <path to this repo>` imports all 20 skills, and Gemini
then calls them by name. That is what the `plugin.json` symlink at the repo
root is for — agy looks for the manifest there, Claude Code looks in
`.claude-plugin/`, and the symlink lets one file serve both. Don't delete
it.

Only `skills` crosses over: hooks, agents, commands and MCP servers are
skipped, so the `CONTEXTO.md` handoff and the context checkpoint stay on
the Claude Code side. The import is a copy, so re-run the install after
changing a skill.
