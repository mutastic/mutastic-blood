#!/bin/sh
# Puts the Blood this edition is built with in a directory (.tools unless named): one release of a
# language that changes weekly, its archive checked against the hash recorded here. For Linux on
# x86-64 and macOS on Apple silicon, which are those this edition is checked on.
set -eu
version=0.0.26
case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) for=linux-x86_64 sha256=48d8559540831112ae35d5699db990eec5176566eee8e3ac29505fd34e62c1e6 ;;
    Darwin-arm64) for=macos-arm64 sha256=d057a989731a975d68da322a5cee546b72dff5a0553ae9a7df0bf3cdbe2bf028 ;;
    *) echo "get-blood: this edition is checked on Linux on x86-64 and macOS on Apple silicon, not on $(uname -s) on $(uname -m). To build Blood yourself: https://github.com/anomalyco/blood" >&2; exit 2 ;;
esac
archive=blood-$version-$for.tar.gz
to=${1:-.tools}
[ ! -x "$to/blood" ] || exit 0
mkdir -p "$to"
curl -fsSL -o "$to/$archive" "https://github.com/anomalyco/blood/releases/download/v$version/$archive"
if command -v sha256sum > /dev/null; then sum="sha256sum"; else sum="shasum -a 256"; fi
echo "$sha256  $to/$archive" | $sum -c - >&2
tar -xf "$to/$archive" -C "$to"
rm "$to/$archive"
"$to/blood" --version
