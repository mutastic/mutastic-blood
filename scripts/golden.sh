#!/bin/sh
# Writes the texts golden_tests, stories_tests and tables_tests in mutastic/ expect again, from what
# the code says now. Review the change as code: each is what someone reads.
set -eu
cd "$(dirname "$0")/.."
exec python3 -I - <<'PY'
import re, subprocess, pathlib
for name in ["golden", "stories", "tables"]:
    path = pathlib.Path(f"mutastic/{name}_tests.blood")
    text = path.read_text()
    mark = "\n// Written by scripts/golden.sh.\n"
    written = lambda s: s.replace("\\", "\\\\").replace('"', '\\"').replace("$", "$$")
    head = text.split("\n// Written by scripts/golden.sh.\n")[0].rstrip() + "\n"
    # The sample with a place for each operator, which a test can't read from its file.
    mark += "" if name != "golden" else f'\nconst OPERATORS: str = "{written(pathlib.Path("samples/operators/operators.blood").read_text())}"\n'
    # One that `needs` files gets a project's worth of its own, in memory.
    names = re.findall(r"priv fn (\w+)_said\(\) -> str( needs)?", head)
    def test(needs, body): return f"provide {{ std.sys.MemFs, std.sys.Stdio.Capture, std.sys.Clock.Test }} {{ {body} }}" if needs else body
    def said(n, needs): return f"{n}_said()" + ("?" if needs else "")
    asks = "\n".join('test "said %s" { %s }' % (n, test(needs, f'let _ = dbg("@@{n}@@${{{said(n, needs)}}}@@end@@")')) for n, needs in names)
    path.write_text(f'{head}{mark}{asks}\n')
    try:
        went = subprocess.run(["blood", "test", f"mutastic.{name}", "-k", "said ", "--show-output"], capture_output=True, text=True)
        found = dict(re.findall(r"@@(\w+)@@(.*?)@@end@@", went.stdout + went.stderr, re.S))
        if set(found) != {n for n, _ in names}:
            raise SystemExit(went.stdout + went.stderr)
    except BaseException:
        path.write_text(text)
        raise
    out = head + mark
    for n, needs in names:
        body = test(needs, f"assert {said(n, needs)} == {n.upper()}")
        out += f'\nconst {n.upper()}: str = "{written(found[n])}"\ntest "{n.replace("_", " ")}" {{ {body} }}\n'
    path.write_text(out)
PY
