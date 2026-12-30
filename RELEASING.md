# Releasing mutastic for Blood

Nothing is released yet, and nothing here publishes anything: there's no release workflow. A maintainer
decides on the first release, and on making this repository public. Until then this page says what a
release will be and what it still needs.

## What a release will be

A version tag, `v<version>`, matching `VERSION` in `mutastic/report.blood`, with a built `mutastic` for
each platform Blood itself has a release for: Linux on x86-64 and macOS on Apple silicon at 0.0.26. Each
is built with the Blood release named in `scripts/get-blood.sh`, whose hash is pinned there.

## What's still needed

- A release workflow that builds each platform's `mutastic`, drafts the release with its notes and
  checksums, and publishes it once a maintainer approves.
- This edition's part of the shared contract ([`contract/blood.json`](contract/blood.json)) merged in
  mutastic, and its pages on docs.mutastic.io, which the cards link.
- Private vulnerability reporting turned on in the repository's settings, as SECURITY.md sends reports
  there.
- The other editions' `mutastic` noticing a Blood project, and fetching this edition to run on it.

## Each release

1. `just check` passes on `main`, on Linux and on macOS (the macOS workflow, run by hand).
2. Gather `changes/` into a `## X.Y.Z (<date>)` section of `CHANGELOG.md`, in the sections' order
   ([changes/README.md](changes/README.md)), and remove the entries' files.
3. Set `VERSION`, and run `sh scripts/golden.sh` and `just build && sh scripts/samples.sh --update`.
4. Merge that as `chore(release): version X.Y.Z`. A maintainer tags the merged commit.

## Moving to a newer Blood

Blood changes from release to release, so each move is a pull request of its own: the version and hashes
in `scripts/get-blood.sh`, the parser in `vendor/syntax` copied from the same release with its `priv`
fields made `pub`, and whatever `just check` then says.
