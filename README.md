# posthtml-bem-linter

[![npm version](https://img.shields.io/npm/v/posthtml-bem-linter.svg)](https://www.npmjs.com/package/posthtml-bem-linter)
[![CI](https://github.com/efiand/posthtml-bem-linter/actions/workflows/ci.yml/badge.svg)](https://github.com/efiand/posthtml-bem-linter/actions/workflows/ci.yml)

Чистая функция и PostHTML-плагин для проверки BEM-разметки в HTML. Форк [gulp-html-bemlinter](https://www.npmjs.com/package/gulp-html-bemlinter) с подсчётом предупреждений и AST в результате.

## Установка

```bash
pnpm add -D posthtml-bem-linter
```

Альтернатива:

```bash
npm i -D posthtml-bem-linter
```

## PostHTML-плагин

Добавьте в `posthtml.config.js`:

```js
import { getPosthtmlBemLinter } from 'posthtml-bem-linter';

export default {
  plugins: [
    getPosthtmlBemLinter({
      getSourceName: (filename) => filename,
    }),
  ],
};
```

Плагин не меняет дерево: он рендерит его через `posthtml-render`, прогоняет проверки и возвращает
тот же объект. Имя источника берётся из `options.from` узла, а `getSourceName` позволяет
преобразовать его (например, сократить путь до имени файла) — без него и без `options.from` в отчёте
появится `unknown`.

## Функция lintBem

```js
import { lintBem } from 'posthtml-bem-linter';

const { warningCount } = lintBem({
  content: '<div class="block"><div class="block__elem"></div></div>',
  log: () => undefined,
  name: 'page.html',
});

console.error(`${warningCount} BEM problems in page.html`);
```

При наличии ошибок `lintBem` выводит ASCII-дерево разметки, устанавливает `process.exitCode = 1` и
возвращает `warningCount > 0`. Опция `log` перехватывает вывод (`log: () => undefined` — тихий
прогон), `nodes` — размеченное дерево, поле `warningCount` в его корне содержит то же число. Счётчик
создаётся на каждый вызов, поэтому вложенные и последовательные прогоны не затирают друг друга.

## Правила BEM

| Сообщение                         | Описание                                     |
| --------------------------------- | -------------------------------------------- |
| `Element of element!`             | Элемент внутри элемента (`block__elem__sub`) |
| `Element outside its block!`      | Элемент без родительского блока на предках   |
| `Element mixed with its block!`   | Блок и его элемент на одном узле             |
| `Modifier without modifiable!`    | Модификатор без базового класса              |
| `Wrong element separator!`        | Одиночный `_` вместо `__`                    |
| `Wrong modifier value separator!` | Неверный разделитель в значении модификатора |

Тексты сообщений — часть публичного интерфейса: на них завязаны тесты и этот раздел, поэтому их
изменение — повод для мажорной версии.

## Разработка

```bash
pnpm install
pnpm build      # tsc-декларации + rolldown-бандл в dist/
pnpm pages      # исходник GitHub Pages в site/ (index.md, CHANGELOG.md, _config.yml)
pnpm lint       # conventions lint: ESLint, Markdown, Biome, typecheck
pnpm test       # vitest по src/tests/**/*.test.ts
pnpm typecheck  # tsc --noEmit
pnpm renew      # зависимости, пины инструментов в конфигах, версии GitHub Actions
```

Публикуемый вход — **`dist/`**: `exports` в `package.json` ведёт в собранную папку, а `src/` в
npm-артефакт не попадает. Собранный `site/` нужен только GitHub Pages и в пакет тоже не входит.
Подробности: **CONTRIBUTING.md**.

## Changelog

См. [CHANGELOG.md](CHANGELOG.md) (локальный файл; на [GitHub Pages](https://efiand.github.io/posthtml-bem-linter/CHANGELOG.md) — тот же путь).

## Лицензия

[MIT](LICENSE)
