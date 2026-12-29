#!/bin/sh
# Puts the Blood this edition is built with in a directory (.tools unless named): one release of a
# language that changes weekly, its archive checked against the hash recorded here. Linux on x86-64
# alone for now; elsewhere, install Blood from its own site.
set -eu
version=0.0.26
archive=blood-0.0.26-linux-x86_64.tar.gz
sha256=48d8559540831112ae35d5699db990eec5176566eee8e3ac29505fd34e62c1e6
to=${1:-.tools}
[ ! -x "$to/blood" ] || exit 0
mkdir -p "$to"
curl -fsSL -o "$to/$archive" "https://github.com/anomalyco/blood/releases/download/v$version/$archive"
echo "$sha256  $to/$archive" | sha256sum -c - >&2
tar -xf "$to/$archive" -C "$to"
rm "$to/$archive"
"$to/blood" --version
