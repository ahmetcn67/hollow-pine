#!/bin/bash
# Used by .github/workflows/build.yml: replaces the branch build-output with this build's result.
# bash tools/build_output.sh <ok: true|false> [video_url]        needs EP MODE N GITHUB_TOKEN GITHUB_REPOSITORY GITHUB_SHA
set -eu; o=$(mktemp -d); d="episodes/$EP"
mkdir -p "$o/data" "$o/review"; cp "$d"/data/*.json "$d"/data/narration.mp3 "$o/data/" 2>/dev/null || true; cp "$d"/review/*.jpg "$o/review/" 2>/dev/null || true
cat log*.txt > "$o/log.txt" 2>/dev/null || true
jq -n --arg ep "$EP" --arg mode "$MODE" --argjson n "$N" --arg sha "$GITHUB_SHA" --argjson ok "$1" --arg v "${2:-}" '{ep:$ep,mode:$mode,n:$n,sha:$sha,ok:$ok,video_url:(if $v=="" then null else $v end)}' > "$o/status.json"
cat "$o/status.json"; cd "$o"; git init -q -b build-output; git add -A
git -c user.name="hollow-pine-build" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qm "$EP $MODE $N"
git push -qf "https://x-access-token:$GITHUB_TOKEN@github.com/$GITHUB_REPOSITORY" HEAD:build-output
