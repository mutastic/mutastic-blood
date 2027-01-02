#!/bin/sh
# Builds a copy under another name, by changing brand/brand.blood alone, and runs its commands and
# samples/library on samples/pricing. It fails when anything they say or write still has mutastic's
# name, other than in the file formats every edition shares. The copy is kept, for a look, when a
# directory is given.
#   scripts/renamed.sh [DIR]
set -eu
cd "$(dirname "$0")/.."
if [ -n "${1:-}" ]; then work=$1; mkdir -p "$work"; else work=$(mktemp -d); trap 'rm -rf "$work"' EXIT; fi
work=$(cd "$work" && pwd)
mkdir -p "$work/samples"
cp -R brand mutation mutastic vendor workspace.blood samples/pricing "$work"
cp -R samples/library "$work/samples"
rm -rf "$work/pricing/.blood"
mkdir -p "$work/apart"
mv "$work/pricing" "$work/apart/pricing"
# name NAME VALUE: one constant of the copy's.
name() { sed -i.old -E "s|^(pub const $1: str = ).*|\1$2|" "$work/brand/brand.blood"; grep -qF "pub const $1: str = $2" "$work/brand/brand.blood"; }
name NAME '"plain"'
name COMMAND '"lang mutate"'
name RELEASE '"plain"'
name VARIABLES '"PLAIN"'
name CONFIG '"plain.yaml"'
name DECISIONS '".plain"'
name WORK '".blood/plain"'
name OPERATORS '"plain"'
name SITE '"https://plain.example"'
name DOCS '"https://plain.example/lang"'
name MARK '""'
name ICON '"data:,"'
name STYLE '":root{--link:#34495e}"'
rm "$work/brand/brand.blood.old"
(cd "$work" && blood build --dev mutastic.main -o plain && blood build --dev library.main -o library) >&2
said=$work/said
mkdir -p "$said"
cd "$work/apart/pricing"
export PLAIN_GITHUB=off PLAIN_AGENT=0
# keep NAME STATUS ARGS...: what one command says, and that it ends as it should.
keep() {
    file=$1; status=$2; shift 2
    got=0
    "$work/plain" "$@" > "$said/$file" 2>&1 || got=$?
    [ "$got" = "$status" ] || { cat "$said/$file"; echo "renamed: $* ended with $got, not $status" >&2; exit 1; }
}
keep version 0 --version
keep help 0 --help
for c in run verify explain ignore next baseline 'gate open' 'gate check' 'gate close' mutants init doctor; do
    # shellcheck disable=SC2086 # `gate open` is two words
    keep "help-$c" 0 $c --help
done
keep notes 0 init --agents
keep doctor-no-run 0 doctor
keep unknown 2 rnu
keep no-operator 2 run --operators=zebra
keep mutants 0 mutants --operators=all
keep one-operator 0 mutants --operators=plain/boundary
keep one-namespace 0 mutants --operators=plain
keep run 1 run --format=full --threshold=100 --report=json,html,sarif
cp .blood/plain/mutation.html "$work/missed.html"
sed '/^ *\/\//d' .blood/plain/mutation.html > "$said/missed.html"
# A tool of one's own, over the engine alone.
got=0; "$work/library" . > "$said/library" 2>&1 || got=$?
[ "$got" = 1 ] && grep -q '^10 caught, 1 missed$' "$said/library" || { cat "$said/library"; echo "renamed: samples/library ended with $got" >&2; exit 1; }
keep doctor 0 doctor --format=agent
keep doctor-events 0 doctor --format=jsonl
keep events 1 run --format=jsonl --threshold=100
keep agent 0 explain m70d30f81 --format=agent
keep person 0 explain m70d30f81
keep next 1 next
keep verify 1 verify m70d30f81
keep ignore 0 ignore m70d30f81 --reason='decided elsewhere'
keep baseline 0 baseline
printf 'operators:\n  - plain/boundary\nrules:\n  - mutate: pricing.**\n    arid: [plain:output]\n    reason: a try\n' > plain.yaml
printf 'doctor:\n  - skip: zebra\n' >> plain.yaml
keep doctor-broken 1 doctor
sed -i.old '/^doctor:/,$d' plain.yaml && rm plain.yaml.old
keep configured 0 run --threshold=0
for file in .plain/ignores.yaml .plain/baseline.yaml .blood/plain/mutation.json .blood/plain/mutation.html .blood/plain/mutation.sarif; do
    [ -s "$file" ] || { echo "renamed: no $file" >&2; exit 1; }
    # Without the page's comments, which nobody is shown.
    sed '/^ *\/\//d' "$file" > "$said/${file##*/}"
done
grep -q 'lang mutate verify m70d30f81' "$said/run"
grep -q 'plain/boundary · https://plain.example/lang/operators/' "$said/run"
# The names every edition's files share, which their readers look for.
left=$(cd "$said" && grep -rino '.\{0,40\}mutastic.\{0,40\}' . \
    | grep -vE '"schema":"mutastic\.events/v1"|"?mutastic(Id/v1)?"?: ?["{]|sameMutasticAsLastRun|(R|raw)\.mutastic|cargo mutastic' || true)
[ -z "$left" ] || { printf '%s\n' "$left" >&2; echo "renamed: mutastic's name is still there" >&2; exit 1; }
echo "renamed: nothing says mutastic"
