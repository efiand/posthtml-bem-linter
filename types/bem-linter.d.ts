interface AsciiTreeOptions {
	postfix?: string;
	prefix?: string;
	suffix?: string;
}

interface Ast {
	label?: string;
	nodes: Ast[];
	warningCount?: number;
}

interface CustomDataSet {
	errorDefs?: Set<string>;
	prefixes?: Set<string>;
}

interface CustomHtmlElement {
	childNodes: CustomHtmlElement[];
	classList: import('node-html-parser').HTMLElement['classList'];
	customDataSet?: CustomDataSet;
	id: import('node-html-parser').HTMLElement['id'];
	nodeType: number;
	parentNode: CustomHtmlElement;
	tagName: import('node-html-parser').HTMLElement['tagName'];
}

interface LintBemParams {
	content: string;
	log?: Console['error'];
	name: string;
}

interface PosthtmlBemLinterOptions {
	getSourceName?: (filename: string) => string;
}

type PosthtmlBemLinter = (
	tree: import('posthtml-render').Node | import('posthtml-render').Node[],
) => Promise<import('posthtml-render').Node | import('posthtml-render').Node[]>;
