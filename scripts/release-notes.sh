#!/bin/sh
# The notes of release X.Y.Z: release-notes/X.Y.Z.md, then a link to its section of CHANGELOG.md. It
# fails when either is missing, or when the version built isn't X.Y.Z, so no release goes out without.
#   scripts/release-notes.sh X.Y.Z
set -eu
cd "$(dirname "$0")/.."
version=${1:?"usage: scripts/release-notes.sh X.Y.Z"}
built=$(sed -n 's/^pub const VERSION: str = "\(.*\)"$/\1/p' mutastic/report.blood)
[ "$built" = "$version" ] || { echo "release-notes: this is $built, not $version" >&2; exit 1; }
grep -q "^## $version (20[0-9-]*)$" CHANGELOG.md || { echo "release-notes: CHANGELOG.md has no section for $version" >&2; exit 1; }
[ -s "release-notes/$version.md" ] || { echo "release-notes: there's no release-notes/$version.md" >&2; exit 1; }
cat "release-notes/$version.md"
printf '\n[Everything in %s](https://github.com/mutastic/mutastic-blood/blob/v%s/CHANGELOG.md)\n' "$version" "$version"
