'use strict';
/* Sessão memorizada (#36): login só primeira vez no ícone.
   Token revogável no localStorage, senha nunca guardada, conta
   conectada não mostra formulário de login de novo. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.join(__dirname, '..');
const ler = (p) => fs.readFileSync(path.join(raiz, p), 'utf8');

test('sessão salva em localStorage e pede armazenamento persistente', () => {
  const s = ler('src/lib/salro.ts');
  assert.match(s, /LS_CONTA = 'sm-conta'/);
  assert.match(s, /localStorage\.setItem\(LS_CONTA, JSON\.stringify\(session\)\)/);
  assert.match(s, /navigator\.storage\.persist\(\)/);
  assert.match(s, /parsed\.token\.length >= 20/);
  assert.doesNotMatch(s, /localStorage\.setItem\([^)]*senha/i);
});

test('conta conectada não mostra formulário de login', () => {
  const d = ler('src/components/DrawersAndModals.tsx');
  assert.match(d, /Você já está conectado neste aparelho/);
  assert.match(d, /não precisa\s+entrar de novo ao abrir pelo ícone/);
  assert.match(d, /\{!account && \(/);
  assert.match(d, /Sair da conta neste celular/);
});

test('iPhone pode guardar senha (autocomplete) sem app guardar', () => {
  const d = ler('src/components/DrawersAndModals.tsx');
  assert.match(d, /id="conta-senha"[\s\S]*?autoComplete="current-password"/);
  assert.match(d, /id="conta-senha-nova"[\s\S]*?autoComplete="new-password"/);
  const i = ler('src/components/ui/input.tsx');
  assert.match(i, /type=\{show \? 'text' : 'password'\}/);
});

test('versão 1.17.14 consistente', () => {
  assert.equal(JSON.parse(ler('package.json')).version, '1.17.14');
  assert.match(ler('src/data/manual.ts'), /APP_VERSION = '1\.17\.14'/);
  assert.match(ler('public/sw.js'), /salro-manual-v2-0-10/);
});
