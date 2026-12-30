#!/bin/sh
# Packs dist/mutastic as it's released, into dist/mutastic-blood-<version>-<os>-<arch>.tar.gz: one
# directory of that name with `mutastic`, the README, the changelog, and the licences of everything in
# the binary, Blood's from the release of it on the PATH. Build it first: just build.
set -eu
cd "$(dirname "$0")/.."
version=$(sed -n 's/^pub const VERSION: str = "\(.*\)"$/\1/p' mutation/report.blood)
case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) system=linux-x86_64 ;;
    Darwin-arm64) system=macos-arm64 ;;
    *) echo "package: there's no release for $(uname -s) on $(uname -m)" >&2; exit 2 ;;
esac
said=$(dist/mutastic --version)
case "$said" in *"$version"*) ;; *) echo "package: dist/mutastic says $said, not $version: build it again" >&2; exit 1 ;; esac
name=mutastic-blood-$version-$system
rm -rf "dist/$name"
mkdir -p "dist/$name/licenses/blood"
cp dist/mutastic README.md CHANGELOG.md LICENSE LICENSE-MIT NOTICE "dist/$name/"
cp licenses/*.txt "dist/$name/licenses/"
cp vendor/syntax/LICENSE "dist/$name/licenses/blood/LICENSE"
blood=$(command -v blood)
while [ -L "$blood" ]; do blood=$(cd "$(dirname "$blood")" && readlink "$blood"); done
cp "$(dirname "$blood")/THIRD-PARTY-NOTICES.md" "$(dirname "$blood")/UNICODE-LICENSE.txt" "dist/$name/licenses/blood/"
tar -czf "dist/$name.tar.gz" -C dist "$name"
rm -rf "dist/$name"
echo "dist/$name.tar.gz"
