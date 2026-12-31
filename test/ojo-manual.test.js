'use strict';
/* OJO v1.17.9: hero benefício gigante, papel #FFF8EC, acento Manual
   #E60012 só em detalhe (nunca valor/texto longo), atalhos/dobras,
   zero função removida. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const home = read('src/components/HomeView.tsx');
const css = read('src/index.css');

test('hero gigante abre pela cabeça do usuário: Etapa 1 primeiro', () => {
  assert.match(home, /Como faço sem errar\?/);
  assert.match(home, /text-\[2\.625rem\]/);
  assert.match(home, /Comece pela Etapa 1: quais documentos eu junto primeiro\?/);
  assert.ok(home.indexOf('Como faço sem errar?') < home.indexOf('Atalhos do Manual'));
});

test('papel claro #FFF8EC + fonte maior; acento não pinta preço', () => {
  assert.match(css, /--background: #FFF8EC/);
  assert.match(css, /html\[data-font-size="normal"\] \{\s*font-size: 17px/);
  const locked = read('src/components/LockedAccessDialog.tsx');
  assert.match(locked, /text-2xl font-bold text-\[#091835\]">R\$ 197,00/);
  assert.doesNotMatch(locked, /text-\[#E60012\][^<]*R\$/);
});

test('atalhos grandes e dobras, zero função removida do Início', () => {
  for (const label of ['Etapa 1 — documentos', 'Diagnóstico', 'Capítulos', 'Busca pelo problema', 'Glossário'])
    assert.ok(home.includes(label), 'atalho sumiu: ' + label);
  assert.match(home, /min-h-\[92px\]/);
  assert.equal((home.match(/<details/g) || []).length, 2);
  for (const keep of ['onStartDiag', 'onSelectEtapaPath', 'onOpenEtapaList', 'onSearchSubmit', 'onOpenProblema', 'onOpenSupport', 'onOpenAccount', 'ManualPriceSummary', 'totalProgressPct'])
    assert.ok(home.includes(keep), 'função removida: ' + keep);
});

test('versão e caches da mesma versão; manifest absoluto intacto', () => {
  assert.match(read('package.json'), /"version": "1\.17\.9"/);
  assert.match(read('src/data/manual.ts'), /APP_VERSION = '1\.17\.9'/);
  assert.match(read('public/sw.js'), /salro-manual-v2-0-5/);
  assert.match(read('index.html'), /href="\/salro-manual\/manifest\.webmanifest"/);
  assert.match(read('public/manifest.webmanifest'), /"start_url": "\/salro-manual\/"/);
});

test('v1.17.9 sem creme/bege: papel claro, marinho, dourado pouco, vermelho detalhe', () => {
  for (const creme of ['#FBE5BF', '#F6ECD8', '#E3D9C4']) {
    assert.ok(!css.includes(creme), 'creme/bege voltou no CSS: ' + creme);
    assert.ok(!home.includes(creme), 'creme/bege voltou no Início: ' + creme);
  }
  assert.match(css, /--color-paper: #FFF8EC/);
  assert.match(css, /--color-navy: #091835/);
  assert.match(css, /--color-gold: #C9A227/);
  assert.match(css, /--color-crimson: #E60012/);
  assert.match(css, /--secondary: #EEF3FA/);
  assert.match(css, /--border: #D9E2F0/);
});
