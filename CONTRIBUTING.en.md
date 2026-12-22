**English** | [Español](CONTRIBUTING.md)

# Contributing to braves-skills

Thanks for considering a contribution. A few rules keep this toolbox
consistent and easy to maintain.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):
`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, etc.

AI co-authorship (`Co-Authored-By: Claude`) is optional; if you add it, it
goes alone in the last paragraph of the message.

## Evals

`evals/` checks that the skills fire when they should and behave as they say.
If you change a skill that has a case, run its evals before the PR. They use
your account's quota and run commands on your machine, so CI doesn't run them:

```bash
claude plugin eval . --runs 2 -j 6 --ablation none --scaffold --no-publish \
  --allow-tools Bash Write Edit            # --case 'setup-*' filters by name
```

## Language

Skill content (the prompts Claude reads) is written in English. The
language Claude speaks with the user defaults to Spanish, overridable via
the `language` field in `~/.claude/braves-skills.json`. The README and this
guide are bilingual: the `.md` file (Spanish, the default GitHub sees) and
its `.en.md` twin (English) — update both when you change one.

Frontmatter `description` triggers are bilingual: keep the existing Spanish
user-utterance triggers alongside their English equivalents, so a skill
fires regardless of which language the user writes in.

## Adding a skill

- One skill per directory: `skills/<name>/SKILL.md` with YAML frontmatter
  (`name`, `description`).
- Register the new skill in `.claude-plugin/plugin.json`, in the `skills`
  array.
- Keep skills concise, imperative, and testable. Test with a clean agent
  session before opening a PR.

## Pull requests

- `master` is protected: only the maintainer (Carlos Vera) commits
  directly. Everyone else works on a new branch, opens a PR, and the
  maintainer verifies and merges.
- PRs are rebase-merged, the only method the repo allows. Target branch: `master`.
- Keep diffs minimal — no drive-by refactors bundled with unrelated
  changes.
- Every merged PR adds you to the README contributors grid and counts
  toward your GitHub achievements/badges (e.g. Pull Shark). Contributing
  here builds your profile too, not just the maintainer's.

## Releases

Updates ship as GitHub releases on their own: just bump `version` in
`.claude-plugin/plugin.json` (semver) inside the PR. When that commit lands
on `master` and CI passes in full, `release.yml` creates the `vX.Y.Z` tag
and publishes the release with generated notes, no human in the loop.
No version bump, no release; a failing CI publishes nothing either.

Users find out on their own: a SessionStart hook checks once a day for a
new tag, and `/braves-update` verifies and updates at any moment (or
manually: `git -C ~/.claude/skills/braves-skills pull`).

## License

MIT. Contributions are accepted under the same license — see
[LICENSE](LICENSE).
