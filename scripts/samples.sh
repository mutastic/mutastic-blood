#!/bin/sh
# Runs each command of the built edition on a copy of samples/pricing, and compares what it says
# and its exit status with samples/expected. `--update` writes those files again, to be reviewed as
# any other change.
set -eu
cd "$(dirname "$0")/.."
root=$PWD
edition=${MUTASTIC_BLOOD:-$root/dist/mutastic}
[ -x "$edition" ] || { echo "no edition at $edition: build it with just build" >&2; exit 2; }
# The same on a person's machine, an agent's and GitHub's.
export MUTASTIC_GITHUB=off
# The same words whoever runs this: a person, a coding agent or CI.
unset MUTASTIC_PROGRESS MUTASTIC_HEARTBEAT MUTASTIC_VOCABULARY || true
export MUTASTIC_AGENT=0 MUTASTIC_FORMAT=full
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -R samples/pricing samples/operators "$work"
rm -rf "$work/pricing/.blood" "$work/operators/.blood"
failed=0
# What changes from run to run: the times, and the marks around the code's own text.
steady() { sed -E '/^estimate/s/up to [0-9.]+m?s/up to N/; s/ of [0-9]+ [A-Z][a-z]+ [0-9]+ [0-9:]+ UTC/ of DATE/; s/^(building .* in )[0-9]+ cop(y|ies)/\1N copies/; s/ in ([0-9]+m)?[0-9.]+m?s( ·|$)/ in N s\2/; s/([0-9]+m)?[0-9]+(\.[0-9]+)? ?m?s$/N s/; s/^( *(Duration|Start at) ).*/\1N/; s/ · [0-9]+ workers?$/ · N workers/; s/(mutastic-data )[0-9a-f]+/\1XXXXXXXX/g; s/on blood [0-9.]+/on blood N/; s/gated from [0-9a-f]+/gated from COMMIT/; s/--since=[0-9a-f]{40}/--since=COMMIT/; s/the run on [0-9]+ [A-Z][a-z]+, [a-z]+/the run on DATE/; s/"ranAt":"[^"]*"/"ranAt":"DATE"/; s/"(durationMs|coverageMs)":[0-9]+/"\1":0/g; s/("name":"blood","version":")[0-9.]+/\1N/; s#"[^"]*/pricing([/"])#"/…/pricing\1#g'; }
# expect NAME ARGS...: one command, run in the copy.
expect() {
    name=$1; shift
    status=0
    (cd "$work/$in" && "$edition" "$@") > "$work/out" 2>&1 || status=$?
    { echo "\$ mutastic $*"; steady < "$work/out"; echo "exit $status"; } > "$work/said"
    if [ "$update" = 1 ]; then cp "$work/said" "samples/expected/$name.txt"; return; fi
    if diff -u "samples/expected/$name.txt" "$work/said"; then echo "ok $name"; else echo "not as expected: $name" >&2; failed=1; fi
}
update=0
in=pricing
[ "${1:-}" != --update ] || update=1
expect mutants mutants
expect doctor-no-run doctor
expect estimate-none mutants --operators=stronger
expect run-full run --format=full
expect doctor-fine doctor
expect estimate-recorded mutants --operators=stronger
expect estimate mutants --estimate
expect run-agent run --format=agent
expect report-sarif run --format=full --report=sarif
cat "$work/pricing/.blood/mutastic/mutation.sarif" | sed "s#file://.*/pricing/#file:///…/pricing/#" > "$work/out"
if [ "$update" = 1 ]; then cp "$work/out" samples/expected/mutation.sarif; elif ! diff -u samples/expected/mutation.sarif "$work/out"; then echo "not as expected: mutation.sarif" >&2; failed=1; fi
# One worker, so that the events come in one order.
expect events run --format=jsonl --workers=1
expect events-next next --format=jsonl
expect events-explain explain m70d30f81 --format=jsonl
expect events-refused verify m00000000 --format=jsonl
expect run-brief run --format=brief
expect run-concise run --format=concise
expect run-grouped run --format=grouped --vocabulary=classic
expect explain-coloured explain m70d30f81 --color=always
expect shard-1 run --shard=1/2 --format=concise
expect shard-missing run --from-shards=.blood/mutastic
expect shard-2 run --shard=2/2 --format=concise
expect from-shards run --from-shards=.blood/mutastic --format=concise
expect kill-matrix run --kill-matrix --only=mecf765b9 --format=jsonl
expect confirmed verify mecf765b9 --confirm-catches
expect left-out-nothing run --only=m70d30f81 "--exclude-tests=pricing.tests.big orders get ten percent of"
expect next next --format=full
expect explain explain m70d30f81
expect verify-missed verify m70d30f81
expect unknown-id verify m00000000
expect unknown-command rnu
expect at-none run --at=pricing.blood:1
expect propose ignore m70d30f81 --propose --as=equivalent --reason="Differs only when the total is 100. That can't happen because the shop sells in tens from 110."
expect accept ignore --accept m70d30f81
expect ignored verify m70d30f81
expect remove ignore --remove m70d30f81
expect baseline baseline
expect known run --fail-on-new --format=full
printf '\ntest "ten percent at the edge" {\n    assert pricing.Pricing.new().discount(100) == 10\n}\n' >> "$work/pricing/pricing_tests.blood"
expect verify-caught verify m70d30f81
expect prune baseline --prune
printf 'rules:\n  - skip: pricing.Pricing.discount\n    reason: decided by law\nexclude-tests:\n  - test: pricing.tests.big orders get ten percent off\n    reason: until the change lands\n' > "$work/pricing/mutastic.yaml"
expect configured run --format=full
printf 'rules:\n  - skip: pricing.Pricing.discount\n' > "$work/pricing/mutastic.yaml"
expect config-refused run
expect doctor-broken doctor
printf 'doctor:\n  - skip: untested-code\n    reason: the importer goes in March\n' > "$work/pricing/mutastic.yaml"
rm "$work/pricing/.mutastic/baseline.yaml"
cp samples/pricing/pricing_tests.blood "$work/pricing/"
expect held-high run --format=concise --threshold=95
expect doctor doctor
expect doctor-agent doctor --format=agent
expect doctor-events doctor --format=jsonl
# Every operator's mutants, on a place for each: that they compile, and how each reads.
in=operators
expect operators mutants --operators=all
# No progress: two workers name what they miss in no fixed order.
expect operators-run run --progress=none --operators=all --no-suggestions --threshold=0 --format=grouped
in=pricing
# An agent's task, in a repository of its own.
rm -rf "$work/pricing"
cp -R samples/pricing "$work/pricing"
rm -rf "$work/pricing/.blood"
(cd "$work/pricing" && git init -q && git add -A && git -c user.name=mutastic -c user.email=mutastic@localhost commit -qm start)
expect gate-none gate check
expect gate-open gate open
expect gate-untouched gate check
sed 's/total >= 100/total >= 110/' samples/pricing/pricing.blood > "$work/pricing/pricing.blood"
expect gate-held gate check
printf '\ntest "ten percent at the edge" {\n    assert pricing.Pricing.new().discount(110) == 11\n    assert pricing.Pricing.new().discount(109) == 0\n}\n' >> "$work/pricing/pricing_tests.blood"
expect gate-passed gate check
sed 's/total \/ 10/total \/ 5/' samples/pricing/pricing.blood > "$work/pricing/pricing.blood"
expect gate-red gate check
cp samples/pricing/pricing_tests.blood samples/pricing/pricing.blood "$work/pricing/"
expect gate-taken gate check
expect gate-close gate close
echo '{"session_id":"one"}' > "$work/in.json"
exec < "$work/in.json"
expect gate-hook-open gate open --hook=claude
sed 's/total >= 100/total >= 110/' samples/pricing/pricing.blood > "$work/pricing/pricing.blood"
expect gate-hook-check gate check --hook=claude < "$work/in.json"
expect gate-hook-again gate check --hook=claude < "$work/in.json"
exit $failed
