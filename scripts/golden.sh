#!/bin/sh
# Writes the texts mutastic/golden_tests.blood expects again, from what the code says now. Review
# the change as code: each is what someone reads.
set -eu
cd "$(dirname "$0")/.."
exec python3 -I - <<'PY'
import re, subprocess, pathlib
path = pathlib.Path("mutastic/golden_tests.blood")
text = path.read_text()
head = text[: text.index("// Written by scripts/golden.sh")].rstrip() + "\n"
names = re.findall(r"priv fn (\w+)_said\(\) -> str", head)
asks = "\n".join(f'    let _ = dbg("@@{n}@@${{{n}_said()}}@@end@@")' for n in names)
path.write_text(f'{head}\n// Written by scripts/golden.sh.\ntest "said" {{\n{asks}\n    assert false\n}}\n')
try:
    said = subprocess.run(["blood", "test", "mutastic.golden.said"], capture_output=True, text=True)
    found = dict(re.findall(r"@@(\w+)@@(.*?)@@end@@", said.stdout + said.stderr, re.S))
    if set(found) != set(names):
        raise SystemExit(said.stdout + said.stderr)
except BaseException:
    path.write_text(text)
    raise
out = head + "\n// Written by scripts/golden.sh.\n"
for n in names:
    literal = found[n].replace("\\", "\\\\").replace('"', '\\"').replace("$", "$$")
    out += f'\nconst {n.upper()}: str = "{literal}"\ntest "{n.replace("_", " ")}" {{ assert {n}_said() == {n.upper()} }}\n'
path.write_text(out)
PY
