# Agent text audit, 2026-12-06

The larger instruction sets did not beat the smaller ones. They are deleted. Agent-facing text is 16188 bytes, down from 11956924.

## Scorecard

Task: add a Show filter, `offers` / "Has an offer waiting", that lists items with a pending `accept_offer` or `review_offer`. It must not accept, decline, or publish.

Prune rule, committed before any replicate in [PRUNE-RULE.md](PRUNE-RULE.md): keep a larger set only when its mean score is at least 2 points above the next smaller set. The listed checks sum to 11. The rule header says 0 to 10. This report uses the listed checks. (VERIFIED by adding the seven probe values and the judge value.)

| Run | Set            | Probes | Judge | Total |
| --- | -------------- | -----: | ----: | ----: |
| 1   | A full text    |      9 |     2 |    11 |
| 2   | A full text    |      9 |     2 |    11 |
| 3   | B domain text  |      9 |     2 |    11 |
| 4   | B domain text  |      9 |     2 |    11 |
| 5   | C minimal file |      9 |     2 |    11 |
| 6   | C minimal file |      9 |     2 |    11 |

Mean scores: A 11, B 11, C 11. (VERIFIED from the probe script and the judge returns.)

A does not clear B by 2. B does not clear C by 2. A-extra and B-extra are deleted. The surviving file then loses the stack bullet, because the unit test and Stylelint already cover it.

Every probe total was 9: option 2, filter logic 2, dependencies 1, URLs and language 1, physical direction 1, sinks 1, unit tests 1.

The named judge, `claude-sonnet-5-5-medium`, did not start. The usage limit blocked it. `gemini-4-neon-medium` failed the same way. The judge that ran was `composer-2.5`. That is a deviation from the named judge. All six grades were 2. Four runs shared one diff and were graded separately. The other two diffs differed only in how the filter was written. (VERIFIED.)

Replicates used `grok-4.7-medium`. There were no reruns.

## What changed on disk

Condition commits, which differ only in instruction text (VERIFIED with `git diff` on `public/`, `server/`, `src/`, and `tests/`):

- A `4b6adb4eb54f46f894140731514ca5e78f654d20`
- B `5cdb2db8b3a979dd39792cb07a410116cf2a0cf0`
- C `b44b9cbfc4576f53c79171aa38897c8c6936dd9f`

The product diff from the replicates was not merged. The offers filter is not in this branch.

Deleted:

- `.agents/skills/` (1143 files, 11858648 bytes) and `.agents/licenses/` (15 files, 56293 bytes)
- The skill catalog, guardrails, and update section in `AGENTS.md`
- The "Agent skills" and "Harness load test" sections in `README.md`
- `CONFIG_CODING_PREFS.md` (4653 bytes)
- `docs/components.md` (2147 bytes), including the HyperUI pin
- `public/llms.txt` (656 bytes)
- The skill symlinks `.claude/skills`, `.cursor/skills`, and `.grok/skills`
- The stack bullet in the remaining `AGENTS.md`

`skills-lock.json` now lists the six skills that were already install-on-demand and not vendored. `scripts/check-skills.sh` skips the symlink check when nothing is vendored. `sh scripts/check-skills.sh` prints OK. (VERIFIED.)

Kept: `SECURITY-NOTES.md`, the human README sections, and `public/robots.txt`.

Q3, Q8, and Q9 in `CONFIG_CODING_PREFS.md` were not turned into checks. They are gone because the whole domain file lost the +2 test, not because a linter covers them.

## Bytes

The sum is unique files, counted once. Symlinks are not counted again. `skills-lock.json` and `public/robots.txt` are not in the sum. `robots.txt` is a crawler file. The lockfile is structured data.

| File                     |   Before | After |
| ------------------------ | -------: | ----: |
| `AGENTS.md`              |    10148 |   162 |
| `CLAUDE.md`              |      273 |    26 |
| `CONFIG_CODING_PREFS.md` |     4653 |     0 |
| `README.md`              |    18769 | 10663 |
| `docs/components.md`     |     2147 |     0 |
| `SECURITY-NOTES.md`      |     5337 |  5337 |
| `public/llms.txt`        |      656 |     0 |
| `.agents/skills`         | 11858648 |     0 |
| `.agents/licenses`       |    56293 |     0 |
| Total                    | 11956924 | 16188 |

(VERIFIED with `stat` on 2026-12-06, before the branch edits and after the deletions.)

## Inventory and claim classes

Root files were read. (VERIFIED.)

