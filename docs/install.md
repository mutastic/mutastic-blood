# Installing mutastic for Blood

> **Pre-alpha.** Each release of this edition works with one release of Blood. Version 0.1.1 works
> with Blood 0.0.26.

## What you need

- `blood` 0.0.26 on your PATH. `blood --version` says which you have.
- Linux on x86-64, or macOS on Apple silicon.

## Download a release

Pick your system, download the archive, check it against the release's `SHA256SUMS`, and unpack it:

```sh
version=0.1.1 system=linux-x86_64   # or macos-arm64
name=mutastic-blood-$version-$system
from=https://github.com/mutastic/mutastic-blood/releases/download/v$version
curl -fsSLO "$from/$name.tar.gz" && curl -fsSLO "$from/SHA256SUMS"
grep "$name" SHA256SUMS | shasum -a 256 -c -
tar -xzf "$name.tar.gz"
"$name/mutastic" run path/to/your/package
```

## Beside the other editions

The command is `mutastic`, as every edition's is. The `mutastic` that `install.sh` installs runs the
Java, Rust and Swift editions, and doesn't know Blood yet. If you have it, keep this one off your
PATH and run it by its path.

## Build it from source

You need [just](https://just.systems) 1.59.0 or later. `just blood` puts the right `blood` in
`.tools`:

```sh
git clone https://github.com/mutastic/mutastic-blood.git
cd mutastic-blood
just blood
export PATH="$PWD/.tools:$PATH"
just build
dist/mutastic run samples/pricing
```
