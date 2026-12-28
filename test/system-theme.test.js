const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const css = readFileSync(path.join(__dirname, '../src/index.css'), 'utf8');
const html = readFileSync(path.join(__dirname, '../index.html'), 'utf8');

test('tema escuro segue automaticamente prefers-color-scheme e adapta superfícies e leitura', () => {
  assert.match(css, /@media\s*\(prefers-color-scheme:\s*dark\)/);
  assert.match(css, /color-scheme:\s*dark/);
  assert.match(css, /\[class~="bg-white"\]/);
  assert.match(css, /\.reader-prose\s*\{/);
  assert.match(css, /input::placeholder/);
});

test('Safari e a app instalada recebem theme-color para ambos os modos', () => {
  assert.match(html, /name="color-scheme"\s+content="light dark"/);
  assert.match(html, /name="theme-color"\s+media="\(prefers-color-scheme: light\)"/);
  assert.match(html, /name="theme-color"\s+media="\(prefers-color-scheme: dark\)"/);
});
