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

id=$(find_space "$space") || { echo "Nothing was shared." >&2; exit 1; }
# The publishing script passes the Space it's publishing, so both change the same one.
if [ $# -gt 1 ] && [ "$id" != "$2" ]; then
  echo "$space is no longer the Space being published. Nothing was shared." >&2
  exit 1
fi
space=$id

# Prints whether people can copy the source and see the button. Any other reply is a failure.
sharing() {
  $sf source availability --space "$space" --team "$team" "$@" --json |
    jq -rs 'if length == 1 and (.[0].data | [.enabled, .remixButton] | map(type)) == ["boolean", "boolean"]
      then .[0].data | if .enabled and .remixButton then "on" elif .enabled then "no button" else "off" end
      else error("Unexpected source availability") end'
}
shared=$(sharing)

# Sharing opens everything in a source, drafts and tags included. Until it's shared, it may
# hold only copies this script made of files that are already public here. Prints the last one.
# Every step returns by itself, because errexit is off where this is called.
only_copies() {
  local list reply refs head fetched commits commit message public saved
  for list in "branches?connectionType=hosted&ephemeral=true" "workspaces?status=open" "workspaces?status=closed"; do
    reply=$($sf api GET "/v1/spaces/$space/source/$list" --json) || return 1
    jq -es 'length == 1 and (.[0].data | .branches // .workspaces) == []' <<<"$reply" >/dev/null || return 1
  done
  refs=$(git ls-remote --refs origin 2>/dev/null) || return 1
  [ -n "$refs" ] || return 0
  [ "$(cut -f 2 <<<"$refs")" = refs/heads/main ] || return 1
  head=$(cut -f 1 <<<"$refs") || return 1
  masked git fetch --quiet origin main >&2 || return 1
  # Someone may have pushed since the list above. Then this isn't the commit to check.
  fetched=$(git rev-parse --verify --quiet FETCH_HEAD) || return 1
  [ "$fetched" = "$head" ] || return 1
  commits=$(git rev-list "$head") || return 1
  [ -n "$commits" ] || return 1
  for commit in $commits; do
    message=$(git log -1 --format=%B "$commit") || return 1
    [[ $message =~ ^"Copy $directory from spacefast/examples@"([0-9a-f]{7,40})$ ]] || return 1
    public=$(git -C "$root" rev-parse --verify --quiet "${BASH_REMATCH[1]}:$directory") || return 1
    saved=$(git rev-parse --verify --quiet "$commit^{tree}") || return 1
    [ -n "$saved" ] && [ "$saved" = "$public" ] || return 1
  done
  echo "$head"
}
# Prints the commit main is on now, or nothing when there is no main.
saved_main() {
  local refs
  refs=$(git ls-remote origin refs/heads/main 2>/dev/null) || {
    echo "Couldn't read the source of $space." >&2
    return 1
  }
  cut -f 1 <<<"$refs"
}
refuse() {
  echo "$directory's Space may hold source that isn't public yet. Check it, then share it yourself." >&2
  exit 1
}

$sf git origin --set-origin --space "$space" --team "$team" --json >/dev/null
if [ "$shared" = off ]; then
  head=$(only_copies) || refuse
else
  head=$(saved_main)
  if [ -n "$head" ]; then
    masked git fetch --quiet origin main
    head=$(git rev-parse --verify FETCH_HEAD)
  fi
fi
# This only saves source. The publish step owns what is live.
$sf git update --space "$space" --team "$team" --connection-type hosted \
  --no-auto-deploy-production --no-auto-deploy-previews --json >/dev/null

# Builds on the commit checked above. If main has moved since, the push is refused.
if [ -n "$head" ]; then git reset --quiet --soft "$head"; fi
git -C "$root" archive "$revision:$directory" | tar -x
git add --all --force
if ! git diff --cached --quiet; then
  git commit --quiet -m "Copy $directory from spacefast/examples@${revision:0:7}"
  masked git push --quiet origin main
  head=$(git rev-parse HEAD)
fi

# Checked again, because someone may have added to the source in the meantime.
if [ "$shared" = off ]; then
  checked=$(only_copies) || refuse
  [ "$checked" = "$head" ] || refuse
else
  checked=$(saved_main)
  if [ "$checked" != "$head" ]; then
    echo "The source of $directory changed while it was being saved. Run this again." >&2
    exit 1
  fi
fi
# Sharing is set once, by someone who may change access. After that this only reads it.
if [ "$shared" != on ]; then
  shared=$(sharing --enable --remix-button)
fi
if [ "$shared" != on ]; then
  echo "The source is saved, but Remix isn't available for $directory." >&2
  exit 1
fi
