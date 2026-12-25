# Contributing

## Prerequisites

- Node `>=24 <25` — the major in [`.nvmrc`](.nvmrc), which `conventions setup-nvmrc` writes from
  `@mote-js/conventions` (`prepare`), so the pin moves with the toolchain rather than by hand.
- pnpm 12 — the major CI pins in `.github/workflows`; `pnpm renew` keeps the pin in
  step with the local major
- `pnpm install` pulls the `@mote-js/conventions` toolchain — the CLI behind `pnpm lint`
  and its peer set, so `node_modules` is much heavier than the shipped package alone
- `pnpm-workspace.yaml` disables pnpm's release-age window (`minimumReleaseAge: 0`): a package
  published minutes ago has to install today, and the exact pins plus the CI publish gate carry
  the supply-chain control here

## Clone and build

```bash
pnpm install
pnpm build
```

Both runtime dependencies come from the registry, so a clean checkout needs nothing else.
The published entry is **`dist/`** only (`exports` in `package.json`), the sources in `src/`
are not shipped: run `pnpm build` before publishing, which `prepublishOnly` does for you.
`pnpm test` and `pnpm typecheck` work against `src/` directly and need no build — CI runs
`build` first only so a bundling failure surfaces before the lint pass.

## Scripts

| Script           | Purpose                                                               |
| ---------------- | --------------------------------------------------------------------- |
| `pnpm agents`    | `conventions setup-agents`: merges `agents/RULES.md` into `AGENTS.md` |
| `pnpm build`     | `tsc` declarations, then a rolldown ESM bundle into `dist/`           |
| `pnpm lint`      | `conventions lint`: ESLint, Markdown, Biome, typecheck                |
| `pnpm lint:fix`  | `conventions lint --fix`                                              |
| `pnpm pages`     | `conventions build-pages`: GitHub Pages source into `site/`           |
| `pnpm renew`     | dependencies to latest, tool pins in configs, GitHub Actions versions |
| `pnpm test`      | Vitest over `src/tests/**/*.test.ts`                                  |
| `pnpm typecheck` | `tsc --noEmit -p tsconfig.json`                                       |

`pnpm renew` runs `conventions renew --actions` from `@mote-js/conventions`: dependencies to
their newest release — `.npmrc` keeps the pins exact — then the `$schema` pin in `biome.json`,
the pnpm major and the `uses:` versions in `.github/workflows`, then an install and a warning
pass over the peer ranges. `typescript` stays out of the bump: `typescript-eslint` `8.x` does
not accept TypeScript 7, so the pin is held at `6.x` deliberately.

## Build layout

`bin/build.js` names the entries; the pipeline itself comes from the `./rolldown` export of
`@mote-js/conventions`, which the repository resolves through its own dev dependencies
(`rolldown` and `typescript` are optional peers of the package — a host that builds carries both):

1. `cleanOutDir` — `dist/` is regenerated, never patched;
2. `tsc -p tsconfig.build.json` — declarations into `dist/` (`rootDir: src`);
3. rolldown — one ESM bundle `dist/index.js`, `node-html-parser` and `posthtml-render`
   kept external, sourcemaps only when declarations were generated;
4. `copyTypes` — `src/vendor/*.d.ts` into `dist/vendor/`, because `tsc` emits
   declarations but does not copy hand-written ambient ones; `src/index.ts` points at them
   with `/// <reference path>` so consumers resolve `classList` and `options.from` the same
   way this package does.

`pnpm pages` (`conventions build-pages`) is the documentation site only: `README.md` into
`site/index.md` with the Jekyll front matter read from the `site` block of `package.json`,
`CHANGELOG.md` copied, `site/_config.yml` beside it.
`site/` never enters the npm artifact — `files` in `package.json` lists `dist/` alone.

## Lint configuration

`pnpm lint` runs the `conventions` CLI from `@mote-js/conventions`: ESLint, Stylelint
(only when a `stylelint.config.js` exists — this repository has none), Markdownlint,
Biome last, then `pnpm typecheck`. The Markdown rules and the paths they skip come
from the `./markdownlint` config that package ships: it turns on `markdownlint-cli2`'s
own `gitignore` option, so `site/` — the generated Pages source that duplicates README
and CHANGELOG under a Jekyll front matter — is excluded by `.gitignore` like every
other build output, and the repository owns no `.markdownlint-cli2.jsonc`. Markdown
alone runs through `pnpm exec conventions md-lint`.

