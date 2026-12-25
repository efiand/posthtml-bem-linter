/** Тексты отчёта; они же ключи проверки в дереве разметки, их сверяют тесты и README. */
const BEM_ERROR_DEFS = {
	elementMixedWithBlock: 'Element mixed with its block!',
	elementOfElement: 'Element of element!',
	elementOutsideBlock: 'Element outside its block!',
	modifierWithoutModifiable: 'Modifier without modifiable!',
	wrongElementSeparator: 'Wrong element separator!',
	wrongModifierValueSeparator: 'Wrong modifier value separator!',
};

/** Разделитель элемента BEM. */
const ELEMENT_SEPARATOR = '__';

/** Разделитель модификатора BEM. */
const MODIFIER_SEPARATOR = '--';

/** Одиночное подчёркивание — признак старого разделителя элемента. */
const SINGLE_UNDERSCORE = '_';

/** Имя с одиночным `_` внутри и без модификатора: элемент записан через неправильный разделитель. */
const WRONG_ELEMENT_SEPARATOR_PATTERN = /^(?!.*--)(?=.*[^_]_[^_]).*$/;

/** После модификатора снова идёт разделитель — значение модификатора записано как элемент или модификатор. */
const WRONG_MODIFIER_VALUE_PATTERN = /--.*(__|--).*$/;

export {
	BEM_ERROR_DEFS,
	ELEMENT_SEPARATOR,
	MODIFIER_SEPARATOR,
	SINGLE_UNDERSCORE,
	WRONG_ELEMENT_SEPARATOR_PATTERN,
	WRONG_MODIFIER_VALUE_PATTERN,
};
