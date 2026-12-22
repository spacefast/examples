#!/usr/bin/env bash
# Saves an example's committed files as its Space's source and shows the Remix button.
#
#   scripts/share-source.sh recipes/arcade/site
#   scripts/share-source.sh coffee-flight
set -euo pipefail

directory=${1:-}
team=spacefast-examples
root=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)
sf=${SF_BIN:-sf}

# The Space always comes from the repo, so one example can't replace another's source.
if [[ $directory =~ ^recipes/([a-z0-9-]+)/site$ && -f $root/recipes/${BASH_REMATCH[1]}/meta.json ]]; then
  space=$(jq -er '.publish_slug // .slug' "$root/recipes/${BASH_REMATCH[1]}/meta.json")
elif ! space=$(jq -er --arg directory "$directory" '.[$directory] // empty' "$root/spaces.json"); then
  echo "Usage: scripts/share-source.sh <recipes/slug/site or a directory in spaces.json>" >&2
  exit 1
fi
revision=$(git -C "$root" rev-parse HEAD)
if [ "$(git -C "$root" cat-file -t "$revision:$directory" 2>/dev/null)" != tree ]; then
  echo "$directory has no committed files." >&2
  exit 1
fi

# The remote's URL holds a token, so this folder never outlives the script.
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
trap 'exit 130' INT
trap 'exit 143' HUP TERM
git init --quiet --initial-branch=main "$work"
cd "$work"
masked() { "$@" 2>&1 | sed -E 's#://[^@ ]*@#://***@#g'; }

$sf git origin --set-origin --space "$space" --team "$team" --json >/dev/null
# This only saves source. The publish step owns what is live.
$sf git update --space "$space" --team "$team" --connection-type hosted \
  --no-auto-deploy-production --no-auto-deploy-previews --json >/dev/null

# ls-remote exits with 2 when the Space has no source yet. Anything else is a real failure.
found=0
masked git ls-remote --exit-code --heads origin main >/dev/null || found=$?
if [ "$found" = 0 ]; then
  masked git fetch --quiet origin main
  git reset --quiet --soft FETCH_HEAD
elif [ "$found" != 2 ]; then
  echo "Couldn't read the source of $space." >&2
  exit "$found"
fi
git -C "$root" archive "$revision:$directory" | tar -x
git add --all --force
if ! git diff --cached --quiet; then
  git commit --quiet -m "Copy $directory from spacefast/examples@${revision:0:7}"
  masked git push --quiet origin main
fi

# Sharing is set once, by someone who may change access. After that this only reads it.
shared=$($sf source availability --space "$space" --team "$team" --json)
shown=$(jq -r '.data | if ([.enabled, .remixButton] | map(type)) == ["boolean", "boolean"]
  then .enabled and .remixButton else error("Unexpected source availability") end' <<<"$shared")
if [ "$shown" != true ]; then
  $sf source availability --space "$space" --team "$team" --enable --remix-button --json
fi
