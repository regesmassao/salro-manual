'use strict';
/* Senha nunca visível por padrão (auditoria 2026-12-31): type=password,
   autocomplete padrão off (login current/new-password p/ Senhas do iPhone), olho rotulado mostrar/ocultar e nenhum console.*
   logando segredo. Rodar: node --test test/chave-secreta.test.js */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.join(__dirname, '..');
const ler = (p) => fs.readFileSync(path.join(raiz, p), 'utf8');

test('SecretInput nasce mascarado, autocomplete padrão off (login current/new-password p/ Senhas do iPhone), olho rotulado', () => {
  const c = ler('src/components/ui/input.tsx');
  assert.match(c, /export function SecretInput/);
  assert.match(c, /useState\(false\)/);
  assert.match(c, /type=\{show \? 'text' : 'password'\}/);
  assert.match(c, /autoComplete=\{props\.autoComplete \|\| 'off'\}/);
  assert.match(c, /aria-pressed=\{show\}/);
  assert.match(c, /aria-label=\{`\$\{show \? 'Ocultar' : 'Mostrar'\} \$\{label\}`\}/);
  assert.match(c, /visibilitychange/);
  assert.doesNotMatch(c, /console\./);
});

test('senha de login e senha nova usam SecretInput rotulado', () => {
  const d = ler('src/components/DrawersAndModals.tsx');
  assert.match(d, /<SecretInput\s+id="conta-senha"\s+label="senha"/);
  assert.match(d, /<SecretInput\s+id="conta-senha-nova"\s+label="senha nova"/);
  assert.match(d, /autoComplete="current-password"/);
  assert.match(d, /autoComplete="new-password"/);
  assert.match(d, /autoComplete="off"\s+aria-label="Código de 6 números"/);
});

test('nenhum console.* em produção (segredo nunca logado)', () => {
  const arquivos = [];
  (function anda(dir) {
    for (const nome of fs.readdirSync(dir)) {
      const p = path.join(dir, nome);
      if (fs.statSync(p).isDirectory()) anda(p);
      else if (/\.(ts|tsx|js)$/.test(nome)) arquivos.push(p);
    }
  })(path.join(raiz, 'src'));
  for (const p of arquivos) {
    assert.doesNotMatch(fs.readFileSync(p, 'utf8'), /console\.(log|debug|info|warn|error)\s*\(/, path.relative(raiz, p));
  }
});

test('versão 1.17.14 e caches novos', () => {
  assert.equal(JSON.parse(ler('package.json')).version, '1.17.14');
  assert.match(ler('src/data/manual.ts'), /APP_VERSION = '1\.17\.14'/);
  assert.match(ler('app.js'), /APP_VERSION = '1\.17\.14'/);
  assert.match(ler('public/sw.js'), /salro-manual-v2-0-10/);
  assert.match(ler('sw.js'), /salro-manual-v1-17-14/);
});
