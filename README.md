# posthtml-bem-linter[ ![npm version](https://img.shields.io/npm/v/posthtml-bem-linter.svg)](https://www.npmjs.com/package/posthtml-bem-linter)

Pure agnostic function and posthtml plugin for linting a bem html. Fork of [gulp-html-bemlinter](https://www.npmjs.com/package/gulp-html-bemlinter), enriched by returning warnongs count and AST.

## Usage

First, install `posthtml-bem-linter` as a development dependency:

```bash
npm i --DE posthtml-bem-linter
```

Then, add it to your `posthtml.config.js`:

```js
import { getPosthtmlBemLinter } from "posthtml-bem-linter";

export default {
	plugins: [
		getPosthtmlBemLinter({
			getSourceName: (filename) => filename
		})
	]
};
```

Or use function `lintBem` in pure Node:

```js
import { lintBem } from "posthtml-bem-linter";

const { nodes, warningCount } = lintBem({ content, name });
```
