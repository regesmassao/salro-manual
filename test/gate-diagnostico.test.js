'use strict';
/* Mutation histórica (2026-12-24): regras que já quebraram ou que
   protegem dinheiro/acesso — gate de capítulo pago, Etapa 1 grátis,
   link mágico, destrave que não viaja na sync, URL segura do
   diagnóstico e as fronteiras do diagnóstico (idade/geração).
   Rodar: node --test test/gate-diagnostico.test.js (sem dependência) */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');
const ler = (p) => fs.readFileSync(path.join(raiz, p), 'utf8');
const fonte = ler('app.js');
const book = JSON.parse(ler('content/book.json'));

/* Extrai uma função real do app.js (chaves balanceadas) e roda num
   contexto controlado — mesmo padrão da suite mínima do site. */
function funcao(nome, contexto) {
  let i = fonte.indexOf('async function ' + nome + '(');
  if (i === -1) i = fonte.indexOf('function ' + nome + '(');
  assert.notEqual(i, -1, nome + ' não encontrada no app.js');
  const ini = fonte.indexOf('{', i);
  let prof = 0;
  for (let j = ini; j < fonte.length; j++) {
    if (fonte[j] === '{') prof++;
    else if (fonte[j] === '}' && --prof === 0) {
      return vm.runInNewContext('(' + fonte.slice(i, j + 1) + ')', contexto || {});
    }
  }
  throw new Error(nome + ': sem fechamento');
}
const FREE_CHECKLIST = (fonte.match(/const FREE_CHECKLIST = '([^']+)'/) || [])[1];

/* ---------- conteúdo público x pago ---------- */
test('gate: só o capítulo 1 é grátis e pago não está no arquivo público', () => {
  assert.equal(book.chapters.length, 12);
  assert.deepEqual(book.chapters.filter((c) => c.free).map((c) => c.n), [1],
    'capítulo grátis além do 1 vazaria o Manual pago');
  for (const c of book.chapters.slice(1)) {
    assert.equal(c.free, false, 'cap ' + c.n);
    assert.deepEqual(c.sections, [], 'cap ' + c.n + ': seção paga fora do book.json público');
  }
  assert.ok(book.chapters[0].sections.length > 0, 'cap 1 grátis tem conteúdo');
  const ids = book.checklists.map((c) => c.id);
  for (const id of ['etapa1-nisei', 'etapa1-sansei', 'etapa1-yonsei', 'etapa1-working-holiday']) {
    assert.ok(ids.includes(id), 'checklist Etapa 1 presente: ' + id);
  }
});

test('gate: isChapterFree/isTermFree/isChecklistFree com e sem destrave', () => {
  const ctx = { user: { unlocked: false }, FREE_CHECKLIST };
  const isChapterFree = funcao('isChapterFree', ctx);
  const isTermFree = funcao('isTermFree', ctx);
  const isChecklistFree = funcao('isChecklistFree', ctx);
  assert.equal(FREE_CHECKLIST, 'embarcar');
  assert.equal(isChapterFree({ free: true }), true, 'cap 1 grátis sem conta');
  assert.equal(isChapterFree({ free: false }), false, 'cap pago travado sem compra');
  assert.equal(isChapterFree(null), false);
  assert.equal(isTermFree({ cap1: true }), true);
  assert.equal(isTermFree({ cap1: false }), false, 'glossário pago travado');
  assert.equal(isTermFree({}), false);
  assert.equal(isChecklistFree({ id: 'embarcar' }), true);
  for (const id of ['etapa1-nisei', 'etapa1-sansei', 'etapa1-yonsei', 'etapa1-working-holiday']) {
    assert.equal(isChecklistFree({ id }), true, 'Etapa 1 grátis: ' + id);
  }
  for (const id of ['semana', 'emprego', 'todo-mes', 'etapa2-x']) {
    assert.equal(isChecklistFree({ id }), false, 'checklist paga travada: ' + id);
  }
  ctx.user.unlocked = true;
  assert.equal(isChapterFree({ free: false }), true, 'comprador abre cap pago');
  assert.equal(isTermFree({}), true);
  assert.equal(isChecklistFree({ id: 'semana' }), true);
});

test('gate: usuário novo nasce travado', () => {
  const defaultUser = funcao('defaultUser');
  const u = defaultUser();
  assert.equal(u.unlocked, false);
  assert.equal(u.onboarded, false);
  assert.deepEqual(JSON.parse(JSON.stringify(u.read)), {});
});

