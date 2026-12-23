import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Account, Gemini, Lang, News, Pull, Turn } from '../types'

import { LABELS, NEWS_TTL, accountOf, commitTitle, fmtDuration, isCommit, langOf, leavesFolder, parseGemini, parsePull, planOf, tildePath, untilReset } from './format'
import type { View } from './format'
import { STAGE_ROWS } from './mascot'

const PANE = 'braves-panel'
const TITLE = 'Braves'
// Wide enough for the context row (label, 12-cell bar, % and tokens) on one line.
const WIDTH = 48
const GEMINI_SCRIPT = '$HOME/.claude/skills/braves-skills/scripts/gemini-dispatch.sh'

const turns = atom({ plugin: 'braves-panel', key: 'turns' } as const, [] as Turn[])
const tools = atom({ plugin: 'braves-panel', key: 'tools' } as const, {} as Record<string, number>)
const branch = atom({ plugin: 'braves-panel', key: 'branch' } as const, '')
const pull = atom({ plugin: 'braves-panel', key: 'pull' } as const, null as Pull | null)
const now = atom({ plugin: 'braves-panel', key: 'now' } as const, 0)
const lang = atom({ plugin: 'braves-panel', key: 'lang' } as const, 'es' as Lang)
const account = atom({ plugin: 'braves-panel', key: 'account' } as const, null as Account | null)
const isWorking = atom({ plugin: 'braves-panel', key: 'isWorking' } as const, false)
const isOpen = atom({ plugin: 'braves-panel', key: 'isOpen' } as const, false)
// Rows the pane shows at once; only ui.scroll tells, 0 until it does.
const news = atom({ plugin: 'braves-panel', key: 'news' } as const, [] as News[])
// A sprint: SPRINT or more agents running at once, or that many open tasks while Claude works.
// The mascot jogs instead of typing. `sprint` itself is the demo's switch (/braves-panel sprint).
const sprint = atom({ plugin: 'braves-panel', key: 'sprint' } as const, false)
const crowd = atom({ plugin: 'braves-panel', key: 'crowd' } as const, 0)
const tasks = atom({ plugin: 'braves-panel', key: 'tasks' } as const, 0)
const SPRINT = 3
const gemini = atom({ plugin: 'braves-panel', key: 'gemini' } as const, null as Gemini | null)
// What Zeus should do next; the panel's Client plays it when `n` moves.
const cue = atom({ plugin: 'braves-panel', key: 'cue' } as const, { name: 'hello', n: 0 })

async function refreshLang($: EngineInterface) {
  const r = await $.process.run(['sh', '-c', 'cat "$HOME/.claude/braves-skills.json" 2>/dev/null'], { timeoutMs: 2000 })
  await update($, lang, () => langOf(r.stdout))
}

async function refreshAccount($: EngineInterface) {
  const [home, auth] = await Promise.all([
    $.process.run(['sh', '-c', 'printf %s "$HOME"'], { timeoutMs: 2000 }),
    $.process.run(['sh', '-c', 'claude auth status 2>/dev/null'], { timeoutMs: 5000 }),
  ])
  await update($, account, () => accountOf(auth.stdout, home.stdout))
}

// The PR belongs to its branch: a new branch drops it, whoever noticed the change.
async function refreshBranch($: EngineInterface) {
  const r = await $.process.run(['git', 'branch', '--show-current'], { cwd: await $.session.cwd(), timeoutMs: 2000 })
  const next = r.exitCode === 0 ? r.stdout.trim() || 'HEAD' : ''
  if ((await read($, branch)) !== next) await update($, pull, () => null)
  await update($, branch, () => next)
  return next
}

// HEAD's last move (a checkout, a commit): tells a switch and back from never having left.
async function lastMove($: EngineInterface) {
  const r = await $.process.run(['git', 'reflog', '-1', '--date=unix', '--format=%gd %gs', 'HEAD'], { cwd: await $.session.cwd(), timeoutMs: 2000 })
  return r.stdout
}

