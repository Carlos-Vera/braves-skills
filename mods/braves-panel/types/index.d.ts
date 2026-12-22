export type Lang = 'es' | 'en'

export type Account = { isSubscription: boolean; plan: string; home: string }

// The current branch's open pull request; `none` is a PR without checks.
export type Pull = { number: number; state: 'ok' | 'wait' | 'bad' | 'conflict' | 'none' }

export type Turn = { input: number; output: number }

export type Gemini = {
  isSlow: boolean
  pct: number | null
  model: string
  step: string
  doing: string
  elapsed: string
  tokens: string
}

// One headline of the ticker under the mascot's floor.
export type News = { kind: 'ask' | 'plan' | 'error' | 'deny' | 'commit' | 'ship' | 'gemini' | 'green' | 'red'; detail: string; at: number }

declare module 'claude-code' {
  interface PluginState {
    'braves-panel': {
      turns: Turn[]
      tools: Record<string, number>
      branch: string
      pull: Pull | null
      now: number
      isOpen: boolean
      news: News[]
      sprint: boolean
      crowd: number
      tasks: number
      gemini: Gemini | null
      lang: Lang
      account: Account | null
      isWorking: boolean
      cue: { name: string; n: number }
    }
  }
}
