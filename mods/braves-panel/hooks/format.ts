import type { Account, Gemini, Lang, News, Pull, Turn } from '../types'

// Pure helpers shared by the hooks module and the panel's drawing module.
export const LABEL = 15
export const BRAND = '#01b7af'
export const GEMINI_COLOR = '#af87ff' // bravesline's 256-colour 141

export const LABELS = {
  es: {
    session: 'SESIÓN', time: 'Tiempo', branch: 'Rama', noGit: 'Sin Git',
    tokens: 'TOKENS', lastPrompt: 'Último pedido', prompt: 'Pedido', prompts: 'pedidos',
    waitAnswer: 'sin respuestas aún', waitResponse: 'sin respuestas aún',
    context: 'CONTEXTO', used: 'Usado', tokensRow: 'Tokens',
    totals: 'TOTALES', sessionRow: 'Sesión', last5h: 'Últimas 5h', last7d: 'Últimos 7d',
    cost: 'COSTO', billing: 'Facturación', subscription: 'Suscripción', detecting: 'detectando…',
    wouldCost: 'Costaría', spent: 'Gastado', atApi: 'a precio de API',
    quiet: 'en silencio', model: 'Modelo', step: 'Paso', doing: 'Haciendo', elapsed: 'Tiempo', contextRow: 'Contexto',
    tools: 'HERRAMIENTAS', calls: 'usos', none: 'ninguna todavía',
    opened: 'Panel de Braves abierto.', closed: 'Panel de Braves cerrado.',
    plan: 'Plan listo para revisar', failed: 'falló', denied: 'denegado', commit: 'Commit', ship: 'Merge / release publicado', green: 'checks en verde', red: 'checks en rojo', prOk: 'checks en verde', prWait: 'checks en curso', prBad: 'checks en rojo', prConflict: 'con conflictos', prNone: 'sin checks', sprintDemo: 'Trotando 80 s por los cuatro paisajes.', peek: 'Se asoma por el borde.', sit: 'Se sienta en la orilla.', lift: 'Se asoma a revisar el código.', scratch: 'Se rasca la cabeza.', sleep: 'Se va a una esquina a dormir.', neo: 'Golpe arriba y onda expansiva.', shy: 'Se asoma tímido, como el primer día.', morning: 'Se despierta y se estira.', helper: 'Silba y sale corriendo un ayudante.', spin: 'Da vueltas hasta marearse.', 'tests-pass': 'Pulgar arriba: tests en verde.', push: 'Lanza un avioncito de papel.', scared: 'Se tapa los ojos.', search: 'Saca la lupa.', pet: 'Se sonroja.', party: 'Gorro de fiesta y confeti.', dance: 'Baila con lentes.', birthday: 'Pastel de aniversario.', smoke: 'Echa humo y se cae.', notes: 'Toma notas del plan.', read: 'Se acerca a leer.', box: 'Le cae una caja encima.', stare: 'Te sostiene la mirada.', coffee: 'Un café nocturno.', fish: 'Se pone a pescar.', sneeze: 'Estornuda.',
  },
  en: {
    session: 'SESSION', time: 'Time', branch: 'Branch', noGit: 'No Git',
    tokens: 'TOKENS', lastPrompt: 'Last prompt', prompt: 'Prompt', prompts: 'prompts',
    waitAnswer: 'no answers yet', waitResponse: 'no answers yet',
    context: 'CONTEXT', used: 'Used', tokensRow: 'Tokens',
    totals: 'TOTALS', sessionRow: 'Session', last5h: 'Last 5h', last7d: 'Last 7d',
    cost: 'COST', billing: 'Billing', subscription: 'Subscription', detecting: 'detecting…',
    wouldCost: 'Would cost', spent: 'Spent', atApi: 'at API prices',
    quiet: 'quiet', model: 'Model', step: 'Step', doing: 'Doing', elapsed: 'Elapsed', contextRow: 'Context',
    tools: 'TOOLS', calls: 'calls', none: 'none yet',
    opened: 'Braves panel opened.', closed: 'Braves panel closed.',
    plan: 'Plan ready to review', failed: 'failed', denied: 'denied', commit: 'Commit', ship: 'Merge / release shipped', green: 'checks passed', red: 'checks failed', prOk: 'checks passed', prWait: 'checks running', prBad: 'checks failed', prConflict: 'has conflicts', prNone: 'no checks', sprintDemo: 'Jogging 80 s through the four backdrops.', peek: 'Peeking past the edge.', sit: 'Sitting at the edge.', lift: 'Peeking into the code.', scratch: 'Scratching its head.', sleep: 'Off to a corner to sleep.', neo: 'A punch up and a shockwave.', shy: 'Peeking in shyly, like on day one.', morning: 'Waking up with a stretch.', helper: 'Whistles and a helper runs off.', spin: 'Spinning until it gets dizzy.', 'tests-pass': 'Thumbs up: tests are green.', push: 'Throws a paper plane.', scared: 'Covers its eyes.', search: 'Out comes the magnifying glass.', pet: 'Blushes.', party: 'Party hat and confetti.', dance: 'Dances in its sunglasses.', birthday: 'Anniversary cake.', smoke: 'Fumes and falls over.', notes: 'Takes notes on the plan.', read: 'Leans in to read.', box: 'A box lands on it.', stare: 'Holds your gaze.', coffee: 'A late-night coffee.', fish: 'Goes fishing.', sneeze: 'Sneezes.',
  },
} satisfies Record<Lang, Record<string, string>>

