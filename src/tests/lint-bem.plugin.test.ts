import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getPosthtmlBemLinter } from '../index.js';

import type { Node } from 'posthtml-render';

describe('getPosthtmlBemLinter', () => {
	let previousExitCode: typeof process.exitCode;

	beforeEach(() => {
		previousExitCode = process.exitCode;
		process.exitCode = undefined;
	});

	afterEach(() => {
		process.exitCode = previousExitCode;
	});

	it('возвращает дерево без изменений', async () => {
		const tree: Node[] = [
			{
				attrs: { class: 'block' },
				content: [{ attrs: { class: 'block__elem' }, content: [], tag: 'div' }],
				options: { from: 'page.html' },
				tag: 'div',
			},
		];
		const plugin = getPosthtmlBemLinter();

		await expect(plugin(tree)).resolves.toBe(tree);
		expect(process.exitCode).toBeUndefined();
	});

	it('берёт имя файла из options.from', async () => {
		const report = vi.spyOn(console, 'error').mockImplementation(() => {});
		const tree: Node[] = [
			{
				attrs: {},
				content: [{ attrs: { class: 'block--mod' }, content: [], tag: 'div' }],
				options: { from: 'from-tree.html' },
				tag: 'div',
			},
		];

		await getPosthtmlBemLinter()(tree);

		expect(report.mock.calls.flat().map(String).join(' ')).toMatch(/from-tree\.html/);
		expect(process.exitCode).toBe(1);

		report.mockRestore();
	});

	it('подставляет имя через getSourceName', async () => {
		const report = vi.spyOn(console, 'error').mockImplementation(() => {});
		const tree: Node[] = [
			{
				attrs: {},
				content: [{ attrs: { class: 'block--mod' }, content: [], tag: 'div' }],
				options: { from: 'raw.html' },
				tag: 'div',
			},
		];
		const plugin = getPosthtmlBemLinter({ getSourceName: (filename) => `custom:${filename}` });

		await plugin(tree);

		expect(report.mock.calls.flat().map(String).join(' ')).toMatch(/custom:raw\.html/);

		report.mockRestore();
	});

	it('пишет unknown, когда источник не назван', async () => {
		const report = vi.spyOn(console, 'error').mockImplementation(() => {});
		const tree: Node[] = [
			{
				attrs: {},
				content: [{ attrs: { class: 'block--mod' }, content: [], tag: 'div' }],
				tag: 'div',
			},
		];

		await getPosthtmlBemLinter()(tree);

		expect(report.mock.calls.flat().map(String).join(' ')).toMatch(/found in unknown/);

		report.mockRestore();
	});
});
