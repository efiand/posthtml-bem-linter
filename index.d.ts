declare module "posthtml-bem-linter" {
	import type { Node as PosthtmlNode } from "posthtml-render";
	import type { HTMLElement } from "node-html-parser";

	/**
	 * Абстрактное синтаксическое дерево (AST) для BEM линтера
	 */
	export interface Ast {
		/** Метка узла для отображения */
		label?: string;
		/** Дочерние узлы */
		nodes: Ast[];
		/** Количество предупреждений */
		warningCount?: number;
	}

	/**
	 * Набор пользовательских данных для HTML элемента
	 */
	export interface CustomDataSet {
		/** Определения ошибок */
		errorDefs?: Set<string>;
		/** Префиксы классов */
		prefixes?: Set<string>;
	}

	/**
	 * Расширенный HTML элемент с пользовательскими данными
	 */
	export interface CustomHtmlElement extends HTMLElement {
		/** Пользовательский набор данных */
		customDataSet?: CustomDataSet;
		/** Родительский узел */
		parentNode: CustomHtmlElement;
		/** Дочерние узлы */
		childNodes: CustomHtmlElement[];
	}

	/**
	 * Опции для PostHTML BEM линтера
	 */
	export interface PosthtmlBemLinterOptions {
		/** Функция для получения имени источника файла */
		getSourceName?: (filename: string) => string;
	}

	/**
	 * Параметры для функции lintBem
	 */
	export interface LintBemParams {
		/** HTML контент для проверки */
		content: string;
		/** Функция логирования (по умолчанию console.error) */
		log?: Console["error"];
		/** Имя файла или источника */
		name: string;
	}

	/**
	 * Опции для генерации ASCII дерева
	 */
	export interface AsciiTreeOptions {
		/** Префикс для строки */
		prefix?: string;
		/** Суффикс для строки */
		suffix?: string;
		/** Постфикс для строки */
		postfix?: string;
	}

	/**
	 * PostHTML BEM линтер функция
	 */
	export type PosthtmlBemLinter = (tree: PosthtmlNode | PosthtmlNode[]) => Promise<PosthtmlNode | PosthtmlNode[]>;

	/**
	 * Создает PostHTML BEM линтер с указанными опциями
	 * @param options - Опции для линтера
	 * @returns Функция PostHTML плагина
	 */
	export function getPosthtmlBemLinter(options?: PosthtmlBemLinterOptions): PosthtmlBemLinter;

	/**
	 * Генерирует результат HTML BEM линтера для указанного имени и контента
	 * @param params - Параметры для линтинга
	 * @returns AST с результатами проверки
	 */
	export function lintBem(params: LintBemParams): Ast;

	/**
	 * Добавляет классы как префиксы к указанному узлу на основе имен классов в родительском узле
	 * @param node - Узел для добавления префиксов
	 */
	function addClassesAsPrefixes(node: CustomHtmlElement): void;

	/**
	 * Проверяет, является ли указанный узел BEM элементом
	 * @param node - HTML элемент для проверки
	 */
	function checkBemElement(node: CustomHtmlElement): void;

	/**
	 * Проверяет, имеет ли указанный узел BEM модификатор
	 * @param node - HTML элемент для проверки
	 */
	function checkBemModifier(node: CustomHtmlElement): void;

	/**
	 * Проверяет разделители в именах классов
	 * @param node - HTML элемент для проверки
	 */
	function checkSeparators(node: CustomHtmlElement): void;

	/**
	 * Преобразует HTML дерево в абстрактное синтаксическое дерево (AST)
	 * @param htmlTree - HTML дерево для преобразования
	 * @returns AST
	 */
	function convertHtmlToAst(htmlTree: CustomHtmlElement): Ast;

	/**
	 * Генерирует метку дерева на основе указанного узла
	 * @param node - HTML элемент
	 * @returns Форматированная метка
	 */
	function createLabel(node: CustomHtmlElement): string;

	/**
	 * Форматирует дерево HTML узлов и генерирует AST
	 * @param htmlNodes - HTML узлы для форматирования
	 * @param astNodes - AST узлы для заполнения
	 * @param prefixes - Набор префиксов классов
	 */
	function formatTree(htmlNodes: CustomHtmlElement[], astNodes: Ast[], prefixes?: Set<string>): void;

	/**
	 * Генерирует ASCII представление дерева для указанного AST
	 * @param ast - AST для генерации
	 * @param options - Опции для генерации
	 * @returns ASCII представление дерева
	 */
	function generateAsciiTree(ast: Ast, options?: AsciiTreeOptions): string;

	/**
	 * Устанавливает ошибку в предоставленном наборе пользовательских данных
	 * @param node - HTML элемент
	 * @param errorDef - Определение ошибки
	 */
	function setError(node: CustomHtmlElement, errorDef: string): void;

	/**
	 * Основной экспорт по умолчанию
	 */
	const defaultExport: {
		getPosthtmlBemLinter: typeof getPosthtmlBemLinter;
		lintBem: typeof lintBem;
	};

	export default defaultExport;
}

// Глобальные типы для node-html-parser
declare module "node-html-parser" {
	export interface HTMLElement {
		classList: {
			value: string[];
			length: number;
			contains(className: string): boolean;
		};
		id: string;
		tagName: string;
		nodeType: number;
		childNodes: HTMLElement[];
		parentNode: HTMLElement;
	}

	export function parse(html: string): HTMLElement;
}

// Глобальные типы для posthtml-render
declare module "posthtml-render" {
	export interface Node {
		options?: {
			from?: string;
		};
	}

	export function render(tree: Node | Node[]): string;
}
