# Presenter notes

Thirty minutes, mostly in the product. One slide is enough if you want a title. The page is the prop.

## What the room should understand

A content team has a hero ready for the homepage. Brand, contrast, and legal are all wrong, and nothing stops Publish. You hand that gap to a Cloud Agent as a written issue. A different reviewer looks at the pull request. You decide whether it merges. CI is what proves the tests passed.

Say the product name as Cursor. The audience for this kickoff is evaluating Cursor.

## Before you walk in

1. Connect this GitHub repo in Cursor and save a Cloud Agent environment for it. The repo already has `.cursor/environment.json` (`npm ci`, then `npm run dev`).
2. Turn Bugbot on for the repo. Leave Autofix off, so the review comment stays yours to accept.
3. Optional, only if a rehearsal proves it: an automation whose trigger is a GitHub issue comment containing `ready for agent`. The issue-label trigger has been missing from the Automations UI. Do not depend on it.
4. Run the ticket once. Close that pull request without merging, so `main` stays on this seed. Keep the pull request tab. If the live agent is still working when you need to show a diff, review the dry run and say that is the dry run.
5. Ask for extra usage before the rehearsal. A cloud run plus Bugbot spends it.

## Reset after a dry run

Do not ask an agent to restore the seed. Use the script:

```bash
./scripts/reset-demo.sh
```

Run it as a program (`./scripts/...`), not with `source` / `.`. Your login shell can be zsh; the shebang starts Bash. The script is written for macOS Bash 3.2.

It closes open pull requests without merging, deletes their remote branches, and keeps [issue #1](https://github.com/pontuspalmenas/campaign-gate/issues/1) open with the body from `docs/demo-issue.md`. It does **not** rewind `main` to the first commit (that would delete this script and other tooling). It only restores product files (`src/`, `index.html`) when those differ from the seed—for example after a dry run was merged—by opening a restore PR.

On interview day, close the dry-run PR yourself and keep that browser tab as the fallback. Run the script only when you want a clean re-run.

The fallback you can trust without an automation: in the Agents Window, start a Cloud Agent on the open issue and choose Composer. The issue is already specified. Composer is the right model. Name Grok and a frontier model as the other choices, and say when you would switch: a frontier model when the design is still ambiguous, Composer when the acceptance criteria are this tight.

GitHub will not let you approve your own pull request. Review one decision out loud, then merge once CI is green. Say that an Adobe team would require a different person. Branch protection requires the `ci` check. It does not require a second approving review, because this account is the only reviewer.

## Run of show

| Time | Do this |
| --- | --- |
| 0–3 min | Open the page. Point at the violet brand color, the pale yellow button, the empty legal line, and Publish. |
| 3–8 min | Agents Window. Show a Cloud Agent and the model picker. Choose Composer and say why. |
| 8–10 min | Open the prepared issue. Trigger the agent with the rehearsed comment, or start the Cloud Agent on that issue. |
| 10–18 min | While it runs: it may open a pull request, it may not merge, and it may not rewrite CI. An issue does not override branch protection. |
| 18–25 min | Walk the diff, the new test, CI, and Bugbot. Comment on one choice. Merge only if CI is green and you are comfortable. |
| 25–28 min | Trial advice: one squad, one repo, one automation, Bugbot on, compare Composer with the model they already use, count tickets merged and times a person had to step in. |
| 28–30 min | Their questions. |

## If they ask what you left out

Automations are the always-on form of the handoff you just did. The CLI is there for people who live in a terminal. Security review, Projects for a multi-week migration, and Marketplace templates are what a trial should turn on next. This repo does not deploy, and it does not try to be a factory platform.
