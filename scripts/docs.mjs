// Keeps docs/ true to the command: docs/commands.json and docs/reference/commands.md are written
// from `mutastic --help`, and docs/output/ holds what it prints on samples/pricing, in colour, for
// docs.mutastic.io to show. Without --write it runs each again and fails when any is out of date.
//
//   node scripts/docs.mjs [--write]
import { execFile, execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const mutastic = process.env.MUTASTIC_BLOOD ?? join(root, 'dist/mutastic');
const write = process.argv.includes('--write');
const problems = [];

/** Writes `text` to `path`, or says that the file there isn't it. */
function keep(path, text) {
  const file = join(root, path);
  if (write) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  } else if (!existsSync(file) || readFileSync(file, 'utf8') !== text) problems.push(`${path} is out of date`);
}

const help = (...command) => execFileSync(mutastic, [...command, '--help'], { encoding: 'utf8' });

/** The part of a help text under `heading`, up to the next blank line. */
function section(text, heading) {
  const from = text.indexOf(`\n${heading}\n`);
  if (from < 0) throw new Error(`--help has no "${heading}"`);
  return text.slice(from + heading.length + 2).split('\n\n')[0].split('\n').filter(Boolean);
}

/** A section's entries, each name and its text, whose lines after the first are indented further. */
function entries(lines) {
  const found = [];
  for (const line of lines) {
    const [, name, text] = /^ {2}(\S.*?)(?: {2,}(\S.*))?$/.exec(line) ?? [];
    if (name) found.push({ name, text: text ?? '' });
    else found.at(-1).text = `${found.at(-1).text} ${line.trim()}`.trim();
  }
  return found;
}

/** An option's value in an example, where none of the command's own examples has the option. */
const GIVEN = {
  N: '3',
  DIR: 'shares',
  'PATH:LINE': 'shop.blood:13',
  KIND: 'accepted-risk',
  FILE: 'CLAUDE.md',
  ID: 'm86f9a31d',
  TEST: 'shop.tests.old',
  OPERATORS: 'stronger',
  'KIND[:PATH]': 'json,sarif',
  FORMAT: 'brief',
  WORDS: 'classic',
  WHEN: 'never',
  STYLE: 'counter',
  NAME: 'blood',
  AGENT: 'claude',
};
const unfilled = (synopsis) => {
  throw new Error(`no example value for ${synopsis}: add it to GIVEN`);
};

const paragraph = (text) => text.replaceAll('\n', ' ');
const top = help();
const names = entries(section(top, 'Usage:')).map(({ name }) => /^mutastic (gate \w+|\w+)/.exec(name)[1]);
const options = new Map();
const commands = names.map((name) => {
  const text = help(...name.split(' '));
  const [usage, about, exits] = text.split('\n\n').map(paragraph);
  const [, summary, detail] = /^(.*?)\. (.*)$/.exec(about);
  const examples = section(text, 'Examples:').join('\n').replaceAll(/ \\\n +/g, ' ').split('\n').map((line) => line.trim());
  const own = entries(section(text, 'Options:')).map(({ name: synopsis, text: says }) => {
    const [option] = /^--[a-z-]+/.exec(synopsis);
    const value = /\[=(.*)\]$|=(.*)$/.exec(synopsis)?.slice(1).join('') ?? '';
    const [, words, environment = ''] = /^(.*?)(?:\. Also: (.*))?$/.exec(says);
    if (!options.has(option)) {
      const kind = !value ? 'flag' : synopsis.includes('[=') ? 'optional_value' : 'value';
      options.set(option, { name: option, synopsis, kind, group: '', value, choices: [], help: words, commands: [], environment, examples: {} });
    }
    const known = options.get(option);
    known.commands.push(name);
    const shown = examples.find((example) => example.split(/[ =]/).includes(option));
    const given = () => (value ? `${option}=${GIVEN[value] ?? unfilled(synopsis)}` : option);
    known.examples[name] = { commandLine: shown ?? `mutastic ${name}${/ ID\b/.test(usage) ? ' m86f9a31d' : ''} ${given()}` };
    return option;
  });
  return {
    name,
    page: name.replace(' ', '-'),
    synopsis: usage.replace(/^Usage: /, ''),
    summary,
    detail,
    exits: exits.replace(/^Exits /, ''),
    takesMutantId: /\bID\b/.test(usage),
    examples: examples.map((commandLine) => ({ commandLine })),
    options: own,
  };
});
const told = (heading) => entries(section(top, heading)).map(({ name, text }) => ({ name, meaning: text, detail: '' }));
const model = {
  schema: 'mutastic.commands/v1',
  docs: 'https://docs.mutastic.io/blood/',
  commands,
  options: [...options.values()],
  environment: told('Environment:'),
  exitCodes: told('Exit codes:'),
};
keep('docs/commands.json', `${JSON.stringify(model, null, 2)}\n`);

