#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPackage } from '@mote-js/conventions/rolldown';

const EXTERNAL = ['node-html-parser', 'posthtml-render'];

const packageRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// Амбиентные декларации `src/vendor/*.d.ts`: `tsc` их не эмитит, поэтому сборка копирует их в `dist/vendor/`.
const VENDOR_TYPES = fs
	.readdirSync(path.join(packageRoot, 'src', 'vendor'))
	.filter((name) => name.endsWith('.d.ts'))
	.map((name) => path.join(packageRoot, 'src', 'vendor', name));

try {
	// Единственный вход пакета: `lintBem` и PostHTML-плагин собираются в один бандл,
	// декларации рядом делает `tsc`, а амбиентные типы переносит `copyTypes`.
	await buildPackage({
		copyTypes: VENDOR_TYPES,
		entry: path.join(packageRoot, 'src', 'index.ts'),
		external: EXTERNAL,
		outFile: path.join(packageRoot, 'dist', 'index.js'),
		packageRoot,
		tscProject: 'tsconfig.build.json',
	});
} catch (cause) {
	console.error(cause instanceof Error ? cause.message : String(cause));
	process.exit(1);
}