test('compra libera só o Manual: contaProdutos lê liberados e apaga pago sem compra', async () => {
  async function cenario(liberados, unlockedAntes) {
    const chamadas = { conteudo: 0, removeu: [] };
    const ctx = {
      user: { unlocked: unlockedAntes },
      contaApi: async () => ({ liberados, email: 'a@b.c' }),
      contaConteudoPago: () => { chamadas.conteudo++; },
      localStorage: { removeItem: (k) => chamadas.removeu.push(k) },
      saveUser: () => {}, applyUserToUI: () => {}, renderHome: () => {},
      $: () => null,
    };
    await funcao('contaProdutos', ctx)();
    return { ctx, chamadas };
  }
  let r = await cenario(['manual'], false);
  assert.equal(r.ctx.user.unlocked, true, 'comprou Manual: libera');
  assert.equal(r.chamadas.conteudo, 1, 'busca o conteúdo pago no servidor');
  r = await cenario(['salario', 'recibos'], true);
  assert.equal(r.ctx.user.unlocked, false, 'comprou outro app: Manual continua travado');
  assert.equal(r.chamadas.conteudo, 0);
  assert.deepEqual(r.chamadas.removeu, ['sm-conteudo-pago'], 'sem compra, conteúdo pago sai do aparelho');
  r = await cenario([], false);
  assert.equal(r.ctx.user.unlocked, false);
  r = await cenario(undefined, true);
  assert.equal(r.ctx.user.unlocked, false, 'resposta sem liberados não libera');
});

test('conteúdo pago aplica por id/nome certo, sem trocar capítulo', () => {
  const livro = {
    chapters: [{ id: 'cap2', sections: [] }, { id: 'cap3', sections: [] }],
    glossary: [{ name: 'koseki', desc: '' }, { name: 'hanko', desc: '' }],
    checklists: [{ id: 'semana', items: [] }],
    folha: null,
  };
  const ctx = { book: livro, searchIndex: { velho: true } };
  const aplicar = funcao('aplicarConteudoPago', ctx);
  aplicar({
    chapters: [{ id: 'cap3', sections: [{ id: 's1' }] }],
    glossary: [{ name: 'hanko', desc: 'carimbo' }],
    checklists: [{ id: 'semana', items: ['x'] }],
    folha: { titulo: 'folha' },
  });
  assert.deepEqual(livro.chapters[0].sections, [], 'cap2 não recebe seção do cap3');
  assert.equal(livro.chapters[1].sections[0].id, 's1');
  assert.equal(livro.glossary[0].desc, '', 'koseki não recebe desc do hanko');
  assert.equal(livro.glossary[1].desc, 'carimbo');
  assert.deepEqual(livro.checklists[0].items, ['x']);
  assert.equal(ctx.searchIndex, null, 'busca refeita com conteúdo novo');
  aplicar(null); /* sem conteúdo: não quebra */
});

/* ---------- sync: destrave é local ---------- */
test('sync: merge nunca traz destrave da nuvem e o mais novo vence por item', () => {
  const ctx = {};
  ctx.defaultUser = funcao('defaultUser', ctx);
  const merge = funcao('mergeUserData', ctx);
  const base = Object.assign(ctx.defaultUser(), {
    unlocked: false, updatedAt: 100, moment: 'a', fontSize: 'normal',
    read: { s1: { on: true, ts: 10 }, s2: { on: true, ts: 50 } },
  });
  const nuvem = Object.assign(ctx.defaultUser(), {
    unlocked: true, updatedAt: 200, moment: 'b', fontSize: 'grande', onboarded: true,
    read: { s1: { on: false, ts: 20 }, s3: { on: true, ts: 5 } },
  });
  const m = merge(base, nuvem);
  assert.equal(m.unlocked, false, 'destrave da nuvem ignorado: vale o deste aparelho');
  assert.equal(m.read.s1.ts, 20, 'item mais novo vence');
  assert.equal(m.read.s2.ts, 50, 'item só local fica');
  assert.equal(m.read.s3.ts, 5, 'item só da nuvem entra');
  assert.equal(m.moment, 'b', 'nuvem mais nova manda no momento');
  assert.equal(m.onboarded, true);
  assert.equal(m.updatedAt, 200);
  const m2 = merge(Object.assign(ctx.defaultUser(), { unlocked: true, updatedAt: 300 }),
    Object.assign(ctx.defaultUser(), { unlocked: false, updatedAt: 1, moment: 'velho' }));
  assert.equal(m2.unlocked, true, 'destrave local não se perde');
  assert.equal(m2.moment, null, 'nuvem velha não sobrescreve');
  assert.equal(merge(base, null), base);
});

