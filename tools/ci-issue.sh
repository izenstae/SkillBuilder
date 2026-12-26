#!/usr/bin/env sh
# One open issue per kind of problem, assigned to the repository's owner so GitHub tells them. Used by the workflows.
#   ci-issue.sh open  LABEL TITLE BODY    opens the issue, or comments on the one already open
#   ci-issue.sh close LABEL COMMENT       closes it, if one is open
# Needs GH_TOKEN with issues: write, and GITHUB_REPOSITORY.
set -eu
what=$1 label=$2
R="repos/$GITHUB_REPOSITORY"
n=$(gh api "$R/issues?state=open&labels=$label&per_page=1" --jq '.[0].number // empty')
if [ "$what" = close ]; then
  [ -n "$n" ] || exit 0
  gh api "$R/issues/$n/comments" -f body="$3" --silent
  gh api -X PATCH "$R/issues/$n" -f state=closed --silent
elif [ -n "$n" ]; then
  gh api "$R/issues/$n/comments" -f body="$4" --silent
else
  gh api "$R/issues" -f title="$3" -f body="$4" -f "labels[]=$label" -f "assignees[]=${GITHUB_REPOSITORY%%/*}" --jq .html_url
fi
