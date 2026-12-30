'use strict';
/* Overwell modelado 2026-12-30: barras honestas, marcos sem promessa,
   preço/garantia cedo só p/ caminho viável. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'); const path = require('node:path');
const raiz = path.join(__dirname, '..');
const dados = fs.readFileSync(path.join(raiz, 'src/data/diagnostico.ts'), 'utf8');
const tela = fs.readFileSync(path.join(raiz, 'src/components/DiagnosticoView.tsx'), 'utf8');
test('barras derivam das respostas, sem nota fabricada', () => {
  assert.match(dados, /diagProntidao/);
  assert.match(tela, /Não é nota oficial nem promessa de visto/);
  assert.doesNotMatch(dados + tela, /28 dias|100 mil|depoimento/i);
});
test('marcos sem promessa de aprovação', () => {
  assert.match(tela, /não data de aprovação/);
  assert.match(dados, /DIAG_MARCOS/);
});
test('preço e garantia cedo, só caminho viável (cl)', () => {
  assert.match(tela, /\{cl && \([\s\S]*R\$ 197 para os primeiros 100/);
  assert.match(tela, /garantia de 7 dias/);
  assert.match(tela, /antes de qualquer cadastro/);
});
