#!/usr/bin/env bash
# Restore Campaign Gate to the presenter seed after a dry run.
# Prefer this over asking an agent to reset.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REPO="${DEMO_REPO:-pontuspalmenas/campaign-gate}"
ISSUE="${DEMO_ISSUE:-1}"
SEED_SHA="$(git rev-list --max-parents=0 HEAD)"
SEED_SHORT="${SEED_SHA:0:7}"

if ! command -v gh >/dev/null; then
  echo "gh is required" >&2
  exit 1
fi

echo "==> Seed commit: $SEED_SHORT"
echo "==> Repo: $REPO"
echo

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

# Ensure local and origin/main match the seed.
git fetch origin main --quiet
MAIN_SHA="$(git rev-parse origin/main)"
if [[ "$MAIN_SHA" == "$SEED_SHA" ]]; then
  echo "origin/main is still the seed. Nothing to restore."
else
  echo "origin/main moved to ${MAIN_SHA:0:7}. Restoring seed on main."
  echo "Branch protection may reject a direct push. If this fails, open a restore PR manually."
  git checkout main >/dev/null 2>&1 || git checkout -B main origin/main
  git reset --hard "$SEED_SHA"
  if git push --force-with-lease origin main; then
    echo "main restored to $SEED_SHORT"
  else
    echo "Force-push to main failed. Create a branch from the seed and open a PR that resets the tree." >&2
    exit 1
  fi
fi

git checkout main >/dev/null 2>&1 || true
git reset --hard origin/main >/dev/null

if [[ -e src/gates.ts ]]; then
  echo "src/gates.ts is still present on the working tree. Demo seed is wrong." >&2
  exit 1
fi

echo
echo "Demo ready:"
echo "  main  $SEED_SHORT"
echo "  issue https://github.com/$REPO/issues/$ISSUE"
echo "  page  should still Publish with no checklist"
