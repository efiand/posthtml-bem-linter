## POSTHTML-BEM-LINTER — Repository-Local Rules

This file is the local half of `AGENTS.md`: `pnpm agents` (`conventions setup-agents`) concatenates it under
the shared `agents/RULES.md` of `@mote-js/conventions`. It records only what is true inside this repository
and nowhere else.

### What ships from here

One npm package, one manifest, no workspaces and no sibling packages: `posthtml-bem-linter` lints BEM markup
in HTML and ships two entry points over one core — the plain function `lintBem` and the PostHTML plugin
`getPosthtmlBemLinter`. A fork of `gulp-html-bemlinter` with a warning count and an AST in the result.

- `src/index.ts` — the public surface: `lintBem`, `getPosthtmlBemLinter`, the public types, and the
  `/// <reference path>` lines that carry the vendor shadows to consumers.
- `src/lint-bem.ts` — both entry points, the report summary line, the `process.exitCode = 1` side effect and
  the source-name resolution.
- `src/bem/constants.ts` — separator literals and patterns plus `BEM_ERROR_DEFS`, the six rule names README
  and tests match on; `src/bem/checks.ts` holds the rules themselves.
- `src/ast.ts` — HTML tree → AST and the walk that marks nodes and propagates prefixes; `src/ascii-tree.ts` —
  the report renderer (`├─`, `└─`); `src/context.ts` — the per-run `LintContext` and `registerWarning`;
  `src/types.ts` — every type as a `type` alias; `src/constants.ts` — `COLORIZE`.
- `src/vendor/*.d.ts` — the ambient shadows below; `src/tests/` — Vitest suites, each named after the
  module beside it; `bin/build.js` — the bundle
  parameters of this package, while the build and Pages mechanics come from `@mote-js/conventions`.

### Boundary invariant

The package knows nothing about the consumer's PostHTML config and carries no framework logic: it reads
markup, reports BEM violations, returns the tree it was given. `node-html-parser` and `posthtml-render` are
the only runtime dependencies and both stay external in the bundle, so consumers deduplicate them against
their own install.

`lintBem` is pure in its return value (AST plus `warningCount`) and impure in exactly two documented ways:
the report goes through `log`, and `process.exitCode` becomes `1` when issues were found. No other
module-level state: a shared counter once let nested and concurrent lints overwrite each other, which is why
`LintContext` is created per call and threaded through `checks`, `ast` and the report.

### Vendor type shadows

`src/vendor/*.d.ts` are load-bearing, not cleanup. Upstream `node-html-parser` types `classList` as
`DOMTokenList` (`value: string`) while the path used here returns `string[]`, and posthtml nodes need
`options.from` to name the source file. The shadows narrow both. `tsc` does not copy a `.d.ts` into
`outDir`, so the shared builder (`./rolldown` of `@mote-js/conventions`, called by `bin/build.js`) copies them
into `dist/vendor/` and `src/index.ts` references them — drop either half and consumers lose the types.

### Imports carry extensions

Relative imports in TS end in `.js`, including the ones naming a `.ts` source: `tsconfig.json` targets
`NodeNext`, not the `bundler` resolution the shared contract assumes, and Node refuses an extensionless
specifier in an ESM package. Tests import `../src/index.js` — the sources, never `dist/` — so `pnpm test`
needs no prior build.

### Thin configs

- `eslint.config.js` is a bare `createRecommendedEslintStack()` call: the stack reads `.gitignore` for its
  ignores, turns the two ordering rules on itself and drops the type-aware rules where no `tsc` project
  exists, so `bin/`, `nano-staged.js` and the root configs are linted like any other file with no local entry
  for any of them.
- `no-console` keeps `console.error` — that is the documented channel through which `lintBem` writes its
  report, so the rule needs no per-file exemption here.
- `nano-staged.js` spreads `NANO_STAGED_PRESET`; `biome.json` extends `@mote-js/conventions/biome`; the root
  `tsconfig.json` extends `@mote-js/conventions/tsconfig.base.json` and adds `types`; `vitest.config.js` calls
  `createRecommendedVitestConfig({ from: import.meta.url })`. The Markdown baseline from `@mote-js/conventions`
  carries the rules and turns on `markdownlint-cli2`'s own `gitignore` reading, so the repository ships no
  `.markdownlint-cli2.jsonc`: `site/`, the generated Pages source, is excluded by `.gitignore` like every
  other build output.
