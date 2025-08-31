import process from "node:process";
import { styleText } from "node:util";
import htmlParser from "node-html-parser";
import render from "posthtml-render";

/**
 * @typedef {object} Ast
 * @property {string} [label]
 * @property {Ast[]} nodes
 * @property {number} [warningCount]
 */

/** @typedef {{ errorDefs?: Set<string>, prefixes?: Set<string> }} CustomDataSet */

/**
 * @typedef {object} CustomHtmlElement
 * @property {htmlParser.HTMLElement['classList']} classList
 * @property {CustomDataSet} [customDataSet]
 * @property {CustomHtmlElement[]} childNodes
 * @property {htmlParser.HTMLElement['id']} id
 * @property {number} nodeType
 * @property {CustomHtmlElement} parentNode
 * @property {htmlParser.HTMLElement['tagName']} tagName
 */

let countBemWarning = 0;

/**
 * @callback PosthtmlBemLinter
 * @param {render.Node | render.Node[]} tree
 * @returns {Promise<render.Node | render.Node[]>}
 */
/** @type {(options?: { getSourceName?: (filename: string) => string}) => PosthtmlBemLinter} */
export function getPosthtmlBemLinter({ getSourceName } = {}) {
	return async (tree) => {
		const treeName = Array.isArray(tree) ? tree[0]?.options?.from : tree?.options?.from;

		lintBem({
			content: render.render(tree),
			name: getSourceName?.(treeName || "") || treeName || "unknown",
		});

		return tree;
	};
}

/**
 * Generates the HTML BEM linter result for the given name and content.
 *
 * @type {(params: { content: string; log?: Console['error']; name: string; }) => Ast}
 */
export function lintBem({ content, log = console.error, name }) {
	const htmlThree = htmlParser.parse(content);

	const ast = convertHtmlToAst(htmlThree);
	const warningCount = countBemWarning;

	countBemWarning = 0;

	if (warningCount) {
		process.env.FORCE_COLOR = "true";
		log(
			generateAsciiTree(ast),
			styleText(["red", "bold"], `\nBEM linting: ${warningCount} issue${warningCount > 1 ? `s` : ``} found in ${name}`),
		);
		process.exitCode = 1;
	}

	return { nodes: [ast], warningCount };
}

/**
 * Adds classes as prefixes to the given node, based on the class names in the parent node.
 *
 * @param {CustomHtmlElement} node - The node to add prefixes to.
 */
function addClassesAsPrefixes(node) {
	// Create a new Set for the current node
	node.customDataSet ??= { prefixes: new Set() };

	// Copy the parent's prefixes, if any
	if (node.parentNode?.customDataSet?.prefixes) {
		node.customDataSet.prefixes = new Set(node.parentNode.customDataSet.prefixes);
	}

	// Add the prefixes of the node itself
	node.classList.value.forEach((className) => {
		const isElement = className.includes(`__`);
		const isModifier = className.includes(`--`);

		if (isElement || isModifier) return;

		node.customDataSet?.prefixes?.add(className);
	});
}

/**
 * Checks if the given node is a BEM element.
 *
 * @type {(node: CustomHtmlElement) => void}
 */
function checkBemElement(node) {
	if (!node.classList.value.join().includes(`__`)) return;

	node.classList.value.forEach((classItem) => {
		const classParts = classItem.split(`__`);

		if (classParts.length > 2 && !classParts[1].includes(`--`) && !classParts[0].includes(`--`)) {
			setError(node, `Element of element!`);
		} else if (classParts.length > 1 && !classParts[0].includes(`--`)) {
			const prefix = classParts[0];

			if (!node.customDataSet?.prefixes?.has(prefix)) {
				setError(node, `Element outside its block!`);
			} else if (node.classList.contains(prefix)) {
				setError(node, `Element mixed with its block!`);
			}
		}
	});
}

/**
 * Checks if the given node has a BEM modifier.
 *
 * @type {(node: CustomHtmlElement) => void}
 */
function checkBemModifier(node) {
	if (node.classList.value.join().indexOf(`--`) < 0) return;

	node.classList.value.forEach((classItem) => {
		if (classItem.split(`--`).length > 1) {
			const modifierPrefix = classItem.split(`--`)[0];

			if (!~node.classList.value.indexOf(modifierPrefix)) {
				setError(node, `Modifier without modifiable!`);
			}
		}
	});
}

