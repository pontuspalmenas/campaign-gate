#!/usr/bin/env bash
# Restore Campaign Gate to the presenter seed after a dry run.
# Prefer this over asking an agent to reset.
#
# Run:  ./scripts/reset-demo.sh
# Your interactive shell can be zsh (macOS default). The shebang still
# starts Bash. This script stays compatible with macOS Bash 3.2.
#
# Safe by design:
# - Closes open PRs without merging (dry-run leftovers).
# - Never rewrites main back to the repo's first commit (that would delete this script).
# - Only restores product files when the demo fixture is dirty (e.g. gates landed on main).
# - Reopens issue #1 only when closed; does not rewrite the issue body every run
#   (body rewrites and close/reopen churn clutter the issue timeline).
#
# Prefer not merging the gates PR during rehearsals. A merge that uses
# Fixes/Closes/Resolves #1 is what forces reopen noise.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REPO="${DEMO_REPO:-pontuspalmenas/campaign-gate}"
ISSUE="${DEMO_ISSUE:-1}"
# Frozen product fixture. Tooling commits on main after this are fine.
SEED_SHA="${DEMO_SEED_SHA:-$(git rev-list --max-parents=0 HEAD)}"
SEED_SHORT="$(printf '%.7s' "$SEED_SHA")"

if ! command -v gh >/dev/null; then
  echo "gh is required" >&2
  exit 1
fi

echo "==> Product seed: $SEED_SHORT"
echo "==> Repo: $REPO"
echo

git fetch origin main --quiet

# Close open pull requests without merging.
# Avoid mapfile: macOS still ships Bash 3.2.
OPEN_PRS="$(gh pr list --repo "$REPO" --state open --json number,title,headRefName --jq '.[] | [.number, .headRefName, .title] | @tsv')"
if [ -z "$OPEN_PRS" ]; then
  echo "No open pull requests."
else
  while IFS="$(printf '\t')" read -r number branch title; do
    [ -z "$number" ] && continue
    echo "Closing PR #$number ($branch): $title"
    gh pr close "$number" --repo "$REPO" --comment "Demo reset: closing without merge so main stays on the seed." >/dev/null
    if [ -n "$branch" ] && [ "$branch" != "main" ]; then
      if git ls-remote --exit-code --heads origin "$branch" >/dev/null 2>&1; then
        echo "  Deleting remote branch $branch"
        git push origin --delete "$branch" >/dev/null
      fi
    fi
  done <<EOF
$OPEN_PRS
EOF
fi

# Keep issue #1 open. Do not rewrite the body on every reset — that adds timeline
# noise and fights GitHub's "Fixes #N" close behavior. To refresh the canonical
# body after you edit docs/demo-issue.md, set DEMO_REFRESH_ISSUE_BODY=1.
STATE="$(gh issue view "$ISSUE" --repo "$REPO" --json state --jq .state)"
if [ "$STATE" = "CLOSED" ]; then
  echo "Reopening issue #$ISSUE (closed by a merged Fixes/Closes PR)"
  gh issue reopen "$ISSUE" --repo "$REPO" >/dev/null
else
  echo "Issue #$ISSUE is already open."
fi

if [ "${DEMO_REFRESH_ISSUE_BODY:-0}" = "1" ]; then
  if [ -f docs/demo-issue.md ]; then
    echo "Refreshing issue #$ISSUE body from docs/demo-issue.md (DEMO_REFRESH_ISSUE_BODY=1)"
    gh issue edit "$ISSUE" --repo "$REPO" --body-file docs/demo-issue.md >/dev/null
  else
    echo "DEMO_REFRESH_ISSUE_BODY=1 but docs/demo-issue.md is missing" >&2
    exit 1
  fi
fi

demo_dirty() {
  # Agent implemented the ticket onto main.
  if git cat-file -e "origin/main:src/gates.ts" 2>/dev/null; then
    return 0
  fi
  # Product tree drifted from the frozen seed.
  if ! git diff --quiet "$SEED_SHA" origin/main -- src index.html; then
    return 0
  fi
  return 1
}

MAIN_SHA="$(git rev-parse origin/main)"
MAIN_SHORT="$(printf '%.7s' "$MAIN_SHA")"

if demo_dirty; then
  echo "Demo product files on origin/main ($MAIN_SHORT) differ from seed $SEED_SHORT."
  BRANCH="cursor/restore-demo-seed-$(date +%Y%m%d%H%M%S)"
  git checkout -B "$BRANCH" origin/main
  # checkout updates files that exist in the seed; it does not delete files
  # added later (e.g. src/gates.ts). Replace the product tree explicitly.
  git rm -rf src >/dev/null
  git checkout "$SEED_SHA" -- src index.html
  if git diff --quiet --cached && git diff --quiet; then
    echo "Nothing to restore after checkout; unexpected state." >&2
    exit 1
  fi
  git commit -m "Restore Campaign Gate product seed for the demo"
  git push -u origin "$BRANCH"
  PR_URL="$(gh pr create --repo "$REPO" --base main --head "$BRANCH" \
    --title "Restore demo product seed" \
    --body "Dry-run or merge left product files ahead of the presenter seed. This restores \`src/\` and \`index.html\` from \`$SEED_SHORT\` and leaves tooling (including \`scripts/reset-demo.sh\`) intact.")"
  echo "Opened restore PR: $PR_URL"
  echo "Merge that PR, then re-run ./scripts/reset-demo.sh if you still have agent branches open."
  exit 0
fi

echo "origin/main product tree matches the seed (tooling commits on main are fine)."

git checkout main >/dev/null 2>&1 || git checkout -B main origin/main
git reset --hard origin/main >/dev/null

if [ -e src/gates.ts ]; then
  echo "src/gates.ts is still present on the working tree. Demo seed is wrong." >&2
  exit 1
fi

echo
echo "Demo ready:"
echo "  main  $MAIN_SHORT (product seed $SEED_SHORT)"
echo "  issue https://github.com/$REPO/issues/$ISSUE"
echo "  page  should still Publish with no checklist"
