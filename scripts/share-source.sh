#!/usr/bin/env bash
# Saves an example's committed files as its Space's source and shows the Remix button.
# Usage: scripts/share-source.sh <directory> <space>
set -euo pipefail

directory=${1%/}
space=$2
team=spacefast-examples
root=$(git rev-parse --show-toplevel)
revision=$(git -C "$root" rev-parse HEAD)
sf=${SF_BIN:-sf}
work=$(mktemp -d)
git init --quiet --initial-branch=main "$work"
cd "$work"

# The remote's URL holds a token, so git output is masked.
masked() { "$@" 2>&1 | sed -E 's#://[^@ ]*@#://***@#g'; }

$sf git origin --set-origin --space "$space" --team "$team" --json >/dev/null
# This only saves source. The publish step owns what is live.
$sf git update --space "$space" --team "$team" --connection-type hosted \
  --no-auto-deploy-production --no-auto-deploy-previews --json >/dev/null

if git ls-remote --exit-code --heads origin main >/dev/null 2>&1; then
  masked git fetch --quiet origin main
  git reset --quiet --soft FETCH_HEAD
fi
git -C "$root" archive "$revision:$directory" | tar -x
git add --all --force
if ! git diff --cached --quiet; then
  git commit --quiet -m "Copy $directory from spacefast/examples@${revision:0:7}"
  masked git push --quiet origin main
fi

# Sharing is set once, by someone who may change access. After that this only reads it.
shared=$($sf source availability --space "$space" --team "$team" --json)
if ! jq -e '.data.enabled and .data.remixButton' <<<"$shared" >/dev/null; then
  $sf source availability --space "$space" --team "$team" --enable --remix-button --json
fi
