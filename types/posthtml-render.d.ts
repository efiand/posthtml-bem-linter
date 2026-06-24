declare module 'posthtml-render' {
	export interface Node {
		options?: {
			from?: string;
		};
	}

	export function render(tree: Node | Node[]): string;
}