// Needs gh and the network. gh picks the branch itself: naming it would lose the PRs of forks and of
// branches pushed under another name. A failure other than "no PR" keeps the last answer.
async function refreshPull($: EngineInterface) {
  const moved = await lastMove($)
  const asked = await refreshBranch($)
  const r = await $.process.run(['gh', 'pr', 'view', '--json', 'number,state,mergeable,statusCheckRollup'], { cwd: await $.session.cwd(), timeoutMs: 10000 })
  // Switched while gh was answering: the answer may be the other branch's.
  if ((await refreshBranch($)) !== asked || (await lastMove($)) !== moved) return
  if (r.exitCode !== 0 && !/no pull requests/i.test(r.stderr)) return
  const next = r.exitCode === 0 ? parsePull(r.stdout) : null
  const prev = await read($, pull)
  if (JSON.stringify(prev) === JSON.stringify(next)) return
  await update($, pull, () => next)
  // Only the checks finishing is news, not the state it was already in.
  if (!next || prev?.number !== next.number || prev.state !== 'wait') return
  if (next.state === 'ok') say($, 'tests-pass'), tell($, 'green', `#${next.number}`)
  if (next.state === 'bad') say($, 'facepalm'), tell($, 'red', `#${next.number}`)
}

// The title of the commit just made, for a message that came from a file or a heredoc.
async function lastCommitTitle($: EngineInterface) {
  const r = await $.process.run(['git', 'log', '-1', '--format=%ct %s'], { cwd: await $.session.cwd(), timeoutMs: 2000 })
  const [, at, title] = /^(\d+) (.*)/.exec(r.stdout) ?? []
  // An older commit means this one landed in another folder.
  return at && Date.now() / 1000 - Number(at) < 60 ? title ?? '' : ''
}

async function refreshCrowd($: EngineInterface) {
  const n = (await $.agent.list()).filter(a => a.status === 'running' || a.status === 'pending').length
  if ((await read($, crowd)) !== n) await update($, crowd, () => n)
}

async function refreshGemini($: EngineInterface) {
  const r = await $.process.run(
    ['sh', '-c', `[ -f "${GEMINI_SCRIPT}" ] && sh "${GEMINI_SCRIPT}" --status "$1" 2>/dev/null`, 'sh', await $.session.cwd()],
    { timeoutMs: 2000 },
  )
  const next = parseGemini(r.stdout)
  const prev = await read($, gemini)
  if (next?.step && next.step !== prev?.step) tell($, 'gemini', next.step)
  if (JSON.stringify(prev) !== JSON.stringify(next)) await update($, gemini, () => next)
}

// What Zeus should do next; kept for the image-sheet mascot.
const motion = { still: false, typedAt: 0, failedAt: 0, fails: 0, searches: [] as number[], searchedAt: 0, notedAt: 0, readAt: 0 }
const MET = [
  'f="$HOME/.claude/braves-panel-met"; d=$(date +%F)',
  'if [ ! -f "$f" ]; then printf "%s\\n%s\\n" "$d" "$d" > "$f"; echo shy; exit 0; fi',
  'last=$(sed -n 1p "$f"); born=$(sed -n 2p "$f"); [ -n "$born" ] || born=$d; say=',
  'if [ "$last" != "$d" ]; then',
  '  if [ "${born#*-}" = "${d#*-}" ] && [ "$born" != "$d" ]; then say=birthday; last=$d',
  '  elif [ "$(date +%H)" -lt 12 ]; then say=morning; last=$d; fi',
  'fi',
  'printf "%s\\n%s\\n" "$last" "$born" > "$f"; echo $say',
].join('\n')
// ponytail: dangerous commands told by their text: a forced push, a hard reset, rm -rf, git clean -f, DROP.
const DANGER = /\brm\s+-[a-z]*r[a-z]*f|\brm\s+-[a-z]*f[a-z]*r|\bgit reset --hard\b|\bgit push\b.*(--force(?!-with-lease)|\s-f\b)|\bgit clean -[a-z]*f|\bdrop (table|database)\b/i

