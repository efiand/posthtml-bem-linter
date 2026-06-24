/// <reference path="../types/index.d.ts" />

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';
import { getPosthtmlBemLinter, lintBem } from '../index.js';

describe('index/lintBem', () => {
	/** @type {typeof process.exitCode} */
	let previousExitCode;

	beforeEach(() => {
		previousExitCode = process.exitCode;
		process.exitCode = undefined;
	});

	afterEach(() => {
		process.exitCode = previousExitCode;
	});

	test('валидная BEM-разметка без предупреждений', () => {
		const { nodes, warningCount } = lintBem({
			content: '<div class="block"><div class="block__elem"></div></div>',
			log: () => {},
			name: 'valid.html',
		});

		assert.strictEqual(warningCount, 0);
		assert.strictEqual(process.exitCode, undefined);
		assert.ok(nodes[0]?.nodes.length);
	});

	test('Element of element!', () => {
		/** @type {string[]} */
		const messages = [];
		const { warningCount } = lintBem({
			content: '<div class="block"><div class="block__elem__sub"></div></div>',
			log: (/** @type {unknown[]} */ ...args) => {
				messages.push(args.map(String).join(' '));
			},
			name: 'elem-of-elem.html',
		});

		assert.strictEqual(warningCount, 1);
		assert.match(messages.join('\n'), /Element of element!/);
		assert.strictEqual(process.exitCode, 1);
	});

	test('Element outside its block!', () => {
		/** @type {string[]} */
		const messages = [];
		const { warningCount } = lintBem({
			content: '<div><div class="block__elem"></div></div>',
			log: (/** @type {unknown[]} */ ...args) => {
				messages.push(args.map(String).join(' '));
			},
			name: 'outside.html',
		});

		assert.strictEqual(warningCount, 1);
		assert.match(messages.join('\n'), /Element outside its block!/);
	});

	test('Element mixed with its block!', () => {
		/** @type {string[]} */
		const messages = [];
		const { warningCount } = lintBem({
			content: '<div class="block"><div class="block block__elem"></div></div>',
			log: (/** @type {unknown[]} */ ...args) => {
				messages.push(args.map(String).join(' '));
			},
			name: 'mixed.html',
		});

		assert.strictEqual(warningCount, 1);
		assert.match(messages.join('\n'), /Element mixed with its block!/);
	});

	test('Modifier without modifiable!', () => {
		/** @type {string[]} */
		const messages = [];
		const { warningCount } = lintBem({
			content: '<div><div class="block--mod"></div></div>',
			log: (/** @type {unknown[]} */ ...args) => {
				messages.push(args.map(String).join(' '));
			},
			name: 'modifier.html',
		});

		assert.strictEqual(warningCount, 1);
		assert.match(messages.join('\n'), /Modifier without modifiable!/);
	});

	test('Wrong element separator!', () => {
		/** @type {string[]} */
		const messages = [];
		const { warningCount } = lintBem({
			content: '<div><div class="block_elem"></div></div>',
			log: (/** @type {unknown[]} */ ...args) => {
				messages.push(args.map(String).join(' '));
			},
			name: 'separator.html',
		});

		assert.strictEqual(warningCount, 1);
		assert.match(messages.join('\n'), /Wrong element separator!/);
	});

	test('Wrong modifier value separator!', () => {
		/** @type {string[]} */
		const messages = [];
		const { warningCount } = lintBem({
			content: '<div><div class="block block--mod__bad"></div></div>',
			log: (/** @type {unknown[]} */ ...args) => {
				messages.push(args.map(String).join(' '));
			},
			name: 'modifier-separator.html',
		});

		assert.strictEqual(warningCount, 1);
		assert.match(messages.join('\n'), /Wrong modifier value separator!/);
	});

	test('кастомный log перехватывает вывод', () => {
		/** @type {unknown[][]} */
		const logged = [];
		lintBem({
			content: '<div><div class="block--mod"></div></div>',
			log: (/** @type {unknown[]} */ ...args) => {
				logged.push(args);
			},
			name: 'custom-log.html',
		});

		assert.strictEqual(logged.length, 1);
		assert.strictEqual(logged[0]?.length, 2);
	});

	test('имя файла попадает в сообщение линтера', () => {
		/** @type {string[]} */
		const messages = [];
		lintBem({
			content: '<div><div class="block--mod"></div></div>',
			log: (/** @type {unknown[]} */ ...args) => {
				messages.push(args.map(String).join(' '));
			},
			name: 'ignored.html',
		});

		assert.match(messages.join('\n'), /ignored\.html/);
	});
});

describe('index/getPosthtmlBemLinter', () => {
	/** @type {typeof process.exitCode} */
	let previousExitCode;

	beforeEach(() => {
		previousExitCode = process.exitCode;
		process.exitCode = undefined;
	});

	afterEach(() => {
		process.exitCode = previousExitCode;
	});

	test('плагин возвращает tree без изменений', async () => {
		const tree = [
			{
				attrs: { class: 'block' },
				content: [{ attrs: { class: 'block__elem' }, content: [], tag: 'div' }],
				options: { from: 'page.html' },
				tag: 'div',
			},
		];
		const plugin = getPosthtmlBemLinter();
		const result = await plugin(tree);

		assert.strictEqual(result, tree);
	});

	test('getSourceName в плагине подставляет имя файла', async () => {
		/** @type {string[]} */
		const messages = [];
		const originalError = console.error;

		console.error = (...args) => {
			messages.push(args.map(String).join(' '));
		};

		try {
			const tree = [
				{
					attrs: {},
					content: [{ attrs: { class: 'block--mod' }, content: [], tag: 'div' }],
					options: { from: 'raw.html' },
					tag: 'div',
				},
			];
			const plugin = getPosthtmlBemLinter({
				getSourceName: (/** @type {string} */ filename) => `custom:${filename}`,
			});

			await plugin(tree);
		} finally {
			console.error = originalError;
		}

		assert.match(messages.join('\n'), /custom:raw\.html/);
	});
});
