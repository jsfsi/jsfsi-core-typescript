import { readdirSync, readFileSync } from 'fs';
import { builtinModules } from 'module';
import path from 'path';

import { describe, expect, it } from 'vitest';

const PACKAGE_ROOT = path.resolve(__dirname, '..');
const SOURCE_ROOT = path.join(PACKAGE_ROOT, 'src');

type PackageJson = {
  readonly dependencies?: Record<string, string>;
  readonly peerDependencies?: Record<string, string>;
};

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(entryPath);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') ? [entryPath] : [];
  });
}

/** The packages a source file loads at run time: value imports and side-effect imports, not `import type`. */
function runtimeImports(source: string): string[] {
  const valueImports = [...source.matchAll(/^import\s+(?!type\s)[^'"]*?from\s+'([^']+)'/gm)];
  const sideEffectImports = [...source.matchAll(/^import\s+'([^']+)'/gm)];
  return [...valueImports, ...sideEffectImports].map(([, specifier]) => specifier);
}

function packageName(specifier: string): string {
  const [first, second] = specifier.split('/');
  return first.startsWith('@') ? `${first}/${second}` : first;
}

function isExternal(specifier: string): boolean {
  return (
    !specifier.startsWith('.') && !specifier.startsWith('node:') && !builtinModules.includes(packageName(specifier))
  );
}

describe('package dependencies', () => {
  it('declares every package the published code loads as a dependency or peer dependency', () => {
    // Arrange
    const packageJson: PackageJson = JSON.parse(readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));
    const declared = new Set([
      ...Object.keys(packageJson.dependencies ?? {}),
      ...Object.keys(packageJson.peerDependencies ?? {}),
    ]);

    // Act
    const loaded = new Set(
      sourceFiles(SOURCE_ROOT)
        .flatMap((file) => runtimeImports(readFileSync(file, 'utf8')))
        .filter(isExternal)
        .map(packageName),
    );
    const undeclared = [...loaded].filter((name) => !declared.has(name));

    // Assert
    expect(loaded.size).toBeGreaterThan(0);
    expect(undeclared).toEqual([]);
  });
});
