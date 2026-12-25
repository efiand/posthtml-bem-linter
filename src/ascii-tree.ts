import { styleText } from 'node:util';

import { COLORIZE } from './constants.js';

import type { AsciiTreeOptions, Ast, CustomHtmlElement } from './types.js';

const BRANCH = '├─ ';
const CHILD_INDENT = '│  ';
const ERROR_MARK = ' ❌ ';
const LAST_CHILD_INDENT = '   ';
const LEAF = '└─ ';

/** Подпись узла: тег, `id`, список классов и метка нарушенных правил. */
function createLabel(node: CustomHtmlElement): string {
	const errorDefs = node.customDataSet?.errorDefs;
	let label = styleText('cyanBright', node.tagName, COLORIZE);

	if (node.id) {
		label += styleText('yellow', `#${node.id.replace(' ', '#')}`, COLORIZE);
	}

	if (node.classList.length) {
		label += styleText('greenBright', `.${node.classList.value.join('.')}`, COLORIZE);
	}

	if (errorDefs?.size) {
		label += `${ERROR_MARK}${styleText('bold', [...errorDefs.keys()].join(' '), COLORIZE)}`;
	}

	return label;
}

/** Разметка дерева отчёта: последнему ребёнку — `└─ ` и пустой отступ, остальным — `├─ ` и вертикаль. */
function generateAsciiTree(ast: Ast, { postfix = '', prefix = '', suffix = '' }: AsciiTreeOptions = {}): string {
	const { label = '', nodes } = ast;
	const childPrefix = prefix + suffix;
	let asciiTree = `${prefix}${postfix}${label}`;

	nodes.forEach((node, index) => {
		const isLastNode = index === nodes.length - 1;

		asciiTree += `\n${generateAsciiTree(node, {
			postfix: isLastNode ? LEAF : BRANCH,
			prefix: childPrefix,
			suffix: isLastNode ? LAST_CHILD_INDENT : CHILD_INDENT,
		})}`;
	});

	return asciiTree;
}

export { createLabel, generateAsciiTree };
