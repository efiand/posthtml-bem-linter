import type { CustomHtmlElement, LintContext } from './types.js';

/** Готовит состояние прогона: счётчик обнуляется вместе с ним, а не сбросом общей переменной. */
function createLintContext(): LintContext {
	return { warningCount: 0 };
}

/**
 * Заносит нарушение в узел и поднимает счётчик прогона. Сообщение внутри узла дедуплицируется
 * (`errorDefs` — множество), счётчик считает обращения, а не уникальные правила.
 */
function registerWarning(context: LintContext, node: CustomHtmlElement, errorDef: string): void {
	node.customDataSet ??= {};

	const { errorDefs } = node.customDataSet;

	if (errorDefs) {
		errorDefs.add(errorDef);
	} else {
		node.customDataSet.errorDefs = new Set([errorDef]);
	}

	context.warningCount++;
}

export { createLintContext, registerWarning };
