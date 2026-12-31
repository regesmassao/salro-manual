'use strict';
/* Entrar com Google v1.17.11: opção extra abaixo do link no e-mail
   (principal). Só aparece com enabled + clientId do servidor; botão
   oficial GIS; credential vai ao servidor e a sessão segue sm-conta. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.join(__dirname, '..');
const ler = (p) => fs.readFileSync(path.join(raiz, p), 'utf8');

test('config: só enabled + clientId Google válido libera o botão', async () => {
  const { clientIdGoogleValido } = await import('../src/lib/google-login.mjs');
  const valido = '1234567890-abc.apps.googleusercontent.com';
  assert.equal(clientIdGoogleValido({ enabled: true, clientId: valido }), valido);
  assert.equal(clientIdGoogleValido({ enabled: false, clientId: valido }), '');
  assert.equal(clientIdGoogleValido({ enabled: true }), '');
  assert.equal(clientIdGoogleValido({ enabled: true, clientId: '' }), '');
  assert.equal(clientIdGoogleValido({ enabled: true, clientId: 'inventado' }), '');
  assert.equal(clientIdGoogleValido(null), '');
  assert.equal(clientIdGoogleValido({ erro: 'Não encontrado.' }), '');
});

test('sessão e liberados da resposta do servidor', async () => {
  const { sessaoDaRespostaGoogle, manualLiberado, liberadosDaResposta } =
    await import('../src/lib/google-login.mjs');
  const s = sessaoDaRespostaGoogle({
    token: 't'.repeat(32),
    email: 'Pessoa@Exemplo.com',
    liberados: ['manual', 'recibos'],
  });
  assert.equal(s.email, 'pessoa@exemplo.com');
  assert.deepEqual(s.liberados, ['manual', 'recibos']);
  assert.equal(manualLiberado(s.liberados), true);
  assert.equal(manualLiberado(['recibos']), false);
  assert.equal(manualLiberado(undefined), false);
  assert.deepEqual(liberadosDaResposta({ produtos: ['combo'] }), ['combo']);
  assert.equal(sessaoDaRespostaGoogle({ token: 'curto', email: 'a@b.com' }), null);
  assert.equal(sessaoDaRespostaGoogle({ token: 't'.repeat(32) }), null);
});

test('erros em pt-BR claro, sem ecoar segredo', async () => {
  const { mensagemErroGoogle } = await import('../src/lib/google-login.mjs');
  assert.match(mensagemErroGoogle(401, ''), /Google não confirmou/);
  assert.match(mensagemErroGoogle(403, ''), /mesmo e-mail da compra/);
  assert.match(mensagemErroGoogle(404, ''), /não está disponível agora/);
  assert.match(mensagemErroGoogle(404, ''), /Receber link de entrada no e-mail/);
  assert.match(mensagemErroGoogle(429, ''), /Espere um minutinho/);
  assert.match(mensagemErroGoogle(0, ''), /Confira sua internet/);
  assert.doesNotMatch(
    mensagemErroGoogle(401, 'credential eyJhbGciOiJIUzI1NiJ9 segredo'),
    /eyJ|segredo/
  );
});

test('tela: link principal primeiro, Google extra depois, toque >= 56px', () => {
  const d = ler('src/components/DrawersAndModals.tsx');
  const iLink = d.indexOf('Receber link de entrada no e-mail');
  const iGoogle = d.indexOf('<GoogleEntrar');
  const iSenha = d.indexOf('Outra opção: criar conta ou entrar com senha');
  assert.ok(iLink > -1 && iGoogle > iLink, 'Google não pode passar na frente do link');
  assert.ok(iSenha > iGoogle, 'senha continua depois');
  assert.match(d, /min-h-\[56px\][^>]*>\s*\{linkBusy/);
  const g = ler('src/components/GoogleEntrar.tsx');
  assert.match(g, /min-h-\[56px\]/);
  assert.match(g, /Entrar com Google/);
  assert.match(g, /mesmo e-mail da compra/);
  assert.match(g, /e-mail diferente, o acesso pago não abre/);
  assert.match(g, /bg-\[#FFFCF5\]/);
  assert.match(g, /text-\[#091835\]/);
  assert.match(g, /border-l-\[#E60012\]/);
});

test('GIS oficial, config antes do botão, credential só ao servidor', () => {
  const g = ler('src/components/GoogleEntrar.tsx');
  assert.match(g, /contaApi\('\/conta\/google\/config', 'GET'\)/);
  assert.match(g, /if \(!clientId\) return null;/);
  assert.match(g, /https:\/\/accounts\.google\.com\/gsi\/client/);
  assert.match(g, /renderButton\(holder/);
  assert.match(g, /size: 'large'/);
  assert.match(g, /text: 'signin_with'/);
  assert.match(g, /locale: 'pt-BR'/);
  assert.match(g, /contaApi\('\/conta\/google', 'POST', \{ credential \}\)/);
  assert.doesNotMatch(g, /console\./);
  assert.doesNotMatch(g, /localStorage/);
  assert.doesNotMatch(g, /\.apps\.googleusercontent\.com/);
  const salro = ler('src/lib/salro.ts');
  assert.match(salro, /'\/conta\/google',/);
  assert.match(salro, /'\/conta\/google\/config',/);
  assert.match(salro, /LS_CONTA = 'sm-conta'/);
  const app = ler('src/App.tsx');
  assert.match(app, /onLoggedIn=\{\(session, msg, liberados\)/);
  assert.match(app, /saveAccount\(session\)/);
  assert.match(app, /manualLiberado\(liberados\)/);
  assert.match(app, /liberadosDaResposta\(eu\)/);
});

test('CSP libera só o GIS oficial; ajuda no app atualizada', () => {
  const html = ler('index.html');
  assert.match(html, /script-src 'self' https:\/\/accounts\.google\.com\/gsi\/client/);
  assert.match(html, /frame-src https:\/\/accounts\.google\.com\/gsi\//);
  assert.match(html, /connect-src[^;]*https:\/\/accounts\.google\.com\/gsi\//);
  assert.match(html, /style-src[^;]*https:\/\/accounts\.google\.com\/gsi\/style/);
  assert.match(html, /content="#FFFCF5"/);
  const ajuda = ler('src/components/SecondaryViews.tsx');
  assert.match(ajuda, /Entrar com Google/);
  assert.match(ajuda, /mesmo e-mail da compra/);
  assert.match(ajuda, /acesso pago não abre/);
  assert.match(ajuda, /caminho principal é o link no e-mail da compra/);
});

test('versão 1.17.14 e caches novos; palavra interna fora da tela', () => {
  assert.equal(JSON.parse(ler('package.json')).version, '1.17.14');
  assert.match(ler('src/data/manual.ts'), /APP_VERSION = '1\.17\.14'/);
  assert.match(ler('public/sw.js'), /salro-manual-v2-0-10/);
  assert.match(ler('sw.js'), /salro-manual-v1-17-14/);
  for (const f of [
    'src/components/GoogleEntrar.tsx',
    'src/components/DrawersAndModals.tsx',
    'src/components/SecondaryViews.tsx',
  ]) {
    assert.doesNotMatch(ler(f), /antiburro/i, f);
  }
});