- `.vscode/settings.json` and `.vscode/extensions.json` are converged by `conventions setup-vscode` (part of
  `prepare`) from the layers `@mote-js/conventions` ships. Editing them by hand is reserved for what that layer
  does not name — a formatter for a framework this package does not have, a vendored schema; the Biome, ESLint
  and Markdownlint keys arrive on the next install.
- `.nvmrc` is written by `conventions setup-nvmrc` from the pin `@mote-js/conventions` ships, and the command
  reports a manifest whose `engines.node` names another major. The file stays committed — CI reads it before the
  install that runs the hook — while `engines.node` remains this package's own support declaration. Both
  workflows then assert that committed copy after the install (`conventions setup-nvmrc`, then
  `git diff --exit-code -- .nvmrc`), so a pin raised upstream turns a stale commit red instead of quietly
  building on a Node this release no longer supports.
- The builder is shared as well: `bin/build.js` names the entries, the externals and the ambient copies, and
  `conventions build-pages` renders `site/` from the `site` block of the manifest. The mechanics live in
  `@mote-js/conventions`, the parameters here — a local copy of the pipeline is what lets a repository drift
  from the family.
- Stylelint is deliberately absent: `conventions lint` runs it only when a `stylelint.config.js` exists, and
  this repository has none.

### Gates

`pnpm lint` is `conventions lint` — ESLint, Markdownlint, Biome last, then typecheck; `pnpm renew` is
`conventions renew --actions`. CI runs `pnpm build` → `pnpm lint` → `pnpm test`, and Pages deploys only on a
push to `main`. Husky with `nano-staged.js` covers staged files on commit. `conventions renew` raises the pnpm
major in CI to the locally installed one and never lowers it, so CI runs the pnpm that wrote the lockfile.

### Dependency state

Both dependencies are exact, operator-free registry pins (`.npmrc` sets `save-exact=true`), so
`pnpm install` and CI need nothing beyond the checkout. `pnpm-workspace.yaml` sets `minimumReleaseAge: 0` — a
fresh release has to install the same day, and the exact pins plus the publish gate (which refuses a local
protocol) carry the supply-chain control. `typescript` stays pinned at `6.x`: `typescript-eslint` `8.x`
rejects 7, and `conventions renew` leaves it out of the bump.

### Output contract

Rule names, the report glyphs (`❌`, `├─`, `└─`) and the summary wording are the output contract: tests and
README match on them, so changing one is a breaking change — a major version and a README table update, not
a quiet edit.

### Workflow

- The user runs every state-changing Git command and every gate (`pnpm install`, `pnpm build`, `pnpm lint`,
  `pnpm test`). Do not stage, commit, push or reset.
- `AGENTS.md` is gitignored and rebuilt by `pnpm agents`; edit `agents/RULES.md` — or the shared source in the
  mote-js monorepo — never the artifact.
- One-off scripts and drafts go to `tmp/` only; it is gitignored. `dist/` and `site/` are generated too —
  never edit either by hand.

### Anti-patterns

- Module-level mutable state in `src/**`: the lint counter, the color decision and the environment mutation
  all used to live there.
- Writing to `process.env` (for example `FORCE_COLOR`) from library code — colorization is explicit through
  `styleText(…, COLORIZE)`.
- `eslint-disable`, a new `'off'` entry or an `ignores` entry whose only purpose is to silence a diagnostic,
  and tsconfig loosening for the same reason: fix the code, or scope the exception in `eslint.config.js` with
  a comment stating why.
- Editing the six `BEM_ERROR_DEFS` texts or the tree glyphs without a major version and a README update.
- Publishing while a dependency still points at a local path, or publishing without bumping `version` —
  `publish-npm.yml` skips when npm is not behind.

### Language

`README.md` and `CHANGELOG.md` are Russian, code comments and JSDoc prose are Russian, agent instruction
files (this one included) are English.
