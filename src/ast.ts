import { createLabel } from './ascii-tree.js';
import { addClassesAsPrefixes, checkBemElement, checkBemModifier, checkSeparators } from './bem/checks.js';

import type { Ast, CustomHtmlElement, LintContext } from './types.js';

/** Тип узла `node-html-parser`, соответствующий элементу. */
const ELEMENT_NODE_TYPE = 1;

/**
 * Строит дерево отчёта по разобранному HTML. Узлы верхнего уровня получают префиксы блоков, но сами
 * не проверяются: правила работают для их детей, как и до переноса в TypeScript.
 */
function convertHtmlToAst(context: LintContext, htmlTree: CustomHtmlElement): Ast {
	const ast: Ast = { nodes: [], warningCount: 0 };

	for (const node of htmlTree.childNodes) {
		if (node.nodeType !== ELEMENT_NODE_TYPE) {
			continue;
		}

		ast.label = createLabel(node);

		addClassesAsPrefixes(node);

		formatTree(context, node.childNodes, ast.nodes, node.customDataSet?.prefixes);
	}

	ast.warningCount = context.warningCount;

	return ast;
}

/** Проверяет BEM на детях узла и дописывает им узлы отчёта, наследуя префиксы блоков. */
function formatTree(
	context: LintContext,
	htmlNodes: CustomHtmlElement[],
	astNodes: Ast[],
	prefixes: Set<string> = new Set(),
): void {
	for (const node of htmlNodes) {
		if (node.nodeType !== ELEMENT_NODE_TYPE) {
			continue;
		}

		node.customDataSet = { prefixes };

		addClassesAsPrefixes(node);
		checkSeparators(context, node);
		checkBemElement(context, node);
		checkBemModifier(context, node);

		const ast: Ast = { label: createLabel(node), nodes: [] };

		astNodes.push(ast);

		if (node.childNodes.length) {
			formatTree(context, node.childNodes, ast.nodes, node.customDataSet.prefixes ?? prefixes);
		}
	}
}

export { convertHtmlToAst, formatTree };
