#!/bin/sh
# The compiler's checks, then its lints, for the edition's own code: any finding fails. The code in
# vendor/ is Blood's own, copied, so what is said of it isn't ours to act on.
set -eu
cd "$(dirname "$0")/.."
blood --all-errors check
said=$(blood lint 2>&1) || true
ours=$(printf '%s\n' "$said" | grep -E '^(brand|mutation|mutastic|samples/library)/' || true)
[ -z "$ours" ] || { printf '%s\n' "$ours"; exit 1; }
echo "no lint in our own code"