test('sync: baixar progresso novo preserva o destrave deste aparelho', async () => {
  async function cenario(progresso, unlockedAntes) {
    const ctx = {
      user: { unlocked: unlockedAntes, updatedAt: 100 },
      contaApi: async () => ({ progresso }),
      saveUser: () => {}, applyUserToUI: () => {}, renderHome: () => {},
      contaSyncAgendar: () => { ctx.agendou = true; },
    };
    ctx.defaultUser = funcao('defaultUser', ctx);
    await funcao('contaSyncBaixar', ctx)();
    return ctx;
  }
  let ctx = await cenario({ updatedAt: 200, unlocked: true, moment: 'x' }, false);
  assert.equal(ctx.user.unlocked, false, 'progresso da nuvem não destrava');
  assert.equal(ctx.user.moment, 'x', 'progresso novo entra');
  ctx = await cenario({ updatedAt: 50, unlocked: false }, true);
  assert.equal(ctx.user.unlocked, true, 'progresso velho não trava quem comprou');
  assert.equal(ctx.agendou, true, 'local mais novo: agenda envio');
});

/* ---------- link mágico + URL segura + CSP ---------- */
test('link mágico: token no hash entra, sai da barra e tem tamanho mínimo', () => {
  const m = fonte.match(/match\(\/(acesso=\(\[A-Za-z0-9_-\]\{(\d+),(\d+)\}\))\/\)/);
  assert.ok(m, 'regex do token de acesso presente');
  const re = new RegExp(m[1]);
  assert.equal(Number(m[2]), 20, 'token curto demais não entra');
  assert.ok(re.test('acesso=' + 'a'.repeat(20)));
  assert.ok(!re.test('acesso=' + 'a'.repeat(19)), '19 chars: recusado');
  assert.ok(re.test('acesso=' + 'A_b-9'.repeat(8)));
  assert.match(fonte, /history\.replaceState/, 'token sai da barra de endereço na hora');
  assert.match(fonte, /contaApi\('\/conta\/link-magico','POST',\{token:mAcesso\[1\]\}\)/,
    'token conferido no servidor, uso único lá');
  assert.match(fonte, /\/conta\/link-magico\/pedir/, 'pedir link pelo e-mail da compra');
});

test('urlSegura: só https de fonte oficial/Salro, resto vira #', () => {
  const urlSegura = funcao('urlSegura', { URL });
  assert.match(urlSegura('https://www.moj.go.jp/isa/'), /^https:\/\/www\.moj\.go\.jp\//);
  assert.match(urlSegura('https://www.br.emb-japan.go.jp/x'), /^https:/);
  assert.match(urlSegura('https://salro.com.br/manual/'), /^https:/);
  assert.equal(urlSegura('http://www.moj.go.jp/isa/'), '#', 'http não passa nem sendo oficial');
  assert.equal(urlSegura('https://exemplo-malicioso.invalid/'), '#', 'https de estranho não passa');
  assert.equal(urlSegura('javascript:alert(1)'), '#');
  assert.equal(urlSegura(''), '#');
  assert.equal(urlSegura(null), '#');
});

test('CSP do Manual: sem eval, objeto nenhum, connect só nos Workers da Salro', () => {
  const csp = (ler('index.html').match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self'/);
  assert.doesNotMatch(csp, /unsafe-eval/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /connect-src[^;]*https:\/\/salro-auth\.salro\.workers\.dev/);
});

/* ---------- utilidades de regra ---------- */
test('fmtDate/esc/norm: data pt-BR, HTML escapado, busca sem acento', () => {
  const fmtDate = funcao('fmtDate');
  assert.equal(fmtDate('2026-12-23'), '23 de dezembro de 2026');
  assert.equal(fmtDate('2027-01-05'), '5 de janeiro de 2027');
  assert.equal(fmtDate(''), '');
  assert.equal(fmtDate('lixo'), 'lixo');
  const esc = funcao('esc');
  assert.equal(esc('<b>"x"</b> & \'y\''), '&lt;b&gt;&quot;x&quot;&lt;/b&gt; &amp; &#39;y&#39;');
  assert.equal(esc(null), '');
  const norm = funcao('norm');
  assert.equal(norm('Salário Japão'), 'salario japao');
});

test('progresso: capítulo e total são % exata do que foi lido', () => {
  const ctx = { user: { read: { a: { on: true }, b: { on: true }, c: { on: false } } } };
  ctx.sectionRead = funcao('sectionRead', ctx);
  const chapterProgress = funcao('chapterProgress', ctx);
  const ch = { sections: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }] };
  assert.equal(chapterProgress(ch), 50);
  assert.equal(chapterProgress({ sections: [] }), 0);
  assert.equal(chapterProgress(null), 0);
  ctx.book = { chapters: [ch, { sections: [{ id: 'a' }] }] };
  assert.equal(funcao('totalProgress', ctx)(), 60, '3 de 5 seções');
  ctx.book = null;
  assert.equal(funcao('totalProgress', ctx)(), 0);
});

