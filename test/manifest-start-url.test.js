const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ler = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

test('manifest start_url/scope/icones absolutos /salro-manual/ (atalho sem 404)', () => {
  assert.equal(ler('public/manifest.webmanifest'), ler('manifest.webmanifest'));
  const m = JSON.parse(ler('manifest.webmanifest'));
  assert.equal(m.start_url, '/salro-manual/');
  assert.equal(m.scope, '/salro-manual/');
  for (const ic of m.icons) assert.match(ic.src, /^\/salro-manual\/icon/);
  assert.match(ler('index.html'), /rel="manifest" href="\/salro-manual\/manifest\.webmanifest"/);
});
