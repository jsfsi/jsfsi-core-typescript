// Fails the build when an entry bundle, or any chunk it loads, imports a package it must not.
// ts-react's root entry must never load firebase: apps that don't use `@jsfsi-core/ts-react/firebase`
// would have to install and bundle it.
//
// Usage (from a package directory):
//   node ../../scripts/check-dist-no-import.mjs <package> [--entry=<name>...] [--dist=<directory>]
// Follows the relative imports of dist/<entry>.mjs and dist/<entry>.cjs (default entry: index)
// and fails on any import or require of <package> or <package>/<subpath>.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const entryFlag = '--entry=';
const distFlag = '--dist=';
const cliArguments = process.argv.slice(2);
const [forbiddenPackage] = cliArguments.filter((argument) => !argument.startsWith('--'));
const entryNames = cliArguments
  .filter((argument) => argument.startsWith(entryFlag))
  .map((argument) => argument.slice(entryFlag.length));
const distArgument = cliArguments.find((argument) => argument.startsWith(distFlag));
const distDirectory = path.resolve(process.cwd(), distArgument ? distArgument.slice(distFlag.length) : 'dist');

if (!forbiddenPackage) {
  process.stderr.write('Usage: check-dist-no-import.mjs <package> [--entry=<name>...] [--dist=<directory>]\n');
  process.exit(2);
}

const specifierPattern = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["']([^"']+)["']/g;
const escapedPackage = forbiddenPackage.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const forbiddenSpecifier = new RegExp(`^${escapedPackage}(/.*)?$`);

const importsOf = (file) => [...readFileSync(file, 'utf8').matchAll(specifierPattern)].map((match) => match[1]);

const problems = [];
const visited = new Set();
const pending = (entryNames.length > 0 ? entryNames : ['index']).flatMap((entryName) => [
  path.join(distDirectory, `${entryName}.mjs`),
  path.join(distDirectory, `${entryName}.cjs`),
]);

while (pending.length > 0) {
  const file = pending.pop();
  if (visited.has(file)) {
    continue;
  }
  visited.add(file);
  if (!existsSync(file)) {
    problems.push(`${path.relative(distDirectory, file)}: file not found`);
    continue;
  }
  for (const specifier of importsOf(file)) {
    if (forbiddenSpecifier.test(specifier)) {
      problems.push(`${path.relative(distDirectory, file)} imports "${specifier}"`);
    } else if (specifier.startsWith('.')) {
      pending.push(path.resolve(path.dirname(file), specifier));
    }
  }
}

if (problems.length > 0) {
  process.stderr.write(
    [
      `Bundle in ${distDirectory} loads "${forbiddenPackage}" from an entry that must not:`,
      ...problems.map((p) => `  - ${p}`),
      '',
    ].join('\n'),
  );
  process.exit(1);
}

process.stdout.write(
  `No "${forbiddenPackage}" import in ${[...visited]
    .map((file) => path.relative(distDirectory, file))
    .sort()
    .join(', ')}\n`,
);