/* ---------- diagnóstico: fronteiras oficiais ---------- */
function diagnostico() {
  const ini = fonte.indexOf('const DIAG_LINKS={');
  const fim = fonte.indexOf('const DIAG_CHECKLIST');
  assert.ok(ini !== -1 && fim > ini, 'bloco do diagnóstico encontrado');
  return vm.runInNewContext(
    fonte.slice(ini, fim) + ';({ diagComputeResult, diagJaponesOkYonsei, diagIdadeNum })', {});
}
const respostas = (extra) => Object.assign({
  desc: 'nao', geracao: 'naosei', koseki: 'cidade', cadeia: 'sim', idade: '25',
  mora: 'sim', whantes: 'nao', passaporte: 'sim', garantidor: 'parente',
  sustento: 'saldo', antecedente: 'nao', japones: 'n5', companhia: 'sozinho',
  objetivo: 'ano', guardado: 'reserva', prazo: '12m',
}, extra || {});

test('diagnóstico: geração decide a categoria, não sei vira descoberta', () => {
  const { diagComputeResult } = diagnostico();
  assert.equal(diagComputeResult(respostas({ desc: 'sim', geracao: 'pai' })).cat, 'nisei');
  assert.equal(diagComputeResult(respostas({ desc: 'sim', geracao: 'avo' })).cat, 'sansei');
  assert.equal(diagComputeResult(respostas({ desc: 'sim', geracao: 'bisavo', idade: '28' })).cat, 'yonsei');
  assert.equal(diagComputeResult(respostas({ desc: 'naosei' })).cat, 'descoberta');
  assert.equal(diagComputeResult(respostas({ desc: 'sim', geracao: 'naosei' })).cat, 'descoberta');
  assert.equal(diagComputeResult(respostas({ desc: 'sim', geracao: 'pai', koseki: 'naosei' })).cat,
    'descoberta', 'sem koseki localizado não classifica');
  const niseiOk = diagComputeResult(respostas({ desc: 'sim', geracao: 'pai' }));
  assert.ok(!niseiOk.travas.some((t) => /garantidor/i.test(t)),
    'com garantidor, trava de garantidor não aparece');
  const niseiSemGarantidor = diagComputeResult(respostas({
    desc: 'sim', geracao: 'pai', garantidor: 'ninguem',
  }));
  assert.ok(niseiSemGarantidor.travas.some((t) => /Sem garantidor/.test(t)),
    'nisei sem garantidor: trava aparece');
  const semPorMoradia = diagComputeResult(respostas({ mora: 'nao', idade: '25' }));
  assert.equal(semPorMoradia.cat, 'sem');
  assert.ok(!semPorMoradia.travas.some((t) => /18 a 30/.test(t)),
    'idade dentro da faixa não vira trava');
  const sanseiTravado = diagComputeResult(respostas({
    desc: 'sim', geracao: 'avo', garantidor: 'ninguem', sustento: 'nenhum',
  }));
  assert.match(sanseiTravado.titulo, /travado/);
  assert.ok(sanseiTravado.travas.some((t) => /garantidor/i.test(t)));
});

test('diagnóstico: Working Holiday 18–30, mora no Brasil, uma vez só', () => {
  const { diagComputeResult } = diagnostico();
  assert.equal(diagComputeResult(respostas({ idade: '18' })).cat, 'wh', '18 entra');
  assert.equal(diagComputeResult(respostas({ desc: 'nao', geracao: 'naosei' })).cat, 'wh',
    'não-descendente não precisa saber geração (bug 2026-12-24)');
  assert.equal(diagComputeResult(respostas({ idade: '30' })).cat, 'wh', '30 entra');
  const velho = diagComputeResult(respostas({ idade: '31' }));
  assert.equal(velho.cat, 'sem', '31 não entra no Working Holiday');
  assert.ok(velho.travas.some((t) => /18 a 30/.test(t)));
  assert.equal(diagComputeResult(respostas({ idade: '17' })).cat, 'sem', '17 não entra');
  assert.equal(diagComputeResult(respostas({ mora: 'nao' })).cat, 'sem');
  assert.equal(diagComputeResult(respostas({ whantes: 'sim' })).cat, 'sem', 'já recebeu: não repete');
  assert.equal(diagComputeResult(respostas({ objetivo: 'morar' })).cat, 'sem',
    'objetivo morar não é férias-trabalho');
  assert.equal(diagComputeResult(respostas({ sustento: 'nenhum' })).cat, 'sem');
});

