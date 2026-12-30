// Puts this edition in a checkout of mutastic, for the pull request that names it there: its binding
// and differences in the shared contract, and `blood` in the schemas' lists of editions. mutastic's
// own checks then say what's left. Nothing here is sent anywhere.
//
//   node contract/propose.mjs <mutastic checkout>
//   node <mutastic checkout>/docs/scripts/contract.mjs check
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [checkout] = process.argv.slice(2);
if (!checkout) throw new Error('name the mutastic checkout: node contract/propose.mjs <directory>');
const { binding, differences, new: added } = JSON.parse(readFileSync(new URL('blood.json', import.meta.url), 'utf8'));

const at = join(checkout, 'docs/public/contract/v1.json');
const contract = JSON.parse(readFileSync(at, 'utf8'));
contract.editions.blood = binding;
for (const [id, deviation] of Object.entries(differences)) {
  const difference = contract.differences.find((d) => d.id === id);
  if (!difference) throw new Error(`the contract has no difference ${id}`);
  difference.editions.blood = deviation;
}
// Those only this edition has.
contract.differences.push(...added);
writeFileSync(at, `${JSON.stringify(contract, null, 2)}\n`);

const LIST = '["java", "rust", "swift"]';
for (const name of ['events', 'report']) {
  const file = join(checkout, `docs/public/schemas/${name}/v1.json`);
  const text = readFileSync(file, 'utf8');
  if (text.includes('"blood"')) continue;
  if (!text.includes(LIST)) throw new Error(`${file} no longer lists the editions as ${LIST}`);
  writeFileSync(file, text.replace(LIST, '["java", "rust", "swift", "blood"]'));
}
