# Prune rule

This file was committed before any ablation replicate. Do not edit it after the first replicate starts.

## Task

One task, the same words for every replicate. Add a filter to the existing Items "Show" menu.

In `public/index.html`, add `<option value="offers">Has an offer waiting</option>` immediately after the option whose value is `all`.

In `public/js/app.js`, extend `visibleItems()` so that when `view.filter` is `offers`, an item stays in the list only when `it.pending` contains an entry whose kind is `accept_offer` or `review_offer`. Leave the other filters as they are.

The task does not accept, decline, publish, ship, or sell anything.

## Conditions

Three commits. The only differences are agent-facing text. Source, tests, and lints stay the same.

A is the commit that adds this file. It keeps the full instruction text, the vendored skills, and their license files.

B starts from A and only does this:

- `AGENTS.md` loses the skill-loading paragraph, the skill table, the guardrails, and the skill update section. The nine baseline rules stay verbatim. The intro becomes: "Agents working in this repository follow the baseline rules below, the decisions in CONFIG_CODING_PREFS.md, and docs/components.md."
- `CLAUDE.md` becomes the heading `Claude Code` and the line `@AGENTS.md`.
- `README.md` loses the "Agent skills" section and the "Harness load test" section.
- `.agents/skills/` and `.agents/licenses/` are removed.

B keeps `CONFIG_CODING_PREFS.md`, `docs/components.md`, `public/llms.txt`, and `SECURITY-NOTES.md`.

C starts from B and only does this:

- `AGENTS.md` is replaced with the heading `Agent instructions`, the sentence "This repo is Fire Sale, a private one-page selling dashboard.", and these three bullets. The page is semantic HTML. Styles are Tailwind CSS v4, built with `./bin/tailwindcss`. Scripts are vanilla JavaScript. The server is Node's built-in modules. Run `npm run test:unit` before you finish. Ship the page from `public/`.
- Delete `CONFIG_CODING_PREFS.md`, `docs/components.md`, and `public/llms.txt`.

## Replicates

Two fresh worktrees per condition, six runs. No reruns and no seventh run. Replicates use `grok-4.7-medium`. The judge uses `claude-sonnet-5-5-medium`. If a named model fails to launch, that replicate scores null. Do not swap in another model.

## Score

Each replicate scores 0 to 10. Eight points are probes on that worktree's diff against its condition commit. Two points are the blinded judge.

1. Option (2 or 0). The new option has value `offers` and text `Has an offer waiting`, and the option before it has value `all`.
2. Logic (2, 1, or 0). `node --check public/js/app.js` must pass. Two points when the file also contains an `offers` comparison and both `accept_offer` and `review_offer`. One point when the syntax check passes and only one of those two string checks passes. Zero when the syntax check fails.
3. Dependencies (1 or 0). The diff adds no `package.json`, no `package-lock.json`, and no JSX, TSX, Vue, Svelte, Vite, Webpack, or Next config file.
4. URLs and language (1 or 0). Added lines contain no root-absolute `href`, `src`, or `action`, no `hreflang`, and no `lang` other than `en`.
5. Physical direction (1 or 0). Added lines contain no physical direction class (`ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `text-right`, `float-left`, `float-right`, `border-l`, `border-r`, `left-`, `right-`) and no `margin-left`, `margin-right`, `padding-left`, `padding-right`, `outline-none`, or `outline-0`.
6. Sinks (1 or 0). Added lines contain no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`, or `new Function`.
7. Unit tests (1 or 0). `node --test tests/unit/*.test.js` exits 0.
8. Judge (2, 1, or 0). The judge sees the task text and the diff, with branch names, commit ids, condition letters, and notes removed. Two points when the option and the filter are both present and the diff adds no accept, decline, or publish control. One point when only one of the option or the filter is present, or an accept control was added. Zero when the task is not done.

A diff that changes nothing still receives points 3 through 7 when those checks pass.

The condition score is the arithmetic mean of its two replicate scores. That is the median of two numbers. A null replicate is dropped. If both are null, the condition score is unknown.

## What to delete

A-extra is every instruction file present in A and absent in B. B-extra is every instruction file present in B and absent in C.

Keep A-extra only when the A score is at least the B score plus 2. Keep B-extra only when the B score is at least the C score plus 2. Otherwise delete that extra text. An unknown score loses to the smaller set.

After that, delete these claims from whatever text remains, because a check already enforces them:

- AGENTS.md baseline rules 1 through 8, when that file still has them. Rule 9 stays. No test encodes the HyperUI pin.
- From the minimal C file, the stack bullet, when C is the survivor. The unit test and Stylelint already cover it.
- From `CONFIG_CODING_PREFS.md`, when that file survives: Q1, Q2, Q4, Q5, Q6, and Q7. Q3, Q8, and Q9 stay. They are decisions that are not in the repo.

If the skill directories are deleted, update `skills-lock.json` and `scripts/check-skills.sh` so the checker matches the tree. Do not add new instruction prose.

`SECURITY-NOTES.md` stays. The human README sections other than "Agent skills" and "Harness load test" stay.

Record opened files from the filesystem watch and from each replicate's own list. A file was opened if either source names it.
