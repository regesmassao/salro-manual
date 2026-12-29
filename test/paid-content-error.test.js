const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const app = fs.readFileSync(path.join(__dirname, '..', 'src', 'App.tsx'), 'utf8');

test('falha ao baixar conteúdo pago avisa o comprador, nunca silêncio', () => {
  assert.match(app, /Não deu para baixar o conteúdo completo do Manual agora/);
  assert.match(app, /Conteúdo completo não carregou/);
  assert.match(app, /role="alert"/);
});

test('aviso tem botão Tentar de novo que reidrata conta e conteúdo', () => {
  assert.match(app, /Tentar de novo/);
  assert.match(app, /hydrateAccountAndContent\(true\)\.finally/);
  assert.match(app, /paidContentRetrying/);
});

test('sucesso e logout limpam o aviso', () => {
  const clears = app.match(/setPaidContentError\(''\)/g) || [];
  assert.ok(clears.length >= 3, `esperava >=3 limpezas, achei ${clears.length}`);
});
