# Presenter notes

Thirty minutes, mostly in the product. One slide is enough if you want a title. The page is the prop.

## What the room should understand

A content team has a hero ready for the homepage. Brand, contrast, and legal are all wrong, and nothing stops Publish. You do not open a worker chat and babysit the diff. You talk to a **Project coordinator**. It plans, delegates a Cloud Agent worker, and brings the pull request back. Bugbot reviews. CI proves the tests. You decide the merge.

Line to land (from SpaceXSI’s Meet Grok Build framing): most people should spend their time talking to the coordinator, not to every worker.

Say the product name as Cursor when the Adobe brief expects it. In the product UI and docs, the surface is Grok Build / Projects.

## Two altitudes (use both)

| Altitude | What it is | Demo use |
| --- | --- | --- |
| **Ticket** | One GitHub issue → one worker → one PR | Issue #1: release checklist |
| **Project** | Durable goal, shared context, coordinator that fans out workers | The container you start from; the Adobe trial story |

**System of record for the ticket is GitHub Issues only.** Do not mirror #1 into the Project task board, and do not ask the coordinator to keep Issues and Project tasks in sync. Project Context (preferences / notes) is for how the coordinator works; issue #1 is the work item. Syncing both is what makes dry runs feel janky.

Issue #1 alone is still a valid Cloud Agent demo. Putting it **inside a Project** is what matches the webcasts: you steer the coordinator; workers implement.

Do **not** make the live path a multi-worker migration. One coordinator message, one worker for #1, is enough to prove the model. Save “overnight / many workstreams” for the narrative while you wait.

## Before you walk in

1. Connect this GitHub repo and keep the Cloud Agent environment healthy (`npm ci`, `npm run dev`).
2. Turn Bugbot on for the repo. Leave Autofix off.
3. Create a **Project** in the Agents Window sidebar (New Project).
   - Name: `Campaign Gate` (or similar).
   - Workspace: `pontuspalmenas/campaign-gate`.
   - Coordinator model: a strong reasoning model (Grok 4.7 or your preferred frontier). Workers for tight tickets can still be Composer.
4. Seed Project context once (Preferences), in plain lines, for example:
   - Implement only the GitHub issue named in the kickoff.
   - GitHub Issues are the work items; do not mirror them into Project tasks.
   - Do not edit `src/campaign.ts` to make the hero pass.
   - Do not merge. Do not edit `.github/`, `AGENTS.md`, or `.cursor/` unless asked.
   - Prefer Composer for a fully specified ticket; escalate the model if requirements are ambiguous.
   - Open a non-draft PR that references the issue without Fixes/Closes/Resolves; run `npm test` and `npm run build`; leave CI and Bugbot for the human.
5. Optional: ask the coordinator to watch the repo’s PRs or a Slack channel (subscriptions / Listening). Only if a rehearsal proves it. Not required for the kickoff.
6. Dry-run from the **Project**: tell the coordinator to implement issue #1 with one worker. Close that PR without merging. Keep the tab. Confirm you stayed in the coordinator chat while a worker appeared under the Project.
7. Rehearse the **fallback**: start a Cloud Agent directly on issue #1 if Projects misbehaves.
8. Ask for extra usage. A Project coordinator plus a worker plus Bugbot spends it.

## Reset after a dry run

**Prefer never merging the gates PR during rehearsals.** Closing the PR without merge leaves issue #1 untouched, so its timeline stays quiet. Merging a PR that says `Fixes #1` / `Closes #1` / `Resolves #1` auto-closes the issue; the reset script then reopens it and the history grows. That is the jank in your screenshot.

Do not ask an agent to restore the seed. Use the script when you need cleanup:

```bash
./scripts/reset-demo.sh
```

Run it as a program (`./scripts/...`), not with `source` / `.`. Your login shell can be zsh; the shebang starts Bash. The script is written for macOS Bash 3.2.

What it does:

1. Closes open pull requests without merging and deletes their remote branches.
2. Reopens issue #1 **only if it is closed** (does not rewrite the body every run).
3. Does **not** rewind `main` to the first commit (that would delete this script and other tooling).
4. Restores product files (`src/`, `index.html`) from the seed only when those differ from `origin/main`—for example after a dry run was merged—by opening a restore PR.

On interview day, close the dry-run PR yourself and keep that browser tab as the fallback. Run the script only when you want a clean re-run. Ignore the Project task board for reset; leave it empty or treat it as disposable scratch.

## Live surfaces

- **Laptop:** `npm run dev` on `main` for the broken page. After the PR exists, `git fetch && git checkout <pr-branch>` to show the checklist. Do not tunnel the cloud VM.
- **Agents Window → Project:** where you speak to the coordinator.
- **GitHub:** issue #1, PR, `ci` check, Bugbot comments.

Composer remains the right **worker** model for this ticket. The coordinator can be a stronger model; say that out loud when you pick both.

GitHub will not let you approve your own pull request. Review one decision out loud, then merge once CI is green. Say that an Adobe team would require a different person. Branch protection requires the `ci` check.

## Run of show

| Time | Do this |
| --- | --- |
| 0–3 min | Local page. Violet brand, pale yellow CTA, empty legal, Publish still works. |
| 3–8 min | Agents Window → **Project**. Show the coordinator chat, shared context, and that workers appear under the Project. Line: you talk to the coordinator; it delegates. |
| 8–10 min | Kick off from the coordinator (short): implement issue #1, one worker, Composer for the worker, do not merge, do not edit the seeded campaign. |
| 10–18 min | Stay with the coordinator. Open the worker only to show fan-out. Teach: GitHub is the system of record; agents do not replace CI or human merge; Projects hold context across many tickets (Adobe’s real use). |
| 18–25 min | PR diff, gate tests, CI, Bugbot. Optional: flip local checkout to the PR branch to show Publish disabled. |
| 25–28 min | Trial advice: one squad, one repo, one **Project**, Bugbot on, compare coordinator vs worker model choice, measure tickets merged and human interventions. |
| 28–30 min | Questions. |

### Fallback if Projects stalls

At minute ~10, start a Cloud Agent directly on issue #1 with Composer. Say: same worker path the coordinator would have launched; Projects is how a team scales that to a backlog. Then continue the wait-time teaching.

## Kickoff text (coordinator)

Use something this short:

```text
Implement GitHub issue #1 in this repo.
https://github.com/pontuspalmenas/campaign-gate/issues/1

Constraints:
- One worker only for this ticket
- Use Composer for the worker
- Do not edit src/campaign.ts to make the hero pass
- Do not merge
- Do not change .github/, AGENTS.md, or .cursor/
- Do not create or sync Project tasks for this ticket; the GitHub issue is the only work item
- Run npm test and npm run build
- Open a non-draft PR that references #1 in the body
- Do not use Fixes / Closes / Resolves (keep issue #1 open)
```

## If they ask what you left out

Automations are the always-on form of the same handoff (issue comment → worker) without you opening the Project. The CLI is for people who live in a terminal. Security Review and Marketplace templates are trial follow-ons. Multiplayer Projects (shared board + per-person coordinator) and subscriptions (Slack / schedule / PR events) are how an Adobe org runs this every day—mention if asked; do not configure them live unless rehearsed.

## What not to do in the room

- Do not start three workers for one checklist ticket.
- Do not depend on remote desktop or a tunnel to the agent VM.
- Do not route the story through Linear unless it is already connected and rehearsed.
- Do not treat Projects as a replacement for Bugbot or branch protection.
- Do not keep a Project task list in sync with GitHub Issues for this demo.
- Do not merge rehearsal PRs that close issue #1 unless you accept timeline noise.
