const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const app = readFileSync(path.join(__dirname, '../src/App.tsx'), 'utf8');
const reader = readFileSync(path.join(__dirname, '../src/components/ReaderView.tsx'), 'utf8');

test('o leitor apresenta o progresso global separadamente do progresso do capítulo', () => {
  assert.match(app, /<ReaderView[\s\S]*?totalProgressPct=\{totalProgressPct\}/);
  assert.match(reader, /totalProgressPct: number/);
  assert.match(reader, /<Progress value=\{pct\} slim label="Progresso deste capítulo"\s*\/>/);
  assert.match(reader, /<Progress value=\{totalProgressPct\} slim label="Progresso no livro"\s*\/>/);
  assert.match(reader, /<span>Progresso no livro<\/span>[\s\S]*?<span>\{totalProgressPct\}%<\/span>/);
});
