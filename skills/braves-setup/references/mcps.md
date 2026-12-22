# MCP servers

**MCP servers** — offer to install a curated set of MCPs (multi-select,
none pre-selected). One line each:
- **Perplexity** — AI web search from the conversation. Needs
  `PERPLEXITY_API_KEY` (perplexity.ai → Settings → API).
- **Firecrawl** — crawl/scrape websites into clean markdown. Needs
  `FIRECRAWL_API_KEY` (firecrawl.dev).
- **Chrome DevTools** — frontend debugging: console, network,
  performance traces on a real Chrome. No key.
- **Playwright** — drive a browser: navigate, fill forms, test sites,
  automate flows. No key.
- **Codebase memory** — persistent code knowledge graph (who calls
  what, architecture queries). Binary install.
- **n8n** — build/validate/deploy n8n workflows. Needs the instance
  URL + API key (n8n → Settings → API).
- **Context7** — up-to-date library/framework docs fetched into the
  conversation. No key required.

For each one selected, help configure it. **Never ask the user to
paste an API key into the chat** (it would be exposed in the
conversation): install with the placeholder `PASTE_YOUR_KEY_HERE` as
the env value, then open `~/.claude.json` in their editor and point
them to the exact spot (`mcpServers.<name>.env.<VAR>`) to paste the
key themselves. Verify with `claude mcp list` once they confirm.
Use `pnpm dlx` if pnpm exists, else `npx -y`:
```bash
claude mcp add --scope user perplexity -e PERPLEXITY_API_KEY=PASTE_YOUR_KEY_HERE -- pnpm dlx server-perplexity-ask
claude mcp add --scope user firecrawl -e FIRECRAWL_API_KEY=PASTE_YOUR_KEY_HERE -- pnpm dlx firecrawl-mcp
claude mcp add --scope user chrome-devtools -- pnpm dlx chrome-devtools-mcp@latest
claude mcp add --scope user playwright -- pnpm dlx @playwright/mcp@latest
# Codebase memory: install the binary per
# github.com/DeusData/codebase-memory-mcp, then run:
codebase-memory-mcp install
# n8n (named instances, switchable without restarting Claude Code):
# create ~/.claude/n8n-instances/<alias>.json with N8N_API_URL and
# N8N_API_KEY (placeholder + user pastes in editor), then:
chmod 600 ~/.claude/n8n-instances/<alias>.json
# write the alias into ~/.claude/n8n-instances/active, then register
# the launcher:
claude mcp add --scope user n8n-mcp -- sh ~/.claude/skills/braves-skills/scripts/n8n-launcher.sh
claude mcp add --scope user context7 -- pnpm dlx @upstash/context7-mcp
```
Exception: if a credential already lives in a local file the user
controls (e.g. `~/.claude/n8n-instances/<alias>.json`), resolve it
with shell command substitution at run time instead of using the
placeholder — e.g.
`-e N8N_API_KEY="$(jq -r '.N8N_API_KEY' ~/.claude/n8n-instances/<alias>.json)"`.
Never paste the value as a literal into the command: a literal secret
lands in the tool call and is persisted in the session transcript.
Save the installed names in `"mcps": [...]`. Remind the user to
restart Claude Code so the new MCPs load.
