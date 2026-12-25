# Changelog

Формат — [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/), версии — [SemVer](https://semver.org/lang/ru/).

## [1.1.0] - 2026-12-24

### Added

- [`src/`](src/) на TypeScript: [`index.ts`](src/index.ts), [`lint-bem.ts`](src/lint-bem.ts), [`ast.ts`](src/ast.ts), [`ascii-tree.ts`](src/ascii-tree.ts), [`context.ts`](src/context.ts), [`types.ts`](src/types.ts), [`constants.ts`](src/constants.ts), [`bem/constants.ts`](src/bem/constants.ts), [`bem/checks.ts`](src/bem/checks.ts) и амбиентные декларации [`vendor/`](src/vendor/).
- Сборка [`bin/build.js`](bin/build.js): механику даёт экспорт `./rolldown` пакета [`@mote-js/conventions`](https://www.npmjs.com/package/@mote-js/conventions) (`tsc`-декларации → rolldown-бандл в [`dist/`](dist/) + копия `src/vendor/*.d.ts`), [`site/`](site/) для GitHub Pages собирает `conventions build-pages` по блоку `site` манифеста.
- [`tsconfig.build.json`](tsconfig.build.json) — только эмиссия деклараций из `src/`.
- [`eslint.config.js`](eslint.config.js) — тонкий до одной строки: `createRecommendedEslintStack()` из [`@mote-js/conventions`](https://www.npmjs.com/package/@mote-js/conventions). Стек сам включает правила порядка (`code-sort/module-order`, `code-sort/declaration-spacing`), берёт слой игнора из [`.gitignore`](.gitignore) и линтует `bin/` с корневыми конфигами наравне с `src/`.
- [`biome.json`](biome.json) через `extends` пресета `@mote-js/conventions/biome`, [`vitest.config.js`](vitest.config.js) на `createRecommendedVitestConfig` того же пакета, [`nano-staged.js`](nano-staged.js) на `NANO_STAGED_PRESET` с [`.husky/pre-commit`](.husky/pre-commit). Хук называет бинарь голым именем: заглушка husky подставляет `node_modules/.bin` в `PATH` до тела файла, а обёртка пакета способна вернуть код 0 с пустым выводом, не запустив линтеры.
- Тесты на vitest в [`src/tests/`](src/tests/) — один плоский каталог `tests/` рядом с тестируемым модулем: [`lint-bem.test.ts`](src/tests/lint-bem.test.ts), [`lint-bem.plugin.test.ts`](src/tests/lint-bem.plugin.test.ts) (точка после имени модуля — аспект, а не новое имя) и [`ascii-tree.test.ts`](src/tests/ascii-tree.test.ts).
- Workflow [`publish-npm.yml`](.github/workflows/publish-npm.yml): публикация после зелёного CI, гейты на непубличные спецификаторы зависимостей и на устаревший `.nvmrc`, `npm publish --provenance` только когда локальная версия больше опубликованной.
- [`agents/RULES.md`](agents/RULES.md) — местные правила; [`AGENTS.md`](AGENTS.md) собирается из них и из общих правил конвенций (`pnpm agents`, в gitignore). [`CONTRIBUTING.md`](CONTRIBUTING.md), [`LICENSE`](LICENSE) (MIT).
- [`.gitattributes`](.gitattributes) (LF, бинарники, CRLF для `.bat`/`.cmd`), [`.npmrc`](.npmrc) (`save-exact=true`), [`.nvmrc`](.nvmrc) (`24` — пин из `@mote-js/conventions`, его накладывает `conventions setup-nvmrc` в `prepare`), [`pnpm-workspace.yaml`](pnpm-workspace.yaml) (`minimumReleaseAge: 0`).
- Настройки Serena для разработки в репозитории: [`.serena/project.yml`](.serena/project.yml) с [`.serena/.gitignore`](.serena/.gitignore).
- [`.vscode/settings.json`](.vscode/settings.json) и [`.vscode/extensions.json`](.vscode/extensions.json) — слой редактора из `@mote-js/conventions`: `conventions setup-vscode` (запускается `prepare` на каждом `pnpm install`) накладывает общие значения, объединяет списки и сохраняет местные ключи.

### Changed

- **Публикуемый вход — [`dist/`](dist/)**: `exports` ведёт в `dist/index.js` и `dist/index.d.ts`, `files` заменяет список исключений; `index.js` и ручные `types/*.d.ts` из пакета больше не публикуются. Публичный API (`lintBem`, `getPosthtmlBemLinter`, типы) и формат отчёта прежние.
- Менеджер пакетов — pnpm: `pnpm-lock.yaml` вместо `package-lock.json`, точные пины без оператора, `engines.node` `>=24 <25`.
- Рантайм-зависимости подъехали до актуальных релизов: `node-html-parser` `7.0.1` → `9.0.23` и `posthtml-render` `3.0.0` → `4.0.0`. Это единственные `dependencies` пакета, а `lintBem` остаётся прежним: `classList.value` даёт массив строк и в новой мажоре, `parse` доступен импортом по умолчанию, `render(tree)` совпадает с апстримной сигнатурой `render(tree?, options?)` — подмены в [`src/vendor/`](src/vendor/) правок не потребовали.
- [`@mote-js/eslint-plugin`](https://www.npmjs.com/package/@mote-js/eslint-plugin) — прямой `devDependency` (`0.6.0`), а не только peer пакета `@mote-js/conventions` (`>=0.6.0 <1`): менеджер вправе закрыть peer копией, которую принёс более старый транзитивный пакет, и тогда из стека исчезают правила `mote/*` — конфигурация падает на загрузке (`Could not find "no-default-export" in plugin "mote"`), а за этой единственной ошибкой не видно остальных замечаний прогона.
- `pnpm lint` — это `conventions lint` (ESLint, Markdownlint, Biome, проверка путей модулей и typecheck одним проходом); `pnpm renew` — `conventions renew --actions`; `pnpm typecheck` отдельным скриптом. `pre-commit`/`@fastify/pre-commit`, `lint-format`, `lint-static-check`, `upgrade` и `verify` убраны.
- [`tsconfig.json`](tsconfig.json): `extends` базы `@mote-js/conventions/tsconfig.base.json` плюс локальные `types: ["node"]` — strict, `NodeNext`, `verbatimModuleSyntax`, `noUncheckedIndexedAccess`, `target ES2024` вместо `allowJs`/`checkJs` и `lib: DOM`.
- Тесты — vitest вместо `node --test`; `test/*.spec.js` переехали в `src/tests/*.test.ts` под именем тестируемого модуля (`posthtml-plugin.test.ts` стал аспектом `lint-bem.plugin.test.ts`). `tsconfig.json` оттого линтит сюиты тем же `include: ["src/**/*.ts"]`, а [`tsconfig.build.json`](tsconfig.build.json) исключает `src/**/tests/**` из эмиссии.
- Счётчик предупреждений создаётся на каждый вызов `lintBem` ([`src/context.ts`](src/context.ts)) вместо переменной уровня модуля: вложенные и последовательные прогоны больше не затирают друг друга, а `warningCount` в корне возвращаемого дерева содержит реальное число вместо `0`.
- Окраска отчёта задаётся явно (`styleText(…, { validateStream: false })`) вместо записи `process.env.FORCE_COLOR` — вывод тот же, но окружение процесса потребителя остаётся неизменным.
- [CI](.github/workflows/ci.yml): `pnpm/action-setup` + `setup-node` с `node-version-file: .nvmrc`, шаг `conventions setup-nvmrc` + `git diff --exit-code -- .nvmrc` (коммитнутый пин обязан совпадать с пином пакета — `setup-node` читает файл до install), шаги `pnpm build` → `pnpm lint` → `pnpm test` (`lint` заканчивается тем же `tsc` и только при чистом линте — отдельного шага typecheck нет, гейт один), Pages-шаги только на push в `main` и отдельная джоба `deploy-pages`.
- [`README.md`](README.md): установка через pnpm, описание `log`/`getSourceName`, раздел разработки, ссылка на [`CONTRIBUTING.md`](CONTRIBUTING.md). [`.editorconfig`](.editorconfig) — `yaml` в секцию 2-пробельных файлов; [`.vscode/settings.json`](.vscode/settings.json) — без `biome.lsp.bin` и `yaml.schemas`.
- [`.gitignore`](.gitignore) держит только то, что появляется в репозитории явно: папки инструментов игнорируют себя сами изнутри — [`.codegraph/.gitignore`](.codegraph/.gitignore) и [`.serena/.gitignore`](.serena/.gitignore).

### Removed

- [`tools/`](tools/): `check-function-order.js` (порядок функций проверяет `code-sort/module-order`), `upgrade.js` и `upgrade-github-actions.js` (`pnpm renew`), `post-build.js` (`pnpm pages` — то есть `conventions build-pages`) и соответствующие тесты `test/tools/*`.
- [`config/github-workflow.schema.json`](config/github-workflow.schema.json) — вендоренная схема валидации workflow.
- [`.npmignore`](.npmignore) в пользу `files` в [`package.json`](package.json).

## [1.0.0] - 2026-06-24

### Added

- Тесты (`node:test`): [`test/index.spec.js`](test/index.spec.js), [`test/tools/check-function-order.spec.js`](test/tools/check-function-order.spec.js), [`test/tools/post-build.spec.js`](test/tools/post-build.spec.js).
- [`tools/check-function-order.js`](tools/check-function-order.js) — порядок top-level функций и JSDoc по образцу site-core.
- [`tools/upgrade-github-actions.js`](tools/upgrade-github-actions.js); `npm run upgrade` — devDependencies и GitHub Actions.
- [`tools/post-build.js`](tools/post-build.js) — `dist/` для GitHub Pages (README, CHANGELOG, `_config.yml`).
- Типы в [`types/`](types/): публичный API в [`types/index.d.ts`](types/index.d.ts).
- Скрипты `build`, `verify` и `prepublishOnly` в [`package.json`](package.json) (lint + test + build перед `npm publish`).
- [`CHANGELOG.md`](CHANGELOG.md), русский [`README.md`](README.md) с бейджами npm и CI.
- [`config/github-workflow.schema.json`](config/github-workflow.schema.json) — валидация workflow в VS Code.

### Changed

- **Breaking:** named exports `getPosthtmlBemLinter` и `lintBem` в [`index.js`](index.js); `export default` удалён. Обновите импорт: `import { lintBem, getPosthtmlBemLinter } from 'posthtml-bem-linter'`.
- [`biome.json`](biome.json) — адаптированный site-core preset (Biome 2.5.x), overrides только для `test/` и `types/`.
- [`jsconfig.json`](jsconfig.json) → [`tsconfig.json`](tsconfig.json): JSDoc type-check без `@typedef` в `.js`.
- CI [`.github/workflows/ci.yml`](.github/workflows/ci.yml): Node 24, lint + test + build; deploy на GitHub Pages через `configure-pages`, `jekyll-build-pages`, `upload-pages-artifact`, `deploy-pages`; ключевые слова `[no-deploy]`, `[WIP]`, `[skip`.
- [`homepage`](package.json) → `https://efiand.github.io/posthtml-bem-linter`.
- [`.editorconfig`](.editorconfig), [`.vscode/settings.json`](.vscode/settings.json), [`.vscode/extensions.json`](.vscode/extensions.json), [`.prettierignore`](.prettierignore).
- `pre-commit`: `lint-format` + `test`.
- Явный `exports` в [`package.json`](package.json).
- [`.npmignore`](.npmignore): явный список исключений из npm-пакета.

### Removed

- `export default` из [`index.js`](index.js).
- Корневой [`index.d.ts`](index.d.ts) — типы только в [`types/`](types/).

## [0.1.8] и ранее

См. историю коммитов и [npm](https://www.npmjs.com/package/posthtml-bem-linter).
