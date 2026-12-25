# Sourced by the scripts that change a Space. Needs $sf and $team.

# Those scripts change folder, so a relative temporary folder would stop working.
TMPDIR=$(realpath "${TMPDIR:-/tmp}")
export TMPDIR

# Prints the ID of the Space whose current name is $1, or returns 4 when there is none.
# A renamed Space still answers to its old name, so the reply has to carry the name asked for.
find_space() {
  local errors reply status=0
  errors=$(mktemp)
  reply=$($sf api GET "/v1/spaces/resolve?ref=$1&teamRef=$team" --json 2>"$errors") || status=$?
  if [ "$status" = 0 ]; then
    jq -er --arg slug "$1" --arg team "$team" \
      '.data | select(.slug == $slug and .teamSlug == $team) | .id' <<<"$reply" || {
      echo "$1 isn't the current name of a Space in $team." >&2
      status=1
    }
  elif jq -e '.error.code == "not_found"' "$errors" >/dev/null 2>&1; then
    status=4
  else
    cat "$errors" >&2
    echo "Couldn't look up $1." >&2
    status=1
  fi
  rm -f "$errors"
  return "$status"
}
