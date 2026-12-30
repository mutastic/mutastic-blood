// Keeps docs/ true to the command: docs/commands.json and docs/reference/commands.md are written
// from `mutastic --help`, and docs/output/ holds what it prints on samples/pricing, in colour, for
// docs.mutastic.io to show. Without --write it fails when any of them is out of date; the outputs
// are held to samples/expected, which scripts/samples.sh holds to the command itself.
//
//   node scripts/docs.mjs [--write]
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

// Each output the docs show, by its name in samples/expected, and its command. The last three are
// said once the test the card suggests is there, or a test that fails.
const ADD = '\ntest "ten percent at the edge" {\n    assert pricing.Pricing.new().discount(100) == 10\n}\n';
const RUNS = [
  ['mutants', ['mutants']],
  ['run-full', ['run', '--format=full']],
  ['run-brief', ['run', '--format=brief']],
  ['run-agent', ['run', '--format=agent']],
  ['explain', ['explain', 'm70d30f81']],
  ['unknown-id', ['verify', 'm00000000']],
  ['at-none', ['run', '--at=pricing.blood:1']],
  ['unknown-command', ['rnu']],
  ['verify-caught', ['verify', 'm70d30f81'], ADD],
];
/** The site shows these under their commands' reference. */
const REFERENCE = { 'run-full': 'run', explain: 'explain', 'verify-caught': 'verify', mutants: 'mutants' };
if (write) {
  const work = mkdtempSync(join(tmpdir(), 'mutastic-docs-'));
  try {
    const at = join(work, 'pricing');
    cpSync(join(root, 'samples/pricing'), at, { recursive: true, filter: (from) => !from.endsWith('/.blood') });
    const env = { ...process.env, MUTASTIC_AGENT: '0', MUTASTIC_PROGRESS: 'none', MUTASTIC_GITHUB: 'off' };
    for (const name of ['NO_COLOR', 'MUTASTIC_FORMAT', 'MUTASTIC_VOCABULARY']) delete env[name];
    for (const [name, args, adds] of RUNS) {
      if (adds) appendFileSync(join(at, 'pricing_tests.blood'), adds);
      const colour = args[0] === 'run' || args[0] === 'explain' ? ['--color=always'] : [];
      const { stdout, stderr } = spawnSync(mutastic, [...args, ...colour], { cwd: at, env, encoding: 'utf8' });
      const said = (stdout.trim() ? stdout : stderr).replaceAll(work, '/home/you');
      keep(`docs/output/${name}.ansi`, said);
      if (REFERENCE[name]) keep(`docs/output/commands/${REFERENCE[name]}.ansi`, said);
    }
  } finally {
    rmSync(work, { recursive: true });
  }
} else {
  // What changes from run to run, in both: times and the marks around the code's own text.
  const steady = (text) =>
    text
      .replaceAll(/\x1b\[[0-9;]*m|\x1b\]8;;[^\x1b\x07]*(?:\x07|\x1b\\)/g, '')
      // A label in colour has no brackets.
      .replaceAll(/\[(✗ MISSED|PASS)\]| (✗ MISSED|PASS) (?= )/g, (_, plain, coloured) => plain ?? coloured)
      .split('\n')
      .filter((line) => !/^\s*(Duration|Tests|Start at) |^vs last run|^mutastic [\d.]+ ·|^\$ |^exit \d/.test(line) && line.trim())
      .map((line) => line.replace(/(mutastic-data )[0-9a-fX]+/g, '$1X').replace(/ {2}▲.*$| {2}= vs.*$/, '').trimEnd());
  for (const [name] of RUNS) {
    const file = join(root, `docs/output/${name}.ansi`);
    const said = existsSync(file) ? readFileSync(file, 'utf8') : '';
    const wanted = steady(readFileSync(join(root, `samples/expected/${name}.txt`), 'utf8')).join('\n');
    const has = steady(said).join('\n');
    if (!has || !wanted.includes(has)) problems.push(`docs/output/${name}.ansi isn't what samples/expected/${name}.txt has`);
    const copy = REFERENCE[name] && join(root, `docs/output/commands/${REFERENCE[name]}.ansi`);
    if (copy && (!existsSync(copy) || readFileSync(copy, 'utf8') !== said)) problems.push(`docs/output/commands/${REFERENCE[name]}.ansi isn't docs/output/${name}.ansi`);
  }
}
for (const problem of problems) console.error(`docs: ${problem}`);
if (problems.length > 0) {
  console.error('docs: write them again with just docs --write');
  process.exitCode = 1;
} else console.log(write ? 'docs: written' : 'docs: what the command says');
