import type { HTMLElement } from 'node-html-parser';
import type { Node } from 'posthtml-render';

/** Параметры рекурсивной сборки ASCII-дерева: отступ предков, метка ветки и висячий отступ. */
type AsciiTreeOptions = {
	postfix?: string;
	prefix?: string;
	suffix?: string;
};

/** Узел дерева отчёта: подпись узла разметки, дети и число проблем прогона в корне. */
type Ast = {
	label?: string;
	nodes: Ast[];
	warningCount?: number;
};

/** Служебные данные узла: префиксы блоков, унаследованные от предков, и нарушенные правила. */
type CustomDataSet = {
	errorDefs?: Set<string>;
	prefixes?: Set<string>;
};

/** Разобранный элемент вместе с `customDataSet` — единственный профиль узла, который нужен линтеру. */
type CustomHtmlElement = {
	childNodes: CustomHtmlElement[];
	classList: HTMLElement['classList'];
	customDataSet?: CustomDataSet;
	id: HTMLElement['id'];
	nodeType: number;
	parentNode: CustomHtmlElement;
	tagName: HTMLElement['tagName'];
};

/** Аргументы `lintBem`: разметка, имя источника и обработчик вывода по умолчанию. */
type LintBemParams = {
	content: string;
	log?: Console['error'];
	name: string;
};

/** Состояние одного прогона линтера: счётчик живёт здесь, а не в переменной модуля. */
type LintContext = {
	warningCount: number;
};

/** PostHTML-плагин: принимает дерево, возвращает его же без изменений. */
type PosthtmlBemLinter = (tree: Node | Node[]) => Promise<Node | Node[]>;

/** Настройки плагина: способ назвать источник в отчёте, если `options.from` недостаточен. */
type PosthtmlBemLinterOptions = {
	getSourceName?: (filename: string) => string;
};

export type {
	AsciiTreeOptions,
	Ast,
	CustomDataSet,
	CustomHtmlElement,
	LintBemParams,
	LintContext,
	PosthtmlBemLinter,
	PosthtmlBemLinterOptions,
};