/** @type {(node: CustomHtmlElement) => void} */
function checkSeparators(node) {
	if (node.classList.value.join().indexOf(`_`) < 0) return;

	const singleUnderscoreRegex = /^(?!.*--)(?=.*[^_]_[^_]).*$/;
	const doubleModifierRegex = /--.*(__|--).*$/;

	node.classList.value.forEach((classItem) => {
		if (singleUnderscoreRegex.test(classItem)) {
			setError(node, `Wrong element separator!`);
		}
		if (doubleModifierRegex.test(classItem)) {
			setError(node, `Wrong modifier value separator!`);
		}
	});
}

/**
 * Converts an HTML tree to an abstract syntax tree (AST).
 *
 * @type {(htmlTree: CustomHtmlElement) => Ast}
 */
function convertHtmlToAst(htmlTree) {
	/** @type {Ast} */
	const ast = { nodes: [], warningCount: 0 };

	for (const node of htmlTree.childNodes) {
		if (node.nodeType !== 1) continue;

		ast.label = createLabel(node);

		addClassesAsPrefixes(node);

		formatTree(node.childNodes, ast.nodes, node.customDataSet?.prefixes);
	}

	return ast;
}

/**
 * Generates a tree label based on the given node.
 *
 * @type {(node: CustomHtmlElement) => string}
 */
function createLabel(node) {
	let label = styleText(`cyanBright`, node.tagName);

	if (node.id) {
		label += styleText(`yellow`, `#${node.id.replace(` `, `#`)}`);
	}

	if (node.classList.length) {
		label += styleText(`greenBright`, `.${node.classList.value.join(`.`)}`);
	}

	if (node.customDataSet?.errorDefs?.size) {
		label += ` ❌ ${styleText(`bold`, [...node.customDataSet.errorDefs.keys()].join(` `))}`;
	}

	return label;
}

/**
 * Formats the tree of HTML nodes and generates an abstract syntax tree (AST) based on the given HTML nodes.
 *
 * @type {(htmlNodes: CustomHtmlElement[], astNodes: Ast[], prefixes?: Set<string>) => void}
 */
function formatTree(htmlNodes, astNodes, prefixes = new Set()) {
	for (const node of htmlNodes) {
		if (node.nodeType !== 1) continue;

		node.customDataSet = { prefixes };

		addClassesAsPrefixes(node);
		checkSeparators(node);
		checkBemElement(node);
		checkBemModifier(node);

		const ast = {
			label: createLabel(node),
			nodes: [],
		};

		astNodes.push(ast);

		if (node.childNodes.length) {
			formatTree(node.childNodes, ast.nodes, node.customDataSet.prefixes);
		}
	}
}

/**
 * Generates an ASCII tree representation of the given abstract syntax tree (AST).
 *
 * @type {(ast: Ast, options?: { prefix?: string; postfix?: string; suffix?: string }) => string}
 */
function generateAsciiTree(ast, { prefix = "", suffix = "", postfix = "" } = {}) {
	const { label = "", nodes } = ast;
	let asciiTree = `${prefix}${postfix}${label}`;

	if (!nodes) {
		return asciiTree;
	}

	prefix += suffix;

	nodes.forEach((node, index) => {
		const isLastNode = index === nodes.length - 1;

		suffix = isLastNode ? "   " : "│  ";
		postfix = isLastNode ? "└─ " : "├─ ";

		const ansiSubTree = generateAsciiTree(node, { prefix, suffix, postfix });

		asciiTree += `\n${ansiSubTree}`;
	});

	return asciiTree;
}

/**
 * Sets an error in the provided custom data set.
 *
 * @type {(node: CustomHtmlElement, errorDef: string) => void}
 */
function setError(node, errorDef) {
	if (!node.customDataSet) {
		node.customDataSet = {};
	}

	countBemWarning++;
	node.customDataSet.errorDefs ||= new Set();
	node.customDataSet.errorDefs.add(errorDef);
}

// For compatibility
export default {
	getPosthtmlBemLinter,
	lintBem,
};
