#!/usr/bin/env bash
# Publishes a built recipe and saves its source, so the site always has a working Remix button.
#
#   scripts/publish-recipe.sh arcade site/dist
#
# The publishing workflow runs this. The second argument is the built folder inside the recipe.
set -euo pipefail

slug=${1:-}
built=${2:-}
team=spacefast-examples
root=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)
sf=${SF_BIN:-sf}

if ! [[ $slug =~ ^[a-z0-9-]+$ ]] || [ -z "$built" ] || [ ! -d "$root/recipes/$slug/$built" ]; then
  echo "Usage: scripts/publish-recipe.sh <recipe slug> <built folder in that recipe>" >&2
  exit 1
fi
# From the commit, as share-source.sh does, so both always use the same Space.
meta=$(git -C "$root" show "HEAD:recipes/$slug/meta.json")
space=$(jq -er '.publish_slug // .slug' <<<"$meta")

options=(
  --team "$team"
  --source-type git
  --git-repository "$GITHUB_REPOSITORY"
  --git-branch "$GITHUB_REF_NAME"
  --git-commit "$GITHUB_SHA"
  --wait
  --json
)
if [ "$(jq -r '.runtime // "static"' <<<"$meta")" = zero ]; then
  # The Build step already ran the framework build and `sf build`.
  options+=(--skip-build)
fi
publish() { (cd "$root/recipes/$slug" && $sf publish "$built" "${options[@]}" "$@"); }
share() { "$root/scripts/share-source.sh" "recipes/$slug/site"; }

if failure=$($sf spaces inspect --space "$space" --team "$team" --json 2>&1 >/dev/null); then
  # Source first: if it can't be shared, the site people see now stays up.
  share
  publish --space "$space"
elif jq -e '.error.code == "not_found"' <<<"$failure" >/dev/null 2>&1; then
  # A new recipe has no Space to hold its source until it's published.
  publish --slug "$space"
  share
else
  printf '%s\n' "$failure" >&2
  echo "Couldn't look up $space, so nothing was published." >&2
  exit 1
fi
