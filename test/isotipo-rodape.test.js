'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ler = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

test('isotipo oficial no rodapé: S-árvore papel + faísca vermelha, sem marca antiga', () => {
  const mark = ler('src/lib/brand-mark.ts');
  assert.match(mark, /Isotipo oficial Salro \(S-árvore/);
  assert.match(mark, /#FFFCF5/);
  assert.match(mark, /#E60012/);
  assert.equal((mark.match(/data:image\/png;base64,/g) || []).length, 2);
  const brand = ler('src/components/BrandMark.tsx');
  assert.doesNotMatch(brand, /salro-mark-(light|navy)\.png/);
  const chrome = ler('src/components/AppChrome.tsx');
  const footer = chrome.slice(chrome.indexOf('export const AppFooter'));
  assert.match(footer, /<BrandMark tone="light" size="md" \/>/);
  assert.match(footer, /Valorizando cada momento\./);
  assert.doesNotMatch(footer, /✦/);
});

test('versão 1.17.15 e caches novos', () => {
  assert.equal(JSON.parse(ler('package.json')).version, '1.17.15');
  assert.match(ler('src/data/manual.ts'), /APP_VERSION = '1\.17\.15'/);
  assert.match(ler('public/sw.js'), /salro-manual-v2-0-11/);
  assert.match(ler('sw.js'), /salro-manual-v1-17-15/);
});
