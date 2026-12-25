// Амбиентное объявление описывает только то, что читает плагин: `options.from` добавляет PostHTML при
// разборе, апстрим `posthtml-render` его не объявляет. Поля тега перечислены структурно, потому что
// дерево приходит от `posthtml` — он не входит в зависимости пакета.

declare module 'posthtml-render' {
	export type Node = {
		attrs?: Record<string, boolean | string | undefined>;
		content?: (Node | string)[] | false | null;
		options?: {
			from?: string;
		};
		tag?: string;
	};

	export function render(tree: Node | Node[]): string;
}
