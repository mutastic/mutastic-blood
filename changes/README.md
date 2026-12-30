# Changes for the next release

Each change someone using mutastic would notice is a file of its own here, so that two pull requests
never edit the same lines of [CHANGELOG.md](../CHANGELOG.md). A release gathers them into it.

## Adding an entry

Add `changes/<section>/<slug>.md`, the slug a few words in lower case with hyphens. The file is the
entry as CHANGELOG.md will show it: a bullet with its lead sentence in bold, then the paragraph,
wrapped at 100 columns, each line after the first indented two spaces. Link to a page here as
CHANGELOG.md would, from the top of the repository.

```markdown
- **A run says what a property failed on.** The seed and what was drawn after it follow the test that
  caught the mutant: `with seed = 0, draws = 21`.
```

The sections, in the order a release lists them, are the other editions':

| Directory           | Heading           | For                                                            |
| ------------------- | ----------------- | -------------------------------------------------------------- |
| `breaking-changes`  | Breaking changes  | something that worked and now doesn't, for a major release     |
| `card-changes`      | Card changes      | what a card says                                               |
| `scoring-changes`   | Scoring changes   | what moves a score; a minor release only                       |
| `score-corrections` | Score corrections | mutants dropped that could never run, so a score can only rise |
| `security`          | Security          | a fix that keeps a project or a machine safe                   |
| `additions`         | Additions         | something new                                                  |
| `changes`           | Changes           | something that works differently                               |
| `fixes`             | Fixes             | something that was wrong                                       |
| `internal`          | Internal          | what only someone working on mutastic sees                     |

Until the first release, one entry says what the edition is, `additions/first-release.md`: add to it
rather than writing a fix for something no one has.
