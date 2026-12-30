# The build's verbs, the same words as the other editions' where they have them: `just` lists them.
# Each is one line over blood or a script, so the words outlive the tools beneath.

set minimum-version := "1.59.0"
set default-list

export BLOOD_TOOLCHAIN := "local"

# Turns on the commit message hook
[group('setup')]
setup:
    git config core.hooksPath .githooks

# Downloads the Blood release CI uses into .tools (Linux on x86-64, macOS on Apple silicon)
[group('setup')]
blood:
    sh scripts/get-blood.sh

# Compiles the edition to dist/mutastic
[group('build')]
build:
    mkdir -p dist
    blood build --release mutastic.main -o dist/mutastic

# Packs dist/mutastic as it's released
[group('build')]
package: build
    sh scripts/package.sh

# Checks the types and every lint of the edition's own code
[group('check')]
lint:
    sh scripts/lint.sh

# Runs the edition's own tests, then each command on samples/pricing
[group('check')]
test: build
    blood test mutation mutastic
    sh scripts/samples.sh
    sh scripts/renamed.sh

# Checks docs/ against the command: `just docs --write` writes what it says there
[group('check')]
docs *args: build
    node scripts/docs.mjs {{args}}

# Everything CI runs
[group('check')]
check: lint test docs
