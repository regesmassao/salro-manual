'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const fonte = fs.readFileSync(path.join(__dirname, '../src/components/AppChrome.tsx'), 'utf8');
const inicio = fonte.indexOf('export const AppFooter');
assert.notEqual(inicio, -1, 'AppFooter existe');
const footer = fonte.slice(inicio);

test('rodapé: empilha metadata e termos em mobile sem separador solto', () => {
  assert.match(footer, /flex-col items-center gap-y-2[^\"]*lg:flex-row/);
  assert.match(footer, /max-w-full leading-relaxed/);
  assert.match(footer, /whitespace-nowrap[^\"]*cursor-pointer/);
  assert.doesNotMatch(footer, /<span aria-hidden="true">·<\/span>/);
});