const cell = (text) => text.replaceAll('|', '\\|');
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`)].join('\n');
keep(
  'docs/reference/commands.md',
  `${[
    '# Commands',
    'Written from `mutastic --help` by `scripts/docs.mjs`.',
    ...commands.flatMap((c) => [
      `## ${c.name}`,
      `${c.summary}. ${c.detail}`,
      `\`\`\`sh\n${c.synopsis}\n\`\`\``,
      `Exits ${c.exits}`,
      table(['Option', 'What it does'], c.options.map((o) => [`\`${options.get(o).synopsis}\``, `${options.get(o).help}.`])),
    ]),
    '## Environment',
    table(['Variable', 'What it does'], model.environment.map((v) => [`\`${v.name}\``, `${v.meaning}.`])),
    '## Exit codes',
    table(['Status', 'Means'], model.exitCodes.map((v) => [`\`${v.name}\``, `${v.meaning}.`])),
  ].join('\n\n')}\n`,
);

// Each output the docs show, by its name in docs/output, as the other editions name theirs, from a
// copy of samples/pricing in a repository of its own. Each tour below has its own copy, so they run
// side by side, and what a tour's later steps say follows from its earlier ones.
const TESTS = 'pricing_tests.blood';
const CODE = 'pricing.blood';
const test = (name, call, gives) => `\ntest "${name}" {\n    assert pricing.Pricing.new().${call} == ${gives}\n}\n`;
/** `loyalty_credit`, with a branch for each `[from, credit]`. */
const credit = (...tiers) =>
  `\npub fn Pricing.loyalty_credit(p: Pricing, total: u64) -> u64 {\n${tiers.map(([from, gives]) => `    if total >= ${from} {\n        return ${gives}\n    }\n`).join('')}    0\n}\n`;
const LOOP = `
/// The loyalty tiers, highest first: from this total up, this credit.
priv const LOYALTY_TIERS: [(u64, u64); 3] = [(250, 20), (100, 10), (30, 5)]

