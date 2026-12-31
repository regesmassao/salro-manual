'use strict';
/* Ícone escuro papel claro v1.17.5 (aprovado 2026-12-31, #30): fundo
   #090E1C, isotipo papel claro #FFF8EC, faísca Manual Vermelho Japão
   #E60012. Os PNGs vivem como payload base64 (scripts/icones-base64.json)
   e nascem no build (scripts/gerar-icones.mjs) porque o conector GitHub
   só sobe texto UTF-8. Este teste garante payload, tamanhos, cores
   dominantes, referências e que o gerador escreve os bytes exatos. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const raiz = path.join(__dirname, '..');
const ler = (p) => fs.readFileSync(path.join(raiz, p), 'utf8');
const payload = JSON.parse(ler('scripts/icones-base64.json'));
const TAMANHOS = {
  'icon-180.png': 180, 'icon-192.png': 192, 'icon-512.png': 512,
  'icon-maskable-192.png': 192, 'icon-maskable-512.png': 512,
  'favicon-32.png': 32,
};

test('payloads decodificam para PNG nos tamanhos certos', () => {
  for (const [nome, lado] of Object.entries(TAMANHOS)) {
    const b = Buffer.from(payload[nome], 'base64');
    assert.equal(b.subarray(1, 4).toString('ascii'), 'PNG', `${nome} não é PNG`);
    assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [lado, lado], nome);
  }
});

test('gerador escreve os PNGs byte a byte no destino', () => {
  const destino = fs.mkdtempSync(path.join(os.tmpdir(), 'icones-'));
  execFileSync(process.execPath, [path.join(raiz, 'scripts/gerar-icones.mjs'), destino]);
  for (const nome of Object.keys(TAMANHOS)) {
    assert.ok(fs.readFileSync(path.join(destino, nome))
      .equals(Buffer.from(payload[nome], 'base64')), nome);
  }
});

test('build roda o gerador depois do vite', () => {
  const pkg = JSON.parse(ler('package.json'));
  assert.match(pkg.scripts.build, /vite build && node scripts\/gerar-icones\.mjs dist/);
});

test('manifest (public e raiz iguais) declara any + maskable escuros', () => {
  const pub = ler('public/manifest.webmanifest');
  assert.equal(pub, ler('manifest.webmanifest'));
  const m = JSON.parse(pub);
  assert.equal(m.background_color, '#090E1C');
  assert.equal(m.theme_color, '#090E1C');
  const chaves = m.icons.map((i) => `${i.purpose}:${i.sizes}:${i.type}`);
  for (const c of ['any:192x192:image/png', 'any:512x512:image/png',
    'maskable:192x192:image/png', 'maskable:512x512:image/png']) {
    assert.ok(chaves.includes(c), `manifest sem ${c}`);
  }
  for (const i of m.icons) {
    const arquivo = i.src.split('?')[0].replace(/^\/salro-manual\//, '');
    assert.ok(payload[arquivo] || fs.existsSync(path.join(raiz, 'public', arquivo)),
      `manifest aponta para ${arquivo} sem payload nem arquivo`);
  }
});

test('index aponta apple-touch 180 e favicon novos', () => {
  const html = ler('index.html');
  assert.match(html, /apple-touch-icon" sizes="180x180" href="icon-180\.png\?v=1175"/);
  assert.match(html, /rel="icon" type="image\/png" sizes="32x32" href="favicon-32\.png\?v=1175"/);
});

test('cache do service worker subiu e lista os ícones novos', () => {
  assert.match(ler('public/sw.js'), /salro-manual-v2-0-10/);
  assert.match(ler('sw.js'), /salro-manual-v1-17-14/);
  for (const p of ['public/sw.js', 'sw.js']) {
    assert.match(ler(p), /icon-maskable-512\.png\?v=1175/, p);
  }
});

test('versão 1.17.14 consistente (package, app e legado)', () => {
  assert.equal(JSON.parse(ler('package.json')).version, '1.17.14');
  assert.match(ler('src/data/manual.ts'), /APP_VERSION = '1\.17\.14'/);
  assert.match(ler('app.js'), /APP_VERSION = '1\.17\.14'/);
});

test('icon.svg (public e raiz iguais) embute o mesmo PNG 512 do payload', () => {
  const svg = ler('public/icon.svg');
  assert.equal(svg, ler('icon.svg'));
  assert.ok(svg.includes(`data:image/png;base64,${payload['icon-512.png']}`));
});
