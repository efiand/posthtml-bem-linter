// Правила, плагины и слой игнора приходят из `@mote-js/conventions`: стек читает `.gitignore`, поэтому
// `dist/`, `site/`, `node_modules/` и `tmp/` здесь не перечислены — что Git не отслеживает, то линтер не
// видит. `bin/`, `nano-staged.js` и корневые конфиги линтуются наравне с `src/`: стек сам снимает
// тип-осознанные проверки там, где `tsc`-проекта нет, а `no-console` оставляет `console.error` — тот самый
// канал, которым `lintBem` отдаёт отчёт. Правила порядка (`code-sort/*`) стек включает сам: канон —
// его контракт, а не host-опция.
import { createRecommendedEslintStack } from '@mote-js/conventions/eslint';

/** @type {import('eslint').Linter.Config[]} */
export default [...createRecommendedEslintStack()];