- `eslint.config.js` — one `createRecommendedEslintStack()` call, and nothing else. Core,
  `typescript-eslint` `strictTypeChecked`, `jsdoc`, `perfectionist`, `unicorn` and `unused-imports` come with
  the stack, and so do the two ordering rules (`code-sort/module-order`, `code-sort/declaration-spacing` at
  `error`) and its ignore layer: the stack reads `.gitignore`, so `dist/`, `site/`, `node_modules/` and
  `tmp/` are not restated here, while `bin/`, `nano-staged.js` and the root configs are linted like any other
  source — the stack only switches the type-aware rules off where no `tsc` project exists. `no-console`
  allows `console.error`, the documented channel through which `lintBem` writes its report, so no per-file
  exemption is configured.
- `biome.json` — extends `@mote-js/conventions/biome`: format for JS, JSON and HTML, plus
  import and key sorting through `assist`; the linter rule groups are off, semantics are
  ESLint's job. The preset reads `.gitignore`, so `dist/`, `site/` and `tmp/` are out of
  its way, and `useEditorconfig` picks up the tab and LF settings.
- `tsconfig.json` — extends `@mote-js/conventions/tsconfig.base.json` (NodeNext, `strict`,
  `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `ES2024`) and layers `types: ["node"]`; `include`
  covers `src/**`, suites included. `bin/**` sits outside it, so JSDoc there carries the types and is not
  type-checked.
- `vitest.config.js` — `createRecommendedVitestConfig({ from: import.meta.url })` from
  `@mote-js/conventions/vitest`: the preset brings the root, the `node` environment, the
  `**/tests/**/*.test.ts` glob and the case timeout.
- `.vscode/settings.json` and `.vscode/extensions.json` — written by `conventions setup-vscode`, which
  `pnpm install` runs through `prepare`. Biome formats, ESLint and Markdownlint fix on save, Prettier stays
  off: that layer belongs to `@mote-js/conventions` (`./vscode/settings`, `./vscode/extensions`), and this
  repository keeps nothing of it by hand — the negations in `.gitignore` are what commit the two generated
  files while `sftp.json` stays a machine's own.
- `.nvmrc` — the Node major `@mote-js/conventions` tests the stack on: `conventions setup-nvmrc` writes it and
  warns when `engines.node` names another major. The file stays committed — CI reads it in the step that
  installs Node, before the `prepare` hook could generate it.
- `nano-staged.js` with `.husky/pre-commit` — spreads `NANO_STAGED_PRESET` from
  `@mote-js/conventions/nanostaged`: ESLint `--fix` first, then Biome `check --write` as the formatter last.

## CodeGraph / Serena

Оба MCP-сервера описаны в глобальном `~/.qoder/mcp.json`: `serena` на `~/.qoder/serena-mcp.js`
и `codegraph`. Qoder берёт MCP-конфиг из каталога настроек, а не из проекта, поэтому репозиторий
хранит только `.serena/project.yml` и не дублирует регистрацию серверов.

Установка:

```bash
npm i -g @colbymchenry/codegraph
uv tool install -p 3.13 serena-agent
```

- Отдельного конфига для CodeGraph не нужно: индекс лежит в `.codegraph/`, а каталог игнорирует себя сам —
  в нём свой `.gitignore` (`*` плюс `!.gitignore`), потому в корневом списка нет. В индекс попадают только
  отслеживаемые исходники: `src/`, `bin/` инструмент берёт по умолчанию, а `dist/`, `site/`,
  `node_modules/` и `tmp/` отсекает по `.gitignore`. `codegraph.json` нужен для обратных случаев — `exclude`
  выбрасывает закоммиченный вендор, `include` возвращает специально игнорируемый исходник, `extensions`
  картирует нестандартное расширение; ни одного такого случая в пакете нет.
- `.serena/project.yml` — `project_name` из `package.json`, `language_servers` — `typescript`
  (фреймворковых шаблонов в пакете нет); локальные пути `.serena/cache`, `.serena/memories` и
  `project.local.yml` пишет сам Serena в `.serena/.gitignore`.
- Первый индекс: `codegraph init`; дальше авто-sync в MCP-сессии. Ручной `codegraph sync` — по запросу.
- Настройки Serena не входят в npm `files` — только для разработки в репо.

## Agent rules

`AGENTS.md` is a generated artifact: it sits in `.gitignore` and `pnpm agents` (`conventions setup-agents`)
rebuilds it by merging the shared rules of `@mote-js/conventions` with the local `agents/RULES.md`. Edit
`agents/RULES.md` — or the shared source in the mote-js monorepo — never `AGENTS.md`; `prepare` runs the same
generation after an install.
