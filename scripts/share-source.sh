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
source "$root/scripts/find-space.sh"

revision=$(git -C "$root" rev-parse HEAD)
committed() { git -C "$root" show "$revision:$1"; }

# The Space comes from the same commit as the files, so one example can't replace another's source.
if [[ $directory =~ ^recipes/([a-z0-9-]+)/site$ ]]; then
  space=$(committed "recipes/${BASH_REMATCH[1]}/meta.json" | jq -er '.publish_slug // .slug')
elif [ -z "$directory" ] ||
  ! space=$(committed spaces.json | jq -er --arg directory "$directory" '.[$directory] // empty'); then
  echo "Usage: scripts/share-source.sh <recipes/slug/site or a directory in spaces.json>" >&2
  exit 1
fi
if [ "$(git -C "$root" cat-file -t "$revision:$directory" 2>/dev/null)" != tree ]; then
  echo "$directory has no committed files." >&2
  exit 1
fi

# The remote's URL holds a token, so this folder never outlives the script.
work=$(mktemp -d "$TMPDIR/share-source.XXXXXX")
trap 'rm -rf "$work"' EXIT
trap 'exit 130' INT
trap 'exit 143' HUP TERM
git init --quiet --initial-branch=main "$work"
cd "$work"
# Stops here, before anything changes, when Git has no name and email to commit with.
git var GIT_AUTHOR_IDENT >/dev/null
git var GIT_COMMITTER_IDENT >/dev/null
masked() { "$@" 2>&1 | sed -E 's#://[^@ ]*@#://***@#g'; }

space=$(find_space "$space") || { echo "Nothing was shared." >&2; exit 1; }

# Prints whether people can copy the source and see the button. Any other reply is a failure.
sharing() {
  $sf source availability --space "$space" --team "$team" "$@" --json |
    jq -rs 'if length == 1 and (.[0].data | [.enabled, .remixButton] | map(type)) == ["boolean", "boolean"]
      then .[0].data | if .enabled and .remixButton then "on" elif .enabled then "no button" else "off" end
      else error("Unexpected source availability") end'
}
shared=$(sharing)

$sf git origin --set-origin --space "$space" --team "$team" --json >/dev/null
# This only saves source. The publish step owns what is live.
$sf git update --space "$space" --team "$team" --connection-type hosted \
  --no-auto-deploy-production --no-auto-deploy-previews --json >/dev/null

# ls-remote exits with 2 when the Space has no source yet. Anything else is a real failure.
found=0
masked git ls-remote --exit-code --heads origin main >/dev/null || found=$?
if [ "$found" = 0 ]; then
  masked git fetch --quiet origin main
  # Sharing opens a source's whole history, so the first time it may hold only this script's copies.
  others=$(git log --format=%s FETCH_HEAD |
    awk '!/^Copy .+ from spacefast\/examples@[0-9a-f]+$/ { others++ } END { print others + 0 }')
  if [ "$shared" = off ] && [ "$others" != 0 ]; then
    echo "$directory's Space already has other source history. Check it, then share it yourself." >&2
    exit 1
  fi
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
if [ "$shared" != on ] && [ "$(sharing --enable --remix-button)" != on ]; then
  echo "The source is saved, but Remix isn't available for $directory." >&2
  exit 1
fi
