'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ler = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

test('rodapé padronizado: isotipo sozinho, frase, versão e suporte reutilizando o in-app', () => {
  const chrome = ler('src/components/AppChrome.tsx');
  const footer = chrome.slice(chrome.indexOf('export const AppFooter'));
  // Isotipo sozinho: sem nome Salro escrito ao lado no rodapé
  assert.match(footer, /<BrandMark tone="light" size="md" \/>/);
  assert.doesNotMatch(footer, />\s*Salro\s*</);
  assert.match(footer, /Valorizando cada momento\./);
  // Isotipo NO MEIO: coluna centrada, texto centrado, marca 56px (h-14)
  assert.match(footer, /text-center/);
  assert.match(footer, /flex flex-col items-center/);
  assert.match(ler('src/components/BrandMark.tsx'), /md: 'h-14 w-auto'/);
  assert.match(footer, /\{versionText\}/);
  // Link de suporte legível e tocável (44px), com retorno visual do toque
  assert.match(footer, /onOpenSupport/);
  assert.match(footer, /Falar com o suporte/);
  assert.match(footer, /min-h-\[44px\][^"]*underline[^"]*active:bg-white\/20/);
  assert.match(footer, /Termos e privacidade/);
  // Reutiliza o suporte in-app existente: mesmo estado que abre o SupportSheet
  const app = ler('src/App.tsx');
  assert.match(app, /onOpenSupport=\{\(\) => setSupportOpen\(true\)\}/);
  assert.match(app, /<SupportSheet\s+open=\{supportOpen\}/);
  // Ajuda no app (manual) atualizada na mesma versão
  assert.match(ler('src/components/SecondaryViews.tsx'), /“Falar com o suporte” no rodapé/);
});

test('versão 1.17.14 e caches novos', () => {
  assert.equal(JSON.parse(ler('package.json')).version, '1.17.14');
  assert.match(ler('src/data/manual.ts'), /APP_VERSION = '1\.17\.14'/);
  assert.match(ler('app.js'), /APP_VERSION = '1\.17\.14'/);
  assert.match(ler('public/sw.js'), /salro-manual-v2-0-10/);
  assert.match(ler('sw.js'), /salro-manual-v1-17-14/);
});
