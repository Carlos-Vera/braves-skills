# Watching a run

The statusline carries it. While a dispatch is running in the current
project — or in a repo below it, when the session sits in a folder that
holds several — the wrapper's `--status` feeds one segment that refreshes
on its own:

```
✦ gemini  3.7-flash-high -y · #34 · replace_file_content Header.tsx 6s · 4m12s · tok:▰▰▱▱▱▱▱▱▱▱ 206.7k / 1M
```

The model actually running, a `-y` mark when the dispatch was given full
tool approval, the step number, the tool it is on with the seconds it has
spent there, how long the whole dispatch has been going, and how full its
context window is right now — the last step's input plus cache-read
tokens, scaled against the running model's own window (`gemini-3.x` and `gemini-4.x`: 1M,
`claude-*`: 200k, `gpt-oss-*`: 131072; an unrecognised model gets no bar at
all rather than an invented scale). `GEMINI_BUDGET` overrides that scale —
set it to pin a different one, or to `0` to drop the bar entirely. It
turns yellow past ninety seconds of silence and disappears when the run
ends.

Read the two clocks together: the step seconds say how long *this* step
has run, the elapsed says whether the dispatch as a whole is out of hand.
A step number frozen while both clocks climb is a run going in circles.
Nobody spends a tool call on it — so don't poll `--watch` just to narrate
progress the user can already see.

Wiring it into a statusline is three lines, and any statusline can do it:

```bash
gem=$(sh <path>/scripts/gemini-dispatch.sh --status "$cwd" 2>/dev/null)
# "<state><TAB><occupancy %><TAB><text>" while a dispatch is live, and nothing
# at all the rest of the time. state is "run", or "slow" once it has gone quiet.
# The percentage is empty when there is no bar, so don't split it with
# `IFS=$'\t' read`: tab is IFS whitespace and the empty field collapses.
```

The percentage comes in its own field so the line can be coloured the way
the rest of the bar colours its gauges. bravesline.sh uses it for the bar
alone: it redraws the occupancy bar at the context bar's width and
thresholds, so both gauges read on one scale, while the rest of the line
stays Gemini's own brand colour and turns yellow only for `slow`.

Give it a line of its own rather than a slot among the other segments. It
appears and disappears on its own schedule, and threading it inline
rearranges the whole bar every time a dispatch starts.

And give the `statusLine` a `refreshInterval` (2 seconds is plenty). Claude
Code only re-runs the command on events, and those go quiet while Claude
waits on a background dispatch — without the timer the segment never
appears at all for a run that takes a minute or two.

`--watch` is the other half: the full step history, for when you need to
diagnose rather than glance.

```bash
sh "<skill-dir>/../../scripts/gemini-dispatch.sh" --watch "<dir>"
```

```
0.2s	view_file	src/components/Header.tsx
0.1s	grep_search	Button
RUNNING	replace_file_content	src/components/Header.tsx
-- still running, last step 12s ago
```

One line per tool: how long it took, what it called, the arguments it got.
The last line is the verdict — `finished: SUCCESS`, or how long the stream
has been quiet. Read it when the statusline says something is wrong:

- Steps still appearing, seconds apart → it's working. Leave it alone.
- `RUNNING` on the same step, or nothing new, for minutes → it's stuck.
- The same file read four times, a search repeated with the same query →
  it's circling, and it will keep circling.

Stuck is not something you wait out. Stop the background dispatch, then
re-dispatch with `-c` and the thing it was missing: the exact path, the
name of the component, the package you have just installed for it. A run
that stalls on a `run_command` step is almost always a missing shadcn
component — add it, then continue the same conversation.

So: dispatch in the background, let the statusline do the narrating, and
read `--watch` when it goes yellow or when the run ends.


## Which conversation is pinned

`--id <dir>` prints what is pinned there — the id, and the title agy gave
that conversation itself, tab-separated:

```
130cf734-9310-4ad7-94e6-e03b6a500bfa	Create HTML File Request
```

Check it before a `-c` you are not sure about. `| cut -f1` if you only
want the id.

The IDE is not part of this. Each `agy` run starts and stops its own
language server, opens its own conversation and authenticates on its own
against Google — nothing observed so far routes through the Antigravity
app. Opening the project in the IDE lets you watch a conversation; it is
not what makes one work.
