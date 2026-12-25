import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { lintBem } from '../index.js';

describe('lintBem', () => {
	let previousExitCode: typeof process.exitCode;

	beforeEach(() => {
		previousExitCode = process.exitCode;
		process.exitCode = undefined;
	});

	afterEach(() => {
		process.exitCode = previousExitCode;
	});

	it('не находит проблем в валидной разметке', () => {
		const { nodes, warningCount } = lintBem({
			content: '<div class="block"><div class="block__elem"></div></div>',
			log: () => undefined,
			name: 'valid.html',
		});

		expect(warningCount).toBe(0);
		expect(process.exitCode).toBeUndefined();
		expect(nodes[0]?.nodes.length).toBeGreaterThan(0);
	});

	it('находит Element of element!', () => {
		const messages: string[] = [];
		const { warningCount } = lintBem({
			content: '<div class="block"><div class="block__elem__sub"></div></div>',
			log(...args: unknown[]) {
				messages.push(args.map(String).join(' '));
			},
			name: 'elem-of-elem.html',
		});

		expect(warningCount).toBe(1);
		expect(messages.join('\n')).toMatch(/Element of element!/);
		expect(process.exitCode).toBe(1);
	});

	it('находит Element outside its block!', () => {
		const messages: string[] = [];
		const { warningCount } = lintBem({
			content: '<div><div class="block__elem"></div></div>',
			log(...args: unknown[]) {
				messages.push(args.map(String).join(' '));
			},
			name: 'outside.html',
		});

		expect(warningCount).toBe(1);
		expect(messages.join('\n')).toMatch(/Element outside its block!/);
	});

	it('находит Element mixed with its block!', () => {
		const messages: string[] = [];
		const { warningCount } = lintBem({
			content: '<div class="block"><div class="block block__elem"></div></div>',
			log(...args: unknown[]) {
				messages.push(args.map(String).join(' '));
			},
			name: 'mixed.html',
		});

		expect(warningCount).toBe(1);
		expect(messages.join('\n')).toMatch(/Element mixed with its block!/);
	});

	it('находит Modifier without modifiable!', () => {
		const messages: string[] = [];
		const { warningCount } = lintBem({
			content: '<div><div class="block--mod"></div></div>',
			log(...args: unknown[]) {
				messages.push(args.map(String).join(' '));
			},
			name: 'modifier.html',
		});

		expect(warningCount).toBe(1);
		expect(messages.join('\n')).toMatch(/Modifier without modifiable!/);
	});

	it('находит Wrong element separator!', () => {
		const messages: string[] = [];
		const { warningCount } = lintBem({
			content: '<div><div class="block_elem"></div></div>',
			log(...args: unknown[]) {
				messages.push(args.map(String).join(' '));
			},
			name: 'separator.html',
		});

		expect(warningCount).toBe(1);
		expect(messages.join('\n')).toMatch(/Wrong element separator!/);
	});

	it('находит Wrong modifier value separator!', () => {
		const messages: string[] = [];
		const { warningCount } = lintBem({
			content: '<div><div class="block block--mod__bad"></div></div>',
			log(...args: unknown[]) {
				messages.push(args.map(String).join(' '));
			},
			name: 'modifier-separator.html',
		});

		expect(warningCount).toBe(1);
		expect(messages.join('\n')).toMatch(/Wrong modifier value separator!/);
	});

	it('пишет ровно одно сообщение через кастомный log', () => {
		const logged: unknown[][] = [];

		lintBem({
			content: '<div><div class="block--mod"></div></div>',
			log(...args: unknown[]) {
				logged.push(args);
			},
			name: 'custom-log.html',
		});

		expect(logged).toHaveLength(1);
		expect(logged[0]).toHaveLength(2);
	});

	it('подставляет имя файла в сообщение', () => {
		const messages: string[] = [];

		lintBem({
			content: '<div><div class="block--mod"></div></div>',
			log(...args: unknown[]) {
				messages.push(args.map(String).join(' '));
			},
			name: 'ignored.html',
		});

		expect(messages.join('\n')).toMatch(/ignored\.html/);
	});

	it('не переносит счётчик между прогонами', () => {
		const silent = () => {};
		const first = lintBem({
			content: '<div><div class="block--mod"></div><div class="block--other"></div></div>',
			log: silent,
			name: 'first.html',
		});
		const second = lintBem({
			content: '<div><div class="block--mod"></div></div>',
			log: silent,
			name: 'second.html',
		});

		expect(first.warningCount).toBe(2);
		expect(second.warningCount).toBe(1);
	});
});
