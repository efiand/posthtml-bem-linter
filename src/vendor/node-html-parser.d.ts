// Амбиентное объявление подменяет типы пакета, а не дополняет их: рантайм `node-html-parser`
// отдаёт `classList.value` массивом строк, тогда как апстрим описывает свойство как DOM-`DOMTokenList`,
// где `value` — строка. Без подмены `classList.value.forEach`/`join` не проходят type-check, а `lib: DOM`
// для этого проекта не подключается.

declare module 'node-html-parser' {
	export type HTMLElement = {
		childNodes: HTMLElement[];
		classList: {
			contains(className: string): boolean;
			length: number;
			value: string[];
		};
		id: string;
		nodeType: number;
		parentNode: HTMLElement;
		tagName: string;
	};

	export function parse(html: string): HTMLElement;
}