// The ticker keeps the latest few, newest first.
function tell($: EngineInterface, kind: News['kind'], detail = '') {
  void update($, news, list => [{ kind, detail, at: Date.now() }, ...list].slice(0, 6))
}

function say($: EngineInterface, name: string) {
  void update($, cue, c => ({ name, n: c.n + 1 }))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'braves-panel', description: 'Show or hide the Braves usage panel' })
    await refreshLang($)
    void refreshAccount($)
    await refreshBranch($)
    await update($, now, () => Date.now())
    // ponytail: 30 s tick only moves the clock; usage figures redraw on session.measure.
    $.clock.every(30000, () => void update($, now, () => Date.now()))
    // A local shell call every 3 s, same cadence class as bravesline's refreshInterval; no tokens.
    $.clock.every(3000, () => void refreshGemini($))
    // Bravesline asks as often; a finished turn does not, the checks run on their own time.
    void refreshPull($).catch(() => {})
    $.clock.every(60000, () => void refreshPull($).catch(() => {}))
    $.clock.every(2000, () => void refreshCrowd($))
    motion.still = (await $.settings.read()).prefersReducedMotion === true
    // The first session ever (no marker yet): the mascot meets you shyly instead of waving.
    // The marker's two lines: the last day it greeted you specially, and the day it was installed
    // (markers from before the second line date the install from today). Once a day at most: on the
    // install's anniversary the cake, else before noon the morning stretch.
    const met = await $.process.run(['sh', '-c', MET], { timeoutMs: 2000 })
    const first = met.stdout.trim()
    if (first === 'shy' || first === 'morning' || first === 'birthday') await update($, cue, c => ({ name: first, n: c.n + 1 }))
    await update($, isOpen, () => true)
    void $.ui.open({ id: PANE, title: TITLE, columns: WIDTH })
    return next(e)
  })

  on('command.run', { command: 'braves-panel' }, async ($, e) => {
    const L = LABELS[await read($, lang)]
    // `/braves-panel sprint`: the jog and its backdrops for 80 s (four scenes), to see them without a busy turn.
    if (e.args.trim() === 'sprint') {
      await update($, sprint, () => true)
      void $.clock.sleep(80000).then(() => update($, sprint, () => false))
      return { text: L.sprintDemo }
    }
    if (['peek', 'sit', 'lift', 'scratch', 'sleep', 'neo', 'shy', 'morning', 'helper', 'spin', 'tests-pass', 'push', 'scared', 'search', 'pet', 'party', 'dance', 'birthday', 'smoke', 'notes', 'read', 'box', 'stare', 'coffee', 'fish', 'sneeze'].includes(e.args.trim())) {
      const act = e.args.trim() as 'peek' | 'sit' | 'lift' | 'scratch' | 'sleep' | 'neo' | 'shy' | 'morning' | 'helper' | 'spin' | 'tests-pass' | 'push' | 'scared' | 'search' | 'pet' | 'party' | 'dance' | 'birthday' | 'smoke' | 'notes' | 'read' | 'box' | 'stare' | 'coffee' | 'fish' | 'sneeze'
      say($, act)
      return { text: L[act] }
    }
    const open = !(await read($, isOpen))
    await update($, isOpen, () => open)
    if (open) await $.ui.open({ id: PANE, title: TITLE, columns: WIDTH })
    else await $.ui.close({ id: PANE })
    return { text: open ? L.opened : L.closed }
  })

  on('tool.call', async ($, e, next) => {
    await update($, tools, all => ({ ...all, [e.tool]: (all[e.tool] ?? 0) + 1 }))
    // Open tasks: a TodoWrite list says them all; TaskCreate opens one, a TaskUpdate to completed/deleted closes one.
    if (e.tool === 'TodoWrite') void update($, tasks, () => (e.todos ?? []).filter((t: { status?: string }) => t.status !== 'completed').length)
    if (e.tool === 'TaskCreate') void update($, tasks, n => n + 1)
    if (e.tool === 'TaskUpdate' && (e.status === 'completed' || e.status === 'deleted')) void update($, tasks, n => Math.max(0, n - 1))
    // Claude needs you (a question) or has a plan ready: the mascot says so before it shows.
    if (e.tool === 'AskUserQuestion') say($, 'point'), tell($, 'ask', e.questions?.[0]?.question ?? '')
    if (e.tool === 'ExitPlanMode') say($, 'lightbulb'), tell($, 'plan')
    // A burst of searching (three reads or searches within 5 s, then 8 s quiet): the magnifying glass.
    if (['Grep', 'Glob', 'Read', 'WebSearch', 'WebFetch'].includes(e.tool)) {
      const t = Date.now()
      motion.searches = [...motion.searches.filter(at => t - at < 5000), t]
      if (motion.searches.length >= 3 && t - motion.searchedAt > 8000) (motion.searchedAt = t), say($, 'search')
    }
    // Claude writing the plan (plan mode keeps it in ~/.claude/plans/), or a PLAN.md: it takes notes.
    if ((e.tool === 'Write' || e.tool === 'Edit') && /\/\.claude\/plans\/|PLAN\.md$/i.test(e.file_path) && Date.now() - motion.notedAt > 20000)
      (motion.notedAt = Date.now()), say($, 'notes')
    const danger = e.tool === 'Bash' && DANGER.test(e.command)
    if (danger) say($, 'scared')
    // One or two subagents: the helper runs off with the job (three or more is a sprint).
    if (e.tool === 'Agent' && (await read($, crowd)) < SPRINT - 1) say($, 'helper')
    const r = await next(e)
    // Answered or reviewed: the headline has nothing left to say.
    if (e.tool === 'AskUserQuestion' || e.tool === 'ExitPlanMode') {
      const kind = e.tool === 'AskUserQuestion' ? 'ask' : 'plan'
      void update($, news, list => list.filter(n => n.kind !== kind))
    }
    // ponytail: a test run is told by its command; a pass gets a thumbs up, a failure the head scratch.
    const testing = e.tool === 'Bash' && /\b(pytest|vitest|jest|mocha|rspec|phpunit)\b|\b(go|cargo|npm|pnpm|yarn|bun|deno|plugin) test\b|\btests?\/\S+\.sh\b/.test(e.command)
    if (r.deny !== undefined) say($, 'disappointed'), tell($, 'deny', e.tool)
    else if (testing) say($, r.isError ? 'scratch' : 'tests-pass')
    else if (danger && !r.isError) say($, 'relief')
    else if (r.isError) {
      // A second failure within a minute is no longer a facepalm; a third one blows its top.
      motion.fails = Date.now() - motion.failedAt < 60000 ? motion.fails + 1 : 1
      say($, motion.fails >= 3 ? 'smoke' : motion.fails === 2 ? 'angry' : 'facepalm')
      tell($, 'error', e.tool)
      motion.failedAt = Date.now()
    }
    else if (e.tool === 'Bash') {
      // ponytail: reads the command text; a commit or a merge/release that went through.
      if (/\bgh (pr merge|release create)\b/.test(e.command)) say($, 'confetti'), tell($, 'ship')
      else if (isCommit(e.command)) say($, 'excited'), tell($, 'commit', commitTitle(e.command) || (leavesFolder(e.command) ? '' : await lastCommitTitle($)))
      else if (/\bgit push\b/.test(e.command)) say($, 'push')
    }
    return r
  })

  // Zeus watches you type; one cue per 400 ms keeps the panel from redrawing on every key.
  on('prompt.edit', async ($, e, next) => {
    const t = Date.now()
    // A huge paste lands on it like a box; a long prompt, it leans in to read (once every 15 s).
    if (!motion.still && e.inputText.length > 1000) say($, 'box')
    else if (!motion.still && e.text.length + e.inputText.length > 400 && t - motion.readAt > 15000) (motion.readAt = t), say($, 'read')
    if (!motion.still && t - motion.typedAt > 400) {
      motion.typedAt = t
      say($, 'typing')
    }
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    // A thank-you gets hearts instead of the usual hop.
    say($, /\b(gracias|thanks?|thank you|genial|excelente|bien hecho|te quiero|love)\b|❤/i.test(e.text) ? 'love' : 'jump')
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    await update($, isWorking, () => true)
    say($, 'thinking')
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (!e.agentId) {
      await update($, isWorking, () => false)
      if (e.reason === 'answer') say($, 'celebrate')
      else if (e.reason === 'aborted') say($, 'disappointed')
      else if (e.reason === 'error') say($, 'facepalm')
    }
    const u = e.usage
    if (u && !e.agentId) {
      const input = u.input_tokens + u.cache_read_input_tokens + u.cache_creation_input_tokens
      await update($, turns, list => [...list, { input, output: u.output_tokens }].slice(-50))
    }
    void refreshBranch($)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, now, () => Date.now())
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const { Box } = ui
    // Client and Raster are the terminal's; elsewhere the panel has nothing to draw with.
    if (!('Client' in ui)) return <Box />
    const { Client } = ui
    const [usage, list, used, br, pr, at, gem, lg, headlines, demo, agents, open] = await Promise.all([
      $.session.usage(), read($, turns), read($, tools), read($, branch), read($, pull), read($, now), read($, gemini), read($, lang), read($, news), read($, sprint), read($, crowd), read($, tasks),
    ])
    const [acct, model, version, cwd, working, next] = await Promise.all([
      read($, account), $.session.model(), $.session.version(), $.session.cwd(), read($, isWorking), read($, cue),
    ])
    // The body's own rows, as the engine gave them; no probe needed.
    const body = e.props.scroll?.bodyRows || undefined
    const L = LABELS[lg]
    const t = at || Date.now()
    const ctx = usage.context.percent
    // The terminal's rows (taller) only until the engine reports the body's.
    const rows = body ?? e.viewport?.rows ?? 30
    const fresh = headlines.filter(n => t - n.at < NEWS_TTL)
    const view: View = {
      lang: lg,
      still: motion.still,
      working,
      sprint: demo || agents >= SPRINT || (working && open >= SPRINT),
      cue: next,
      version: version.base ?? version.version,
      model,
      plan: acct?.plan ?? null,
      cwd: tildePath(cwd, acct?.home ?? ''),
      time: fmtDuration(t - usage.startedAt),
      branch: br,
      pull: pr,
      last: list.at(-1) ?? null,
      prev: list.slice(-4, -1).reverse(),
      ctx: ctx === undefined ? null : { percent: ctx, tokens: usage.context.tokens ?? 0, window: usage.context.window },
      total: list.reduce((s, x) => s + x.input + x.output, 0),
      prompts: list.length,
      rates: usage.rateLimits.map(r => ({
        label: r.kind === 'five_hour' ? L.last5h : r.kind === 'seven_day' ? L.last7d : r.kind,
        pct: r.percentUsed,
        reset: untilReset(r.resetsAt, t),
      })),
      billing: acct ? (acct.isSubscription ? 'subscription' : 'api') : planOf(usage.rateLimits, ctx !== undefined),
      usd: usage.cost?.usd ?? null,
      gemini: gem,
      tools: Object.entries(used).sort((a, b) => b[1] - a[1]),
      // The data above the tools takes 28 rows (36 with Gemini); the footer, the stage, its floor and the ticker (with news).
      room: Math.max(1, rows - (gem ? 36 : 28) - (pr ? 1 : 0) - STAGE_ROWS - (fresh.length ? 2 : 1)),
      news: fresh,
    }

    return (
      // viewport.rows is the whole terminal, not the pane: the body's own rows pin the footer.
      <Box flexDirection="column" height={body}>
        <Client key="panel" module="./panel.tsx" props={view} flexGrow={1} />
      </Box>
    )
  })
}
