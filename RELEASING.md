# Releasing mutastic for Blood

A release is a version tag, `v<version>`, matching `VERSION` in `mutation/report.blood`. The release
workflow (`.github/workflows/release.yml`) builds `mutastic` from it for each platform this edition is
checked on, drafts the release, and publishes it once a person approves. Agents prepare a release and
never cut one on their own.

## What a release is

- `mutastic-blood-<version>-<os>-<arch>.tar.gz`, for `linux-x86_64` and `macos-arm64`: `mutastic`, the
  README, the changelog, and the licences of everything in the binary. `scripts/package.sh` makes it.
- `SHA256SUMS`, and GitHub's attestation of where each archive was built:
  `gh attestation verify <archive> --repo mutastic/mutastic-blood`.
- Notes: `release-notes/<version>.md`, a few items for the reader, then a link to the changelog. While
  Blood is pre-alpha, they open by saying so.

Each is built with the Blood release named in `scripts/get-blood.sh`, whose hashes are pinned there.

## Settings a release needs

In the repository's *Settings*, once: a `release` environment with a required reviewer, which is the
approval, and private vulnerability reporting, where SECURITY.md sends reports. The publish job refuses
while the environment has no reviewer.

## Each release

1. On a branch: gather `changes/` into a `## X.Y.Z (<date>)` section of `CHANGELOG.md`, in the sections'
   order ([changes/README.md](changes/README.md)), and remove the entries' files. Set `VERSION`, write
   `release-notes/X.Y.Z.md`, and run `sh scripts/golden.sh` and
   `just build && sh scripts/samples.sh --update`.
2. Open it as `chore(release): version X.Y.Z`. The release workflow runs on it, on both platforms,
   without drafting anything. Merge it once it's green.
3. A maintainer tags the merged commit: `git tag vX.Y.Z <commit> && git push origin vX.Y.Z`.
4. The workflow checks, builds, tries and attests each archive, and drafts the release. A maintainer
   reads the draft and approves the *publish* job (*Review deployments*).
5. Download an archive from the published release as the README says, and run it.

## Not yet

- This edition's part of the shared contract ([`contract/blood.json`](contract/blood.json)) merged in
  mutastic, and its pages on docs.mutastic.io, which the cards link.
- The other editions' `mutastic` noticing a Blood project, and fetching this edition to run on it.

## Moving to a newer Blood

Blood changes from release to release, so each move is a pull request of its own: the version and hashes
in `scripts/get-blood.sh`, the parser in `vendor/syntax` copied from the same release with its `priv`
fields made `pub`, and whatever `just check` then says.