// Same thresholds as bravesline: context warns earlier than the rate windows.
export const colorFor = (pct: number, warn = 50, crit = 80) =>
  pct >= crit ? 'error' : pct >= warn ? 'warning' : 'success'

export const fmtTokens = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : `${n}`

export const fmtDuration = (ms: number) => {
  const min = Math.max(0, Math.floor(ms / 60000))
  const h = Math.floor(min / 60)
  return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : h > 0 ? `${h}h ${min % 60}m` : `${min}m`
}

export const bar = (pct: number, cells = 12) => {
  const full = Math.round((Math.min(100, Math.max(0, pct)) / 100) * cells)
  return '▰'.repeat(full) + '▱'.repeat(cells - full)
}

// Rate-limit windows only exist on a subscription; before the first response neither shows.
export const planOf = (rateLimits: readonly unknown[], hasResponse: boolean) =>
  rateLimits.length > 0 ? 'subscription' : hasResponse ? 'api' : 'unknown'

/** Reads `claude auth status`: a claude.ai login bills the subscription, anything else the API. */
export const accountOf = (json: string, home: string): Account | null => {
  try {
    const a = JSON.parse(json) as { authMethod?: string; subscriptionType?: string }
    const isSubscription = a.authMethod === 'claude.ai'
    const tier = a.subscriptionType ? a.subscriptionType[0]!.toUpperCase() + a.subscriptionType.slice(1) : ''
    return { isSubscription, plan: isSubscription ? `Claude ${tier}`.trim() : 'API', home }
  } catch {
    return null
  }
}

export const tildePath = (path: string, home: string) =>
  home && path.startsWith(home) ? '~' + path.slice(home.length) : path

/**
 * Parses `gemini-dispatch.sh --status`: "<state>\t<pct>\t<text>", or nothing when idle.
 * The text reads "model · #step · tool Ns · elapsed · tok:▰▱ used / window".
 */
export const parseGemini = (raw: string): Gemini | null => {
  const line = raw.trim()
  if (!line) return null
  const [state = 'run', pct = '', text = ''] = line.split('\t')
  const parts = text.split(' · ')
  const tok = parts.findIndex(p => p.startsWith('tok:'))
  const tokens = tok >= 0 ? (parts.splice(tok, 1)[0] ?? '').replace(/^tok:\S*\s*/, '') : ''
  const [model = '', step = '', doing = '', elapsed = ''] = parts
  return { isSlow: state === 'slow', pct: pct === '' ? null : Number(pct), model, step, doing, elapsed, tokens }
}