pub fn Pricing.loyalty_credit(p: Pricing, total: u64) -> u64 {
    for tier in LOYALTY_TIERS {
        if total >= tier.0 {
            return tier.1
        }
    }
    0
}
`;
const steps = {
  quickstart: (at) => {
    at.keep('getting-started/run', 'run samples/pricing');
    at.keep('commands/run', 'run samples/pricing', { again: 'getting-started/run' });
    at.keep('commands/explain', 'explain m70d30f81 samples/pricing');
    at.keep('commands/mutants', 'mutants samples/pricing');
    at.add(TESTS, test('ten percent at the edge', 'discount(100)', 10));
    at.keep('getting-started/verify', 'verify m70d30f81 samples/pricing');
    at.keep('commands/verify', 'verify m70d30f81 samples/pricing', { again: 'getting-started/verify' });
    at.keep('getting-started/run-again', 'run samples/pricing');
  },
  agent: (at) => at.keep('running/format-agent', 'run samples/pricing --format=agent'),
  concise: (at) => at.keep('running/format-concise', 'run samples/pricing --format=concise'),
  jsonl: (at) => at.keep('running/format-jsonl', 'run samples/pricing --format=jsonl --workers=1'),
  doctor: (at) => {
    at.run('run samples/pricing --threshold=95');
    at.keep('troubleshooting/doctor', 'doctor samples/pricing');
  },
  errors: (at) => {
    at.keep('errors/unknown-id', 'verify m70d30f18 samples/pricing');
    at.keep('errors/unknown-command', 'verfiy m70d30f81 samples/pricing');
    at.keep('errors/unknown-option', 'run samples/pricing --formt=agent');
    at.keep('errors/option-value', 'run samples/pricing --format=agnt');
    at.keep('errors/no-directory', 'run samples/pricing/nosuch');
    at.keep('errors/no-mutant-there', 'run samples/pricing --at=pricing.blood:1');
    at.write('mutastic.yaml', 'operators:\n  - defaults\n  - strem\n');
    at.keep('errors/config', 'run samples/pricing');
  },
  testFirst: (at) => {
    const code = at.read(CODE);
    at.keep('test-first-agent/open', 'gate open --hook=claude', { AGENT: '1', input: '{"session_id":"tour"}' });
    at.add(TESTS, test('loyal customers get five off', 'loyalty_credit(50)', 5));
    at.write(CODE, code + credit());
    at.keep('test-first/red', 'run samples/pricing');
    at.write(CODE, code + credit([30, 5]));
    at.keep('test-first/run', 'run samples/pricing --since=HEAD');
    at.keep('test-first-agent/run', 'run samples/pricing --since=HEAD --format=agent');
    const missed = at.missed();
    at.add(TESTS, test('five off at the edge', 'loyalty_credit(30)', 5) + test('nothing off just below the edge', 'loyalty_credit(29)', 0));
    at.keep('test-first/verify', `verify ${missed} samples/pricing`);
    at.keep('test-first/again', 'run samples/pricing --since=HEAD');
    at.keep('test-first-agent/check', 'gate check samples/pricing', { AGENT: '1' });
    at.run('gate close samples/pricing');
    at.commit();

    at.add(TESTS, test('loyal customers get ten off from 100', 'loyalty_credit(150)', 10));
    at.keep('test-first-refactor/red-100', 'run samples/pricing');
    at.write(CODE, code + credit([100, 10], [30, 5]));
    at.keep('test-first-refactor/run-100', 'run samples/pricing --since=HEAD');
    const at100 = at.missed();
    at.add(TESTS, test('ten off at the 100 edge', 'loyalty_credit(100)', 10));
    at.keep('test-first-refactor/verify-100', `verify ${at100} samples/pricing`);
    at.commit();

    at.add(TESTS, test('loyal customers get twenty off from 250', 'loyalty_credit(300)', 20));
    at.keep('test-first-refactor/red-250', 'run samples/pricing');
    at.write(CODE, code + credit([250, 20], [100, 10], [30, 5]));
    at.keep('test-first-refactor/run-250', 'run samples/pricing --since=HEAD');
    const at250 = at.missed();
    at.add(TESTS, test('twenty off at the 250 edge', 'loyalty_credit(250)', 20));
    at.keep('test-first-refactor/verify-250', `verify ${at250} samples/pricing`);
    at.keep('test-first-refactor/before', 'run samples/pricing --since=HEAD');
    at.write(CODE, code + LOOP);
    at.keep('test-first-refactor/after', 'run samples/pricing --since=HEAD');
  },
};

/** What changes from run to run: times, commits, and the marks around the code's own text. */
const steady = (text) =>
  text
    .replaceAll(/\x1b\[[0-9;]*m/g, '')
    .replaceAll(/\b\d+m\d+s\b|\b\d+(\.\d+)?m?s\b/g, 'N')
    .replaceAll(/"(\w*Ms|startedAt|timestamp|time)":("[^"]*"|\d+)/g, '"$1":N')
    .replaceAll(/\b[0-9a-f]{40}\b|(?<=from )[0-9a-f]{7}\b|(?<=mutastic-data )[0-9a-f]{8}\b/g, 'X')
    .replaceAll(/\b\d+ workers?\b|"workers":\d+/g, 'N workers')
    .replaceAll(/(Start at +).*/g, '$1N')
    .replaceAll(/(the run on ).*/g, '$1N')
    // The quickest test runs first, so how many it takes follows the machine.
    .replaceAll(/(Test runs +)\d+/g, '$1N')
    .replaceAll(/"testsRun":\d+/g, '"testsRun":N')
    .replaceAll(/setup N, |build N, |checking N, |reports N/g, '');

/** A copy of the sample, for one tour. */
function copy(work, said) {
  const home = join(work, 'project');
  const at = join(home, 'samples/pricing');
  cpSync(join(root, 'samples/pricing'), at, { recursive: true, filter: (from) => !from.endsWith('/.blood') });
  writeFileSync(join(home, '.gitignore'), '.blood/\n');
  const git = (...args) => execFileSync('git', ['-c', 'user.name=mutastic', '-c', 'user.email=mutastic@localhost', '-C', home, ...args], { stdio: 'pipe' });
  const commit = () => (git('add', '-A'), git('commit', '-qm', 'a cycle'));
  git('init', '-q');
  commit();
  const env = { ...process.env, MUTASTIC_PROGRESS: 'none', MUTASTIC_GITHUB: 'off', FORCE_COLOR: '1' };
  for (const name of ['NO_COLOR', 'MUTASTIC_FORMAT', 'MUTASTIC_VOCABULARY', 'CLAUDECODE', 'AI_AGENT']) delete env[name];
  let last = '';
  const run = (line, agent = '0', input) => {
    const asked = agent === '1' ? { MUTASTIC_AGENT: '1' } : { MUTASTIC_AGENT: '0', MUTASTIC_FORMAT: 'full' };
    const { stdout, stderr } = spawnSync(mutastic, line.split(' '), // Claude Code runs a hook in the package itself.
    { cwd: input ? at : home, env: { ...env, ...asked }, encoding: 'utf8', input });
    return (stdout.trim() ? stdout : stderr).replaceAll(realpathSync(home), '/home/you/project').replaceAll(home, '/home/you/project');
  };
  return {
    run,
    commit,
    keep: (name, line, { AGENT, again, input } = {}) => said.set(name, (last = again ? said.get(again) : run(line, AGENT, input))),
    missed: () => /done when:? +mutastic verify (.+?) samples/.exec(last.replaceAll(/\x1b\[[0-9;]*m/g, ''))[1],
    read: (file) => readFileSync(join(at, file), 'utf8'),
    write: (file, text) => writeFileSync(join(at, file), text),
    add: (file, text) => appendFileSync(join(at, file), text),
  };
}

const tour = process.argv.find((arg) => arg.startsWith('--tour='))?.slice('--tour='.length);
if (tour) {
  // One tour, in a process of its own: what it said, for the one that started it.
  const work = mkdtempSync(join(tmpdir(), 'mutastic-docs-'));
  const said = new Map();
  try {
    steps[tour](copy(work, said));
  } finally {
    rmSync(work, { recursive: true });
  }
  process.stdout.write(JSON.stringify([...said]));
  process.exit(0);
}
const tours = Object.keys(steps).map(
  (name) =>
    new Promise((done, failed) =>
      execFile(process.execPath, [process.argv[1], `--tour=${name}`], { maxBuffer: 1 << 26 }, (error, out) => (error ? failed(error) : done(JSON.parse(out)))),
    ),
);
for (const [name, text] of (await Promise.all(tours)).flat()) {
  const path = `docs/output/${name}.ansi`;
  const file = join(root, path);
  // An output that says the same but for its times is left as it is.
  if (existsSync(file) && steady(readFileSync(file, 'utf8')) === steady(text)) continue;
  keep(path, text);
}
// A block of output in a page is its capture's, whole; the README's is lines of it.
for (const page of readdirSync(join(root, 'docs'), { recursive: true }).filter((name) => name.endsWith('.md'))) {
  const text = readFileSync(join(root, 'docs', page), 'utf8');
  const filled = text.replaceAll(/(<!-- output: (\S+) -->\n```text\n)[^]*?\n```/g, (_, open, name) => {
    const plain = readFileSync(join(root, `docs/output/${name}.ansi`), 'utf8').replaceAll(/\x1b\[[0-9;]*m/g, '');
    return `${open}${plain.replace(/^\n+|\n+$/g, '')}\n\`\`\``;
  });
  if (filled !== text) keep(join('docs', page), filled);
}
for (const problem of problems) console.error(`docs: ${problem}`);
if (problems.length > 0) {
  console.error('docs: write them again with just docs --write');
  process.exitCode = 1;
} else console.log(write ? 'docs: written' : 'docs: what the command says');