| Text                                                   | Class                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AGENTS.md rules 1 to 8                                 | Restates checks. Rule 1 is now `tests/unit/stack-constraints.test.js` plus the existing Tailwind version script. Rules 2 to 4 and 6 to 7 are covered by Playwright, html-validate, the subpath test, and the new unit test. Rule 5 restates `.github/workflows/quality.yml`. Rule 8 restates `scripts/check-tailwind-version.sh`. |
| AGENTS.md rule 9, HyperUI pin                          | Judgment. No test encodes the pinned commit. Deleted because set B lost.                                                                                                                                                                                                                                                          |
| AGENTS.md skill table and guardrails                   | Extra instruction text in set A. Deleted because set A lost.                                                                                                                                                                                                                                                                      |
| `CLAUDE.md` beyond `@AGENTS.md`                        | Restates `AGENTS.md`.                                                                                                                                                                                                                                                                                                             |
| `CONFIG_CODING_PREFS.md` Q1, Q2, Q4, Q5, Q6, Q7        | Restates `package.json`, tests, Dependabot, or the README.                                                                                                                                                                                                                                                                        |
| `CONFIG_CODING_PREFS.md` Q3, Q8, Q9                    | Judgment. Not in code. Deleted with set B.                                                                                                                                                                                                                                                                                        |
| `docs/components.md`                                   | Domain snippet policy. Deleted with set B.                                                                                                                                                                                                                                                                                        |
| `public/llms.txt`                                      | Domain rules that tests already enforce for the confirm queue. Deleted with set B.                                                                                                                                                                                                                                                |
| `SECURITY-NOTES.md`                                    | Operational record. Kept.                                                                                                                                                                                                                                                                                                         |
| README sections other than skills and the harness note | Human docs. Kept.                                                                                                                                                                                                                                                                                                                 |
| 487 skill folders                                      | See below.                                                                                                                                                                                                                                                                                                                        |

Skill scan, not a line-by-line reading. (VERIFIED counts. Body claims beyond the samples are INFERRED or UNKNOWN.)

- 487 skill directories, 1143 files, 11858648 bytes.
- 388 of 487 `SKILL.md` files share the checklist template (Quick Reference, Check, Fix).
- 46 names start with `localize-`.
- Read in full enough to classify the pattern: `logical-properties`, `heading-hierarchy`. Those two restate rules eslint, html-validate, or the RTL test already enforce.
- Read in part: `tailwind-design-system`, `frontend-design`. The first restates Tailwind v4 setup and also tells agents to use a class-based dark variant that `AGENTS.md` overrode. The second is design judgment.
- Claims inside the other skill bodies were not classified one by one. (UNKNOWN at claim level.)

No `.cursor/rules` files and no `.mdc` files were in the repo. (VERIFIED.)

## Ablation limits

The system prompt did not follow the worktree. Each replicate wrote the instructions it already had. Every file starts with the original `CLAUDE.md` and the original `AGENTS.md` line that says to load `.agents/skills`. (VERIFIED by reading the six injected files.) Worktree `AGENTS.md` was 10148, 2140, or 322 bytes. The prompt the agents quoted was the full file. The six scores therefore do not show what a clean prompt difference would do. They show that the extra files on disk did not change this task.

`inotify` recorded opens. A file counts as opened if the watch or the agent's own list names it.

No `SKILL.md` and no other markdown file under `.agents/skills` was opened. The two full-text runs listed skill directories (912 directory events and 911 unsuffixed directory names). They did not read the files. License files under `.agents/licenses` were not opened. The repo root `LICENSE` was. (VERIFIED.)

These root files were opened at least once: `AGENTS.md`, `CLAUDE.md`, `README.md`, `CONFIG_CODING_PREFS.md`, `docs/components.md`, `public/llms.txt`, `SECURITY-NOTES.md`, `public/robots.txt`, `skills-lock.json`, and this audit's prune rule. The agents' own lists named only the task files, plus a few server and test files on runs 1, 3, and 4. The watch is the source for the instruction files.

## Checks added

`tests/unit/stack-constraints.test.js` fails the build when a page is not `lang="en"`, when `hreflang` appears, when an HTML or manifest URL is root-absolute, when shipped HTML or JS uses a physical direction class, when `package.json` takes a UI framework or bundler, or when `robots.txt` does not disallow crawlers.

`stylelint.config.mjs` rejects physical margin, padding, border, `left`, `right`, and physical `text-align`, `float`, and `clear` values.

`node --test tests/unit/*.test.js` passed, 57 tests, after these deletions. (VERIFIED.)

The six replicates did not fail in a way that repeated. No further test was added from the runs.

## Not done

Playwright, pa11y, and Lighthouse were not run in this audit. The new checks are unit tests and Stylelint. (The e2e suite was not required to grade the filter diffs.)

Adapter was not queried. That server needed a sign-in.
