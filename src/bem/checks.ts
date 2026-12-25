import { registerWarning } from '../context.js';
import {
	BEM_ERROR_DEFS,
	ELEMENT_SEPARATOR,
	MODIFIER_SEPARATOR,
	SINGLE_UNDERSCORE,
	WRONG_ELEMENT_SEPARATOR_PATTERN,
	WRONG_MODIFIER_VALUE_PATTERN,
} from './constants.js';

import type { CustomHtmlElement, LintContext } from '../types.js';

/**
 * Собирает префиксы блоков узла: имена без разделителей считаются блоками, к ним добавляются
 * блоки предков. Множество копируется, чтобы ветки дерева не делили один набор.
 */
function addClassesAsPrefixes(node: CustomHtmlElement): void {
	node.customDataSet ??= { prefixes: new Set() };

	const inheritedPrefixes = node.parentNode.customDataSet?.prefixes;

	if (inheritedPrefixes) {
		node.customDataSet.prefixes = new Set(inheritedPrefixes);
	}

	for (const className of node.classList.value) {
		if (className.includes(ELEMENT_SEPARATOR) || className.includes(MODIFIER_SEPARATOR)) {
			continue;
		}

		node.customDataSet.prefixes?.add(className);
	}
}

/**
 * Элемент обязан стоять внутри блока с тем же префиксом, не быть элементом элемента и не смешиваться
 * с собственным блоком на одном узле.
 */
function checkBemElement(context: LintContext, node: CustomHtmlElement): void {
	const { classList } = node;

	if (!classList.value.some((className) => className.includes(ELEMENT_SEPARATOR))) {
		return;
	}

	for (const classItem of classList.value) {
		const classParts = classItem.split(ELEMENT_SEPARATOR);
		const block = classParts[0] ?? '';
		const element = classParts[1] ?? '';

		if (classParts.length > 2 && !block.includes(MODIFIER_SEPARATOR) && !element.includes(MODIFIER_SEPARATOR)) {
			registerWarning(context, node, BEM_ERROR_DEFS.elementOfElement);
		} else if (classParts.length > 1 && !block.includes(MODIFIER_SEPARATOR)) {
			if (!node.customDataSet?.prefixes?.has(block)) {
				registerWarning(context, node, BEM_ERROR_DEFS.elementOutsideBlock);
			} else if (classList.contains(block)) {
				registerWarning(context, node, BEM_ERROR_DEFS.elementMixedWithBlock);
			}
		}
	}
}

/** Модификатор требует в том же списке классов базовое имя до `--`. */
function checkBemModifier(context: LintContext, node: CustomHtmlElement): void {
	const { classList } = node;

	if (!classList.value.some((className) => className.includes(MODIFIER_SEPARATOR))) {
		return;
	}

	for (const classItem of classList.value) {
		const classParts = classItem.split(MODIFIER_SEPARATOR);

		if (classParts.length < 2) {
			continue;
		}

		const modifiable = classParts[0] ?? '';

		if (!classList.value.includes(modifiable)) {
			registerWarning(context, node, BEM_ERROR_DEFS.modifierWithoutModifiable);
		}
	}
}

/** Разделители: одиночное `_` вместо `__` и разделитель внутри значения модификатора. */
function checkSeparators(context: LintContext, node: CustomHtmlElement): void {
	const { classList } = node;

	if (!classList.value.some((className) => className.includes(SINGLE_UNDERSCORE))) {
		return;
	}

	for (const classItem of classList.value) {
		if (WRONG_ELEMENT_SEPARATOR_PATTERN.test(classItem)) {
			registerWarning(context, node, BEM_ERROR_DEFS.wrongElementSeparator);
		}

		if (WRONG_MODIFIER_VALUE_PATTERN.test(classItem)) {
			registerWarning(context, node, BEM_ERROR_DEFS.wrongModifierValueSeparator);
		}
	}
}

export { addClassesAsPrefixes, checkBemElement, checkBemModifier, checkSeparators };
