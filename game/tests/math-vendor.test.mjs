import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('the math editor ships the same DOMPurify module that npm audits', async () => {
 const installed = await readFile(new URL(import.meta.resolve('dompurify')));
 const shipped = await readFile(new URL('../dist/vendor/dompurify/purify.es.mjs', import.meta.url));
 assert.ok(shipped.equals(installed), 'Refresh dist/vendor/dompurify/purify.es.mjs from the installed package after upgrading DOMPurify');
});
