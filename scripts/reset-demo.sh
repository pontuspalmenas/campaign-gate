#!/usr/bin/env bash
# Restore Campaign Gate to the presenter seed after a dry run.
# Prefer this over asking an agent to reset.
#
# Safe by design:
# - Closes open PRs without merging (dry-run leftovers).
# - Never rewrites main back to the repo's first commit (that would delete this script).
# - Only restores product files when the demo fixture is dirty (e.g. gates landed on main).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REPO="${DEMO_REPO:-pontuspalmenas/campaign-gate}"
ISSUE="${DEMO_ISSUE:-1}"
# Frozen product fixture. Tooling commits on main after this are fine.
SEED_SHA="${DEMO_SEED_SHA:-$(git rev-list --max-parents=0 HEAD)}"
SEED_SHORT="${SEED_SHA:0:7}"
PRODUCT_PATHS=(src index.html)

if ! command -v gh >/dev/null; then
  echo "gh is required" >&2
  exit 1
fi

echo "==> Product seed: $SEED_SHORT"
echo "==> Repo: $REPO"
echo

git fetch origin main --quiet

# Close open pull requests without merging.
mapfile -t OPEN_PRS < <(gh pr list --repo "$REPO" --state open --json number,title,headRefName --jq '.[] | [.number, .headRefName, .title] | @tsv')
if ((${#OPEN_PRS[@]} == 0)); then
  echo "No open pull requests."
else
  for row in "${OPEN_PRS[@]}"; do
    number="${row%%$'\t'*}"
    rest="${row#*$'\t'}"
    branch="${rest%%$'\t'*}"
    title="${rest#*$'\t'}"
    echo "Closing PR #$number ($branch): $title"
    gh pr close "$number" --repo "$REPO" --comment "Demo reset: closing without merge so main stays on the seed." >/dev/null
    if [[ -n "$branch" && "$branch" != "main" ]]; then
      if git ls-remote --exit-code --heads origin "$branch" >/dev/null 2>&1; then
        echo "  Deleting remote branch $branch"
        git push origin --delete "$branch" >/dev/null
      fi
    fi
  done
fi

# Keep issue #1 open with the accepted demo body.
if [[ -f docs/demo-issue.md ]]; then
  BODY_FILE="docs/demo-issue.md"
else
  BODY_FILE=""
fi

STATE="$(gh issue view "$ISSUE" --repo "$REPO" --json state --jq .state)"
if [[ "$STATE" == "CLOSED" ]]; then
  echo "Reopening issue #$ISSUE"
  gh issue reopen "$ISSUE" --repo "$REPO" >/dev/null
else
  echo "Issue #$ISSUE is already open."
fi

if [[ -n "$BODY_FILE" ]]; then
  echo "Refreshing issue #$ISSUE body from $BODY_FILE"
  gh issue edit "$ISSUE" --repo "$REPO" --body-file "$BODY_FILE" >/dev/null
fi

demo_dirty() {
  # Agent implemented the ticket onto main.
  if git cat-file -e "origin/main:src/gates.ts" 2>/dev/null; then
    return 0
  fi
  # Product tree drifted from the frozen seed.
  if ! git diff --quiet "$SEED_SHA" origin/main -- "${PRODUCT_PATHS[@]}"; then
    return 0
  fi
  return 1
}

MAIN_SHA="$(git rev-parse origin/main)"
MAIN_SHORT="${MAIN_SHA:0:7}"

if demo_dirty; then
  echo "Demo product files on origin/main ($MAIN_SHORT) differ from seed $SEED_SHORT."
  BRANCH="cursor/restore-demo-seed-$(date +%Y%m%d%H%M%S)"
  git checkout -B "$BRANCH" origin/main
  git checkout "$SEED_SHA" -- "${PRODUCT_PATHS[@]}"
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

if [[ -e src/gates.ts ]]; then
  echo "src/gates.ts is still present on the working tree. Demo seed is wrong." >&2
  exit 1
fi

echo
echo "Demo ready:"
echo "  main  $MAIN_SHORT (product seed $SEED_SHORT)"
echo "  issue https://github.com/$REPO/issues/$ISSUE"
echo "  page  should still Publish with no checklist"