/** Reads `gh pr view --json number,state,mergeable,statusCheckRollup`; null when there is no open PR. */
export const parsePull = (json: string): Pull | null => {
  try {
    const p = JSON.parse(json) as { number: number; state: string; mergeable?: string; statusCheckRollup?: { conclusion?: string; state?: string }[] }
    if (p.state !== 'OPEN') return null
    if (p.mergeable === 'CONFLICTING') return { number: p.number, state: 'conflict' }
    const results = (p.statusCheckRollup ?? []).map(c => `${c.conclusion ?? ''}${c.state ?? ''}`)
    const state = results.some(x => /FAILURE|ERROR|TIMED_OUT|CANCELLED|ACTION_REQUIRED|STALE/.test(x)) ? 'bad'
      : results.some(x => !/SUCCESS|NEUTRAL|SKIPPED/.test(x)) ? 'wait'
      : results.length > 0 ? 'ok' : 'none'
    return { number: p.number, state }
  } catch {
    return null
  }
}

export const untilReset = (iso: string | undefined, at: number) =>
  iso ? ` ↺ ${fmtDuration(Date.parse(iso) - at)}` : ''

// The braves toolbox's own setting: the language the user talks in. Unset means Spanish.
export const langOf = (json: string): Lang => {
  try {
    return String(JSON.parse(json).language ?? 'es').toLowerCase().startsWith('en') ? 'en' : 'es'
  } catch {
    return 'es'
  }
}

/** Everything the panel draws, computed by the hooks module and handed to the Client as plain data. */
export type View = {
  lang: Lang
  still: boolean
  working: boolean
  cue: { name: string; n: number }
  version: string
  model: string
  plan: string | null
  cwd: string
  time: string
  branch: string
  pull: Pull | null
  last: Turn | null
  prev: Turn[]
  ctx: { percent: number; tokens: number; window: number } | null
  total: number
  prompts: number
  rates: { label: string; pct: number; reset: string }[]
  billing: 'subscription' | 'api' | 'unknown'
  usd: number | null
  gemini: Gemini | null
  tools: [string, number][]
  room: number
  news: News[]
  sprint: boolean
}

export type Run = { text: string; color?: string }

// A ticker window: the runs as one looping tape, `width` cells from `offset`; still when it fits.
export function marquee(items: Run[], width: number, offset: number): Run[] {
  const cells = items.flatMap(r => [...[...r.text].map(ch => ({ ch, color: r.color })), ...[...'   ◆   '].map(ch => ({ ch, color: undefined as string | undefined }))])
  if (cells.length === 0 || width <= 0) return []
  const fits = cells.length - 7 <= width
  const shown = fits ? cells.slice(0, cells.length - 7) : Array.from({ length: width }, (_, i) => cells[(offset + i) % cells.length]!)
  const runs: Run[] = []
  for (const c of shown) {
    const last = runs.at(-1)
    if (last && last.color === c.color) last.text += c.ch
    else runs.push({ text: c.ch, color: c.color })
  }
  return runs
}

// A headline stays on the ticker this long.
export const NEWS_TTL = 5 * 60000

// The title a `git commit -m` / `-qm` / `-am` carries; empty for a heredoc or an editor.
export function commitTitle(command: string): string {
  const m = /\s-[a-zA-Z]*m\s+(?:"([^"\n]+)|'([^'\n]+))/.exec(command)
  const title = m?.[1] ?? m?.[2] ?? ''
  return title.startsWith('$(') ? '' : title
}

/** `git commit`, also with `-C <folder>` before the verb. */
export const isCommit = (command: string) =>
  /\bgit\s+(?:-C\s+(?:"[^"]*"|'[^']*'|(?:\\.|[^\s\\])+)\s+)*commit\b/.test(command)

// ponytail: told by the text, heredoc bodies aside; a command that moves (`cd`, `git -C`) may commit
// outside the session's folder.
export const leavesFolder = (command: string) =>
  /\b(cd|pushd)\s|\bgit\s+-C\b/.test(command.replace(/(?<!<)<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?^\s*\2\b/gm, '$3'))
