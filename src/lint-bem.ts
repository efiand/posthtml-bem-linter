import process from 'node:process';
import { styleText } from 'node:util';
import htmlParser from 'node-html-parser';
import { render } from 'posthtml-render';

import { generateAsciiTree } from './ascii-tree.js';
import { convertHtmlToAst } from './ast.js';
import { COLORIZE } from './constants.js';
import { createLintContext } from './context.js';

import type { Node } from 'posthtml-render';
import type { Ast, LintBemParams, PosthtmlBemLinter, PosthtmlBemLinterOptions } from './types.js';

/** PostHTML-плагин: рендерит дерево в HTML, прогоняет `lintBem` и возвращает дерево без изменений. */
function getPosthtmlBemLinter({ getSourceName }: PosthtmlBemLinterOptions = {}): PosthtmlBemLinter {
	return (tree) => {
		lintBem({ content: render(tree), name: resolveSourceName(tree, getSourceName) });

		return Promise.resolve(tree);
	};
}

/**
 * Проверяет BEM-разметку и выводит дерево с ошибками через `log`. Возвращает корень отчёта вместе
 * с числом проблем; при их наличии выставляет `process.exitCode = 1`.
 */
function lintBem({ content, log = reportToConsole, name }: LintBemParams): Ast {
	const context = createLintContext();
	const ast = convertHtmlToAst(context, htmlParser.parse(content));
	const { warningCount } = context;

	if (warningCount) {
		const summary = styleText(
			['red', 'bold'],
			`\nBEM linting: ${warningCount} issue${warningCount > 1 ? 's' : ''} found in ${name}`,
			COLORIZE,
		);

		log(generateAsciiTree(ast), summary);

		process.exitCode = 1;
	}

	return { nodes: [ast], warningCount };
}

/** Вывод отчёта по умолчанию — в stderr, чтобы не смешиваться с выводом сборки. */
function reportToConsole(...args: unknown[]): void {
	console.error(...args);
}

/** Имя источника в отчёте: `getSourceName`, затем `options.from` от PostHTML, иначе `unknown`. */
function resolveSourceName(tree: Node | Node[], getSourceName?: (filename: string) => string): string {
	const treeName = (Array.isArray(tree) ? tree[0]?.options?.from : tree.options?.from) ?? '';
	const customName = getSourceName?.(treeName) ?? '';

	if (customName !== '') {
		return customName;
	}

	if (treeName !== '') {
		return treeName;
	}

	return 'unknown';
}

export { getPosthtmlBemLinter, lintBem };
