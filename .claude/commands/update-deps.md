Update all dependencies and Node.js/npm to their latest versions, fix whatever breaks, and open a PR.

Shell state does not persist between commands: prefix every npm/node command with
`export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use <version> >/dev/null;`.
Run long steps (`setup:clean`, `build`, `test:coverage`) with output redirected to a log file and grep it for errors.

## Steps

1. Branch off `main`: `git checkout -b chore/update-deps-YYYY-MM-DD`
2. `npm run update:deps` (runs `ncu -u --workspaces`, rewrites every `package.json`)
3. `npm run setup:clean` — on the old Node this usually fails with `EBADENGINE` (`.npmrc` has `engine-strict=true`). That is expected; continue.
4. Upgrade Node via nvm:
   - Find the latest stable: `nvm version-remote node` / `nvm version-remote --lts`. Ignore alpha/rc releases.
   - `nvm install <version>` and `nvm alias default <version>`
5. Pick the npm version: **use the npm bundled with that Node release, not the latest npm.**
   CI (`actions/setup-node` with `node-version-file: .nvmrc`) uses the bundled npm, and `engine-strict=true` makes an exact pin on a newer npm break every CI install.
   Look it up with:
   `curl -s https://nodejs.org/dist/index.json | python3 -c "import json,sys;[print(r['version'],r['npm']) for r in json.load(sys.stdin) if r['version']=='v<version>']"`
   If the global npm differs, `npm install -g npm@<bundled>`.
6. Update every pinned Node/npm reference (find them with `grep -rn '<old-node>\|<old-npm>'`, excluding `node_modules` and `package-lock.json`):
   - `.nvmrc`
   - `engines` in root `package.json` and `packages/ts-nestjs/package.json`
   - `packages/template-rest-api/Dockerfile` (`FROM node:<version>-alpine`)
   - `README.md`, `packages/template-rest-api/README.md`, `packages/template-authenticated-dashboard/README.md`
   - Leave `docs/MIGRATION-v1-to-v2.md` alone (historical)
7. `npm run setup:clean` on the new Node. Fix and repeat until it succeeds.
8. `npm run update:deps` again — should report "All dependencies match the latest package versions".
9. Check that no `"version"` field or internal `@jsfsi-core/*` range changed (CI owns those):
   `git diff -- '*package.json' | grep -E '^[-+].*("@jsfsi-core|"version")'` must print nothing.
10. If Biome was bumped, run `npx biome migrate --write` at the root (only `biome.json` exists). The build prints `Run the command biome migrate` when it is needed.
11. `npm run build` — fix and repeat until green.
12. `npm run test:coverage` — fix and repeat until green (100% coverage).
13. `npm run lint` — package `lint` scripts run `biome check --write`, so new formatter output may modify source files. Keep those changes; CI produces the same.
14. Commit, push, and open a PR to `main` listing: Node/npm versions, notable major bumps, and every fix with its root cause.

## Debugging tips

- To tell a Node/runtime change from a dependency change, run the failing test on the previous Node: `nvm exec <old-version> npx vitest run <file> -t "<test name>"`.
- Fix root causes in line with CLAUDE.md rules. Do not loosen types, add `any`, or disable strict library options to get green.
- Library packages build before templates. A template failure after a ts-react change may come from a test mock in the template (e.g. `test/mocks/firebase.ts`) missing a method the library now calls.

## Past issues

- **i18next 27 — TS2589 "Type instantiation is excessively deep"**: caused by a `CustomTypeOptions` augmentation that resolved to `any` (`skipLibCheck` hides broken imports in `.d.ts` files). The dashboard now exports `resources` from `src/ui/i18n/i18n.ts` and declares `defaultNS: 'translation'` + `resources: (typeof resources)['en']`.
- **Node 26.15 undici**: a 3xx response with no `Location` has no readable body, so `HttpSafeClient` returns its `{ message: statusText }` fallback.
- **ts-react `FirebaseClient` calling `setCustomParameters`**: the dashboard `GoogleAuthProviderMock` needed the method.

## Merging

Branch protection requires one approving review, and the author cannot approve their own PR. Only squash merges are allowed. Once CI passes, merge with `gh pr merge <n> --squash --admin --delete-branch`, but only after the user explicitly approves bypassing the review.
