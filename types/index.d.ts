/// <reference path="./bem-linter.d.ts" />
/// <reference path="./node-html-parser.d.ts" />
/// <reference path="./posthtml-render.d.ts" />
/// <reference path="./tools.d.ts" />

export declare function getPosthtmlBemLinter(options?: PosthtmlBemLinterOptions): PosthtmlBemLinter;

export declare function lintBem(params: LintBemParams): Ast;

export type {
	AsciiTreeOptions,
	Ast,
	CustomDataSet,
	CustomHtmlElement,
	LintBemParams,
	PosthtmlBemLinter,
	PosthtmlBemLinterOptions,
};
