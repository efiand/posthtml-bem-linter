import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { lintBem } from '../index.js';

/** Собирает вывод `lintBem` в одну строку. */
function collectReport(content: string, name = 'page.html'): string {
	const chunks: string[] = [];

	lintBem({
		content,
		log(...args: unknown[]) {
			chunks.push(args.map(String).join(' '));
		},
		name,
	});

	return chunks.join('\n');
}

describe('ascii-tree', () => {
	let previousExitCode: typeof process.exitCode;

	beforeEach(() => {
		previousExitCode = process.exitCode;
		process.exitCode = undefined;
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		process.exitCode = previousExitCode;
	});

	it('рисует ветку для детей и лист для последнего', () => {
		const report = collectReport('<div><div class="a"></div><div class="block--mod"></div></div>');
		const lines = report.split('\n');

		expect(lines.some((line) => line.includes('├─ '))).toBe(true);
		expect(lines.some((line) => line.includes('└─ '))).toBe(true);
		expect(lines.at(-1) ?? '').toContain('found in');
	});

	it('метит узел крестом и именем правила', () => {
		const report = collectReport('<div><div class="block_elem"></div></div>');

		expect(report).toMatch(/❌.*Wrong element separator!/u);
	});

	it('красит вывод и не трогает окружение', () => {
		const colorEnv = process.env.FORCE_COLOR;
		// Окраска явная, поэтому `NO_COLOR` её не снимает: так отчёт выглядел и в `1.0.0`, где
		// `FORCE_COLOR` выставлялся в окружении процесса.
		vi.stubEnv('NO_COLOR', '1');
		const report = collectReport('<div><div class="block--mod"></div></div>');

		expect(report).toContain('\u001B[');
		expect(process.env.FORCE_COLOR).toBe(colorEnv);
	});

	it('кладёт число проблем в корень дерева', () => {
		const { nodes, warningCount } = lintBem({
			content: '<div><div class="block--mod"></div><div class="other--mod"></div></div>',
			log: () => undefined,
			name: 'counts.html',
		});

		expect(warningCount).toBe(2);
		expect(nodes[0]?.warningCount).toBe(2);
	});
});
