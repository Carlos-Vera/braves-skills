import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On } from 'claude-code'

// What git and gh answer; a test changes it as the session goes.
function world(on: On) {
  const clock = mock.clock(on, { now: Date.now() })
  const repo = { branch: 'feat/a', gh: { exitCode: 0, stdout: '', stderr: '' }, onGh: () => {}, commit: '', move: 'HEAD@{1} clone' }
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: '/project' }))
  on('session.model', () => ({ value: 'claude-opus-5-6' }))
  on('session.version', () => ({ value: { version: '9.9.9', base: '9.9.9' } }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: [] } }))
  on('settings.read', () => ({ value: {} }))
  on('agent.list', () => ({ value: [] }))
  on('turn.start', ($, e) => ({ turnId: e.turnId }))
  on('command.register', ($, e) => ({ value: { command: e.name } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('tool.call', () => ({ result: {}, text: '' }))
  on('process.run', ($, e) => {
    const [cmd, sub] = e.argv
    const said = { exitCode: 0, stdout: '', stderr: '' }
    if (cmd === 'git' && sub === 'branch') said.stdout = `${repo.branch}\n`
    if (cmd === 'git' && sub === 'reflog') said.stdout = `${repo.move}\n`
    if (cmd === 'git' && sub === 'log') said.stdout = `${Math.floor(Date.now() / 1000)} ${repo.commit}\n`
    if (cmd === 'gh') Object.assign(said, repo.gh), repo.onGh()
    return { value: { ...said, isStdoutTruncated: false, isStderrTruncated: false } }
  })
  return { clock, repo }
}

const pr = (number: number) => ({ exitCode: 0, stdout: JSON.stringify({ number, state: 'OPEN', mergeable: 'MERGEABLE', statusCheckRollup: [{ conclusion: 'SUCCESS' }] }), stderr: '' })
const FAILED = { exitCode: 1, stdout: '', stderr: 'could not connect' }

const start = ($: Engine) => $.session.start({ cwd: '/project', surface: 'terminal', isInteractive: true })

/** The panel, drawn; the function reads the text it shows now. */
async function open($: Engine) {
  const ui = await $.ui.mount({
    plugin: 'braves-panel', surface: 'terminal', component: 'Pane', requestId: 'braves-panel',
    props: { title: 'Braves', isFocused: false, scroll: { offset: 0, bodyRows: 60 } },
    viewport: { columns: 48, rows: 60, isFullscreen: true },
  } as never) as unknown as { findAll: (q: object) => Promise<{ text: string }[]> }
  return async () => (await ui.findAll({ type: 'Text', in: 'panel' })).map(t => t.text).join('\n')
}

test('a new branch drops the PR of the one before, even when gh fails', async ($, on) => {
  const { clock, repo } = world(on)
  repo.gh = pr(51)
  await start($)
  const text = await open($)
  await clock.advance(60000)
  expect(await text()).toContain('#51')
  // The same branch: a failure keeps the last answer.
  repo.gh = FAILED
  await clock.advance(60000)
  expect(await text()).toContain('#51')
  repo.branch = 'feat/b'
  await clock.advance(60000)
  const after = await text()
  expect(after).toContain('feat/b')
  expect(after).not.toContain('#51')
})

test('while Claude works the branch stays live, like its PR', async ($, on) => {
  const { clock, repo } = world(on)
  repo.gh = pr(51)
  await start($)
  const text = await open($)
  await $.turn.start({ text: 'go', turnId: 't-1' } as never)
  await clock.advance(1000)
  expect(await text()).toContain('feat/a')
  repo.branch = 'feat/b'
  repo.gh = pr(52)
  await clock.advance(60000)
  expect(await text()).toContain('#52')
  expect(await text()).toContain('feat/b')
})

test('an answer that arrives after switching branches is not shown', async ($, on) => {
  const { clock, repo } = world(on)
  repo.gh = pr(51)
  repo.onGh = () => void (repo.branch = 'feat/b')
  await start($)
  await clock.advance(1000)
  const text = await open($)
  expect(await text()).toContain('feat/b')
  expect(await text()).not.toContain('#51')
})

test('switching branches and back while gh answers drops the answer', async ($, on) => {
  const { clock, repo } = world(on)
  repo.gh = pr(52)
  repo.onGh = () => void (repo.move = 'HEAD@{2} checkout: moving from feat/b to feat/a')
  await start($)
  const text = await open($)
  await clock.advance(1000)
  expect(await text()).toContain('feat/a')
  expect(await text()).not.toContain('#52')
  // The next answer, with nobody moving, is shown.
  repo.gh = pr(51)
  await clock.advance(60000)
  expect(await text()).toContain('#51')
})

test('a commit made with git -C is announced', async ($, on) => {
  world(on)
  await start($)
  const text = await open($)
  await $.tool.call({ tool: 'Bash', command: 'git -C ../other commit -m "feat: there"' })
  expect(await text()).toContain('feat: there')
})

test('a commit made in another folder is announced without a title', async ($, on) => {
  const { repo } = world(on)
  repo.commit = 'feat: here'
  await start($)
  const text = await open($)
  await $.tool.call({ tool: 'Bash', command: 'cd ../other && git commit -F msg.txt' })
  expect(await text()).not.toContain('feat: here')
  await $.tool.call({ tool: 'Bash', command: 'git commit -F msg.txt' })
  expect(await text()).toContain('feat: here')
})
