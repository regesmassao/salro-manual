'use strict';
/* Sentry v1.17.14: erro técnico limpo, sem dado pessoal nem valor.
   DSN público do projeto EU ligado; sem DSN válido fica desligado. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.join(__dirname, '..');
const ler = (p) => fs.readFileSync(path.join(raiz, p), 'utf8');

test('DSN: só endereço oficial de ingestão do Sentry liga', async () => {
  const { sentryDsnValido } = await import('../src/lib/sentry-privacy.mjs');
  assert.match(
    sentryDsnValido('https://abc123@o123.ingest.us.sentry.io/456'),
    /^https:\/\/abc123@o123\.ingest\.us\.sentry\.io\/456$/
  );
  assert.equal(sentryDsnValido(''), '');
  assert.equal(sentryDsnValido(undefined), '');
  assert.equal(sentryDsnValido('https://exemplo.com/456'), '');
  assert.equal(sentryDsnValido('http://abc@o123.ingest.sentry.io/456'), '');
});

test('evento: remove identidade, requisição, breadcrumbs, contexto e valores', async () => {
  const { limparEventoSentry } = await import('../src/lib/sentry-privacy.mjs');
  const evento = limparEventoSentry({
    user: { email: 'pessoa@exemplo.com', ip_address: '203.0.113.10' },
    request: { url: 'https://exemplo.com/?acesso=segredo', cookies: { a: 'b' } },
    breadcrumbs: [{ message: 'clicou em R$ 197,00' }],
    extra: { salario: '¥ 300000' },
    contexts: { device: { name: 'celular da pessoa' } },
    transaction: '/manual?email=pessoa@exemplo.com',
    tags: { app: 'salro-manual', versao: '1.17.14', email: 'pessoa@exemplo.com' },
    exception: {
      values: [{
        value: 'Falhou para pessoa@exemplo.com em https://exemplo.com/?token=abc pagando R$ 197,00 token=segredo',
        stacktrace: {
          frames: [{
            filename: 'https://exemplo.com/app.js?acesso=segredo',
            vars: { senha: 'segredo' },
            context_line: 'const valor = 197',
          }],
        },
      }],
    },
  });
  const texto = JSON.stringify(evento);
  assert.equal(evento.user, undefined);
  assert.equal(evento.request, undefined);
  assert.equal(evento.breadcrumbs, undefined);
  assert.equal(evento.extra, undefined);
  assert.equal(evento.contexts, undefined);
  assert.deepEqual(evento.tags, { app: 'salro-manual', versao: '1.17.14' });
  assert.doesNotMatch(texto, /pessoa@exemplo|197|segredo|203\.0\.113|celular da pessoa/);
});

test('configuração: coleta desligada, sem replay/tracing e CSP só ingestão', () => {
  const sentry = ler('src/lib/sentry.ts');
  for (const trecho of [
    'userInfo: false',
    'cookies: false',
    'httpHeaders: false',
    'httpBodies: []',
    'urlQueryParams: false',
    'stackFrameVariables: false',
    'frameContextLines: 0',
    'tracesSampleRate: 0',
    'maxBreadcrumbs: 0',
    'beforeBreadcrumb: () => null',
    'limparEventoSentry(event)',
  ]) assert.match(sentry, new RegExp(trecho.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(sentry, /import\('@sentry\/react'\)/);
  assert.doesNotMatch(sentry, /replayIntegration|browserTracingIntegration|setUser/);
  const html = ler('index.html');
  assert.match(html, /https:\/\/\*\.ingest\.sentry\.io/);
  assert.match(html, /https:\/\/\*\.ingest\.us\.sentry\.io/);
  assert.match(html, /https:\/\/\*\.ingest\.de\.sentry\.io/);
  assert.match(sentry, /ingest\.de\.sentry\.io\/4512697228066896/);
  assert.match(sentry, /VITE_SENTRY_DSN \|\| DSN_PADRAO/);
});

test('tela de falha simples e privacidade explicada ao cliente', () => {
  const main = ler('src/main.tsx');
  assert.match(main, /Algo travou por aqui/);
  assert.match(main, /Abrir o Manual de novo/);
  assert.match(main, /min-h-\[56px\]/);
  assert.match(ler('src/data/manual.ts'), /sem seu nome, e-mail, senha, progresso ou valores/);
  assert.match(ler('src/components/SecondaryViews.tsx'), /só o erro técnico e a versão/);
});

test('versão 1.17.14 e caches novos', () => {
  assert.equal(JSON.parse(ler('package.json')).version, '1.17.14');
  assert.match(ler('src/data/manual.ts'), /APP_VERSION = '1\.17\.14'/);
  assert.match(ler('public/sw.js'), /salro-manual-v2-0-10/);
  assert.match(ler('sw.js'), /salro-manual-v1-17-14/);
});
