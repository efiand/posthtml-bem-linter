declare module 'node-html-parser' {
	export interface HTMLElement {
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
	}

	export function parse(html: string): HTMLElement;
}