test('diagnóstico: yonsei 18–35 com japonês por idade e sem família junto', () => {
  const { diagComputeResult, diagJaponesOkYonsei, diagIdadeNum } = diagnostico();
  assert.equal(diagIdadeNum({ idade: '28' }), 28);
  assert.equal(diagIdadeNum({ idade: 'naosei' }), null);
  assert.equal(diagJaponesOkYonsei({ idade: '30', japones: 'n5' }), true, 'até 30: N5 basta');
  assert.equal(diagJaponesOkYonsei({ idade: '31', japones: 'n5' }), false, '31+: N5 não basta');
  assert.equal(diagJaponesOkYonsei({ idade: '35', japones: 'n3' }), true);
  assert.equal(diagJaponesOkYonsei({ idade: '36', japones: 'n2' }), false, '36 fora do programa');
  assert.equal(diagJaponesOkYonsei({ idade: '17', japones: 'n2' }), false);
  const base = { desc: 'sim', geracao: 'bisavo' };
  const ok = diagComputeResult(respostas(Object.assign({}, base, { idade: '28', japones: 'n5' })));
  assert.doesNotMatch(ok.titulo, /travado/);
  const semSupporter = diagComputeResult(respostas(Object.assign({}, base,
    { idade: '28', garantidor: 'ninguem' })));
  assert.match(semSupporter.titulo, /travado/);
  assert.ok(semSupporter.travas.some((t) => /supporter/i.test(t)));
  const comFamilia = diagComputeResult(respostas(Object.assign({}, base,
    { idade: '28', companhia: 'conjuge' })));
  assert.match(comFamilia.titulo, /travado/);
  const acima = diagComputeResult(respostas(Object.assign({}, base, { idade: '36', japones: 'n2' })));
  assert.ok(acima.travas.some((t) => /acima de 35/.test(t)));
});

test('busca: capítulo/glossário pago não entra no índice sem destrave', () => {
  const ctx = {
    user: { unlocked: false }, FREE_CHECKLIST,
    book: {
      chapters: [
        { n: 1, free: true, sections: [{ id: 'a', html: '<p>grátis</p>' }] },
        { n: 2, free: false, sections: [{ id: 'b', html: '<p>pago segredo</p>' }] },
      ],
      glossary: [
        { name: 'koseki', reading: 'こせき', desc: 'registro', cap1: true },
        { name: 'hanko', reading: 'はんこ', desc: 'carimbo pago', cap1: false },
      ],
    },
    stripHtml: (h) => String(h || '').replace(/<[^>]+>/g, ''),
  };
  ctx.isChapterFree = funcao('isChapterFree', ctx);
  ctx.isTermFree = funcao('isTermFree', ctx);
  funcao('buildSearchIndex', ctx)();
  const textos = ctx.searchIndex.map((x) => x.text).join(' | ');
  assert.match(textos, /grátis/);
  assert.match(textos, /koseki こせき registro/);
  assert.doesNotMatch(textos, /pago segredo|carimbo pago/,
    'busca não vaza conteúdo pago pra quem não comprou');
  ctx.user.unlocked = true;
  funcao('buildSearchIndex', ctx)();
  assert.match(ctx.searchIndex.map((x) => x.text).join(' | '), /pago segredo/);
});

test('busca por problema: tokens sem stopword e score com bônus de todos', () => {
  const ctx = {};
  ctx.norm = funcao('norm', ctx);
  ctx.SEARCH_STOP = vm.runInNewContext(
    fonte.match(/const SEARCH_STOP = (\[[^\]]+\]);/)[1], {});
  const searchTokens = funcao('searchTokens', ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(searchTokens('como tiro o koseki?'))),
    ['tiro', 'koseki']);
  const scoreProblema = funcao('scoreProblema', ctx);
  const p = { problema: 'perdi o koseki', sinonimos: ['koseki perdido'], resumo: 'documento da família' };
  assert.equal(scoreProblema(p, 'koseki', ['koseki']), 192);
  assert.equal(scoreProblema(p, 'koseki documento', ['koseki', 'documento']), 49,
    'bônus quando todos os tokens casam');
  assert.equal(scoreProblema(p, 'xyz', ['xyz']), 0);
});
