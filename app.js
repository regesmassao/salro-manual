/* Salro Manual — Brasileiro no Japão · v1.0.6
   PWA de leitura do Manual do Brasileiro no Japão.
   Conteúdo: content/book.json (versionado, separado do código).
   Dados do usuário: aparelho + ponte Salro (Apps Script/Drive), padrão da casa. */
'use strict';

const APP_VERSION = '1.0.6';
const UNLOCK_HASH = 'db42c08'; // hash simples do código pessoal (piloto consciente — spec §4.2)
const LS_USER = 'sm-user';
const LS_CONN = 'sm-conn';
const LS_DIRTY = 'sm-dirty';
const LS_TERMS = 'sm-terms-ack'; // aviso de Termos visto neste aparelho (local, não sincroniza)
const LS_LAST_SYNC = 'sm-last-sync'; // hora da última sincronização confirmada (selo)

const MOMENTS = [
  { id: 'brasil',  name: 'Ainda no Brasil — planejando',        chapters: [1, 10, 11] },
  { id: 'cheguei', name: 'Cheguei — primeiros 14 dias',         chapters: [2, 3, 9] },
  { id: 'emprego', name: 'Primeiro emprego e primeiro salário', chapters: [4, 5, 6] },
  { id: 'vida',    name: 'A vida andando',                      chapters: [7, 8, 6] },
  { id: 'familia', name: 'Família e longo prazo',               chapters: [10, 11] }
];
const FREE_CHECKLIST = 'embarcar';

const ABOUT_HTML = [
  '<p>Este manual foi escrito por um brasileiro que veio trabalhar no Japão, foi embora e voltou — somando praticamente <strong>5 anos de vida aqui</strong> entre a primeira e a segunda estadia.</p>',
  '<p>Nada aqui é teoria copiada da internet. Cada capítulo nasceu de uma experiência real: o dinheiro que acabou antes do primeiro salário, o imposto que chegou um ano depois, o holerite lido linha a linha até fazer sentido. O que ele aprendeu errando e acertando virou este livro — para você não precisar pagar o mesmo preço para aprender.</p>',
  '<p><strong>O compromisso deste manual:</strong> contar a experiência como ela foi, com valores e situações reais da época em que aconteceram, e dizer o óbvio — nenhum termo japonês fica sem explicação.</p>',
  '<p><strong>O que este manual não é:</strong> ele não substitui advogado, contador, a prefeitura ou qualquer órgão oficial. Procedimentos e regras mudam com o tempo; antes de decidir algo importante, confirme sempre na fonte oficial. A experiência mostra o caminho — a regra vigente quem diz é a fonte.</p>'
].join('');

const TERMS_HTML = [
  '<p>Estes são os termos de uso do <strong>Salro Manual — Brasileiro no Japão</strong>. Eles explicam, em linguagem simples, o que este app é, o que ele não é e como funciona o seu acesso. Leia com calma: é curto.</p>',
  '<h3>O que é o Salro Manual</h3>',
  '<p>O Salro Manual — Brasileiro no Japão é um guia digital em formato de aplicativo. Ele reúne a experiência real de um brasileiro que mora e trabalha no Japão: o que ele viveu e o que aprendeu errando e acertando, organizado para você consultar na hora em que precisar. É um conteúdo informativo e educativo — um relato de experiência, feito para ajudar quem está planejando a mudança ou já chegou ao Japão.</p>',
  '<h3>O que ele não é</h3>',
  '<p>Este manual <strong>não</strong> é consultoria jurídica, de imigração, contábil ou trabalhista. Ele não substitui advogado, contador, despachante, a prefeitura, a imigração ou qualquer outro órgão oficial. Cada situação tem detalhes próprios, e só um profissional ou o órgão responsável pode analisar o seu caso concreto. Use o manual para entender o caminho — e confirme qualquer decisão importante na fonte oficial ou com um profissional.</p>',
  '<h3>Valores, prazos e procedimentos mudam</h3>',
  '<p>Os valores, prazos, taxas e procedimentos citados no livro são os da época em que foram vividos pelo autor. Leis mudam, valores são reajustados e procedimentos são atualizados com o tempo. Antes de pagar, assinar ou decidir qualquer coisa com base no livro, confirme a informação atual no site ou no balcão do órgão oficial responsável.</p>',
  '<h3>Seu acesso</h3>',
  '<p>O acesso ao conteúdo completo é <strong>pessoal e intransferível</strong>: ele é liberado pelo código pessoal que você recebe na compra, feita nas plataformas oficiais (Kiwify ou Hotmart). Não compartilhe o seu código — ele é a sua chave de acesso. As atualizações de conteúdo do livro estão incluídas: quando o livro for atualizado, a nova versão aparece no app, sem custo extra.</p>',
  '<h3>Reembolso</h3>',
  '<p>Se você se arrepender da compra, você tem <strong>7 (sete) dias corridos</strong>, contados da data da compra, para pedir o reembolso — é o prazo que o Código de Defesa do Consumidor garante para compras feitas pela internet. O pedido é feito na própria plataforma onde você comprou (Kiwify ou Hotmart), pelo canal de atendimento dela, e o valor é devolvido pela plataforma.</p>',
  '<h3>Conteúdo protegido</h3>',
  '<p>Todo o conteúdo deste app — textos, checklists, glossário e a organização do material — é protegido por direitos autorais. Você pode ler e usar para a sua própria jornada, quantas vezes quiser. Não é permitido copiar, reproduzir, revender ou redistribuir o conteúdo, no todo ou em parte, por qualquer meio.</p>',
  '<h3>Fale com a gente</h3>',
  '<p>Dúvida, problema ou sugestão: fale pelo canal de atendimento da plataforma onde você comprou, ou pelo Instagram <strong>@regesmassao</strong>.</p>',
  '<p>Ao usar este app, você concorda com estes termos.</p>',
  '<p><em>Última atualização: 4 de dezembro de 2026.</em></p>'
].join('');

/* ================= Estado ================= */
let book = null;          // conteúdo (book.json)
let user = loadUser();    // dados do usuário
let conn = loadConn();    // {url, key} da ponte — só no aparelho, nunca no código
let currentView = 'home';
let currentChapter = null;   // objeto do capítulo aberto no leitor
let currentChecklist = null; // id da checklist aberta
let viewStack = [];
const syncState = { busy: false, failed: false, remoteAt: null, lastPullAt: 0,
  lastSyncAt: Number((function(){ try { return localStorage.getItem(LS_LAST_SYNC); } catch(e){ return 0; } })() || 0), timer: null };

function defaultUser() {
  return { v: 1, moment: null, fontSize: 'normal', unlocked: false, onboarded: false,
           read: {}, checks: {}, favs: {}, lastRead: null, updatedAt: 0 };
}
function loadUser() {
  try {
    const raw = localStorage.getItem(LS_USER);
    if (raw) { const u = Object.assign(defaultUser(), JSON.parse(raw)); return u; }
  } catch (e) {}
  return defaultUser();
}
function saveUser(touch) {
  if (touch !== false) user.updatedAt = Date.now();
  try { localStorage.setItem(LS_USER, JSON.stringify(user)); } catch (e) {}
}
function loadConn() {
  try {
    const raw = localStorage.getItem(LS_CONN);
    if (raw) { const c = JSON.parse(raw); if (c && c.url) return { url: c.url, key: c.key || '' }; }
  } catch (e) {}
  return { url: '', key: '' };
}
function saveConn() { try { localStorage.setItem(LS_CONN, JSON.stringify(conn)); } catch (e) {} }
function connReady() { return !!(conn.url && conn.key); }

/* ================= Utilidades ================= */
function $(sel, root) { return (root || document).querySelector(sel); }
function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function stripHtml(html) { const d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent || ''; }
function fmtDate(iso) {
  if (!iso) return '';
  const p = String(iso).slice(0, 10).split('-');
  if (p.length !== 3) return iso;
  const meses = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  return Number(p[2]) + ' de ' + (meses[Number(p[1]) - 1] || '') + ' de ' + p[0];
}
function codeHash(s) { let h = 5381; for (let i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; } return h.toString(16); }
let toastTimer = null;
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}
function chapterByN(n) { return book ? book.chapters.find((c) => c.n === n) || null : null; }
function chapterById(id) { return book ? book.chapters.find((c) => c.id === id) || null : null; }
function isChapterFree(ch) { return !!ch && (ch.free || user.unlocked); }
function isTermFree(term) { return user.unlocked || !!term.cap1; }
function isChecklistFree(cl) { return user.unlocked || cl.id === FREE_CHECKLIST; }
function sectionRead(secId) { const e = user.read[secId]; return !!(e && e.on); }
function chapterProgress(ch) {
  if (!ch || !ch.sections.length) return 0;
  const done = ch.sections.filter((s) => sectionRead(s.id)).length;
  return Math.round((done / ch.sections.length) * 100);
}
function totalProgress() {
  if (!book) return 0;
  let tot = 0, done = 0;
  book.chapters.forEach((ch) => { tot += ch.sections.length; done += ch.sections.filter((s) => sectionRead(s.id)).length; });
  return tot ? Math.round((done / tot) * 100) : 0;
}
function footerText() {
  return 'Salro Manual v' + APP_VERSION + (book ? ' · Conteúdo v' + book.contentVersion + ' · Atualizado em ' + fmtDate(book.updatedAt) : '');
}

/* ================= Mudanças + sync ================= */
function changed() {
  saveUser(true);
  try { localStorage.setItem(LS_DIRTY, '1'); } catch (e) {}
  schedulePush();
  updateConnStatus();
}
function isDirty() { try { return localStorage.getItem(LS_DIRTY) === '1'; } catch (e) { return false; } }
/* Aviso de Termos de Uso: aparece na tela inicial só até a pessoa tocar em
   "Entendi" neste aparelho. "Ler os Termos" NÃO marca como visto. */
function termsAcked() { try { return localStorage.getItem(LS_TERMS) === '1'; } catch (e) { return true; } }
function ackTerms() { try { localStorage.setItem(LS_TERMS, '1'); } catch (e) {} updateTermsNotice(); }
function updateTermsNotice() { const el = $('#terms-notice'); if (el) el.hidden = termsAcked(); }
function schedulePush() {
  if (!connReady()) return;
  if (syncState.timer) clearTimeout(syncState.timer);
  syncState.timer = setTimeout(() => { syncPush(); }, 4000);
}
function mergeUserData(a, b) {
  if (!b) return a;
  const out = Object.assign(defaultUser(), a);
  ['read', 'checks', 'favs'].forEach((k) => {
    const m = {};
    const keys = {};
    Object.keys(a[k] || {}).forEach((x) => { keys[x] = 1; });
    Object.keys(b[k] || {}).forEach((x) => { keys[x] = 1; });
    Object.keys(keys).forEach((x) => {
      const ea = (a[k] || {})[x], eb = (b[k] || {})[x];
      if (ea && eb) m[x] = (eb.ts || 0) > (ea.ts || 0) ? eb : ea;
      else m[x] = ea || eb;
    });
    out[k] = m;
  });
  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);
  if (bNewer) { if (b.moment) out.moment = b.moment; if (b.fontSize) out.fontSize = b.fontSize; }
  /* Destrave é LOCAL por aparelho (decisão pendente do Reges, 2026-12-13):
     nunca viaja — o que vier da nuvem é ignorado, vale só o deste aparelho. */
  out.unlocked = !!a.unlocked;
  out.onboarded = !!(a.onboarded || b.onboarded);
  const la = a.lastRead, lb = b.lastRead;
  out.lastRead = (lb && (!la || (lb.ts || 0) > (la.ts || 0))) ? lb : la;
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}
async function bridgeRead() {
  const url = conn.url + (conn.url.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(conn.key) + '&action=read';
  const res = await fetch(url);
  const data = await res.json();
  if (!data || data.ok !== true) throw new Error('ponte');
  return data; // {ok, exists, updatedAt, data}
}
/* Envelope que viaja pra nuvem: cópia SEM o destrave (local por aparelho). */
function cloudPayload() {
  const p = JSON.parse(JSON.stringify(user));
  delete p.unlocked;
  return p;
}
async function bridgeWrite(payload) {
  const url = conn.url + (conn.url.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(conn.key) + '&action=write';
  const res = await fetch(url, { method: 'POST', body: JSON.stringify(payload) });
  let data = null;
  try { data = await res.json(); } catch (e) { /* confirmação vem da releitura */ }
  if (data && data.ok !== true) throw new Error('ponte');
  return data || { ok: true };
}
function markSynced() {
  syncState.lastSyncAt = Date.now();
  syncState.failed = false;
  try { localStorage.setItem(LS_LAST_SYNC, String(syncState.lastSyncAt)); } catch (e) {}
}
async function syncPush() {
  if (!connReady()) return;
  if (syncState.busy) { schedulePush(); return; } // tenta de novo ao liberar
  syncState.busy = true;
  updateConnStatus();
  let again = false;
  try {
    const remote = await bridgeRead(); // releitura antes de enviar (nunca sobrescreve nuvem maior)
    if (remote.exists && remote.data && remote.updatedAt !== syncState.remoteAt) {
      user = mergeUserData(user, remote.data);
      saveUser(false);
    }
    const sentAt = user.updatedAt || 0;
    await bridgeWrite(cloudPayload());
    const confirm = await bridgeRead(); // confirma pela leitura fresca (regra da casa)
    if (confirm.exists) {
      syncState.remoteAt = confirm.updatedAt;
      user = mergeUserData(user, confirm.data);
      saveUser(false);
    }
    markSynced();
    if ((user.updatedAt || 0) === sentAt) {
      try { localStorage.removeItem(LS_DIRTY); } catch (e) {}
    } else {
      again = true; // mudou durante o envio: continua pendente e reenvia
    }
    applyUserToUI();
  } catch (e) {
    syncState.failed = true;
    /* fica marcado como pendente; tenta de novo em 30s e na próxima abertura/volta */
    if (syncState.timer) clearTimeout(syncState.timer);
    syncState.timer = setTimeout(() => { if (isDirty()) syncPush(); }, 30000);
  }
  syncState.busy = false;
  updateConnStatus();
  if (again) schedulePush();
}
async function syncPull(force) {
  if (!connReady() || syncState.busy) return;
  const now = Date.now();
  if (!force && now - syncState.lastPullAt < 60000) return;
  syncState.lastPullAt = now;
  syncState.busy = true;
  updateConnStatus();
  let seedCloud = false;
  try {
    const remote = await bridgeRead();
    if (remote.exists && remote.data) {
      syncState.remoteAt = remote.updatedAt;
      user = mergeUserData(user, remote.data);
      saveUser(false);
      markSynced();
      applyUserToUI();
    } else if (!remote.exists) {
      seedCloud = true; // nuvem vazia (1ª ativação): sobe o que este aparelho já tem
    }
  } catch (e) { syncState.failed = true; syncState.lastPullAt = 0; }
  syncState.busy = false;
  updateConnStatus();
  if (seedCloud) { try { localStorage.setItem(LS_DIRTY, '1'); } catch (e) {} syncPush(); }
}
function updateConnStatus() {
  const el = $('#conn-status');
  const pill = $('#sync-pill');
  const hhmm = syncState.lastSyncAt
    ? String(new Date(syncState.lastSyncAt).getHours()).padStart(2, '0') + ':' + String(new Date(syncState.lastSyncAt).getMinutes()).padStart(2, '0')
    : '';
  let pillText, pillClass, msg, msgClass;
  if (!connReady()) {
    pillText = '☁️ nuvem não ligada'; pillClass = 'sync-pill off';
    msg = 'Nuvem não configurada.'; msgClass = 'msg';
  } else if (syncState.busy) {
    pillText = '☁️ sincronizando…'; pillClass = 'sync-pill busy';
    msg = 'Sincronizando…'; msgClass = 'msg';
  } else if (isDirty()) {
    pillText = syncState.failed ? '⚠️ pendente — tento de novo' : '☁️ pendente — enviando já já';
    pillClass = 'sync-pill warn';
    msg = syncState.failed ? 'Alterações aguardando envio (sem conexão com a ponte — tento de novo sozinho).' : 'Alterações aguardando envio.';
    msgClass = 'msg';
  } else if (hhmm) {
    pillText = '☁️ sincronizado · ' + hhmm; pillClass = 'sync-pill ok';
    msg = 'Sincronizado às ' + hhmm + '.'; msgClass = 'msg ok';
  } else {
    pillText = '☁️ nuvem ligada'; pillClass = 'sync-pill ok';
    msg = 'Nuvem configurada.'; msgClass = 'msg';
  }
  if (pill) { pill.textContent = pillText; pill.className = pillClass; }
  if (el) { el.textContent = msg; el.className = msgClass; }
}

/* ================= Navegação ================= */
const TAB_VIEWS = ['home', 'chapters', 'checklists', 'glossary', 'more'];
function showView(name, push) {
  if (push !== false && currentView !== name) viewStack.push(currentView);
  currentView = name;
  $all('.view').forEach((v) => { v.hidden = v.getAttribute('data-view') !== name; });
  $all('#tabbar button').forEach((b) => {
    const t = b.getAttribute('data-tab');
    b.classList.toggle('active', t === name || (t === 'more' && ['search', 'favorites', 'folha', 'about', 'terms', 'settings'].indexOf(name) >= 0) || (t === 'chapters' && name === 'reader') || (t === 'checklists' && name === 'checklist'));
  });
  window.scrollTo(0, 0);
  if (name === 'home') renderHome();
  if (name === 'chapters') renderChapters();
  if (name === 'checklists') renderChecklists();
  if (name === 'glossary') renderGlossary();
  if (name === 'search') renderSearch();
  if (name === 'favorites') renderFavorites();
  if (name === 'settings') renderSettings();
}
function goBack() {
  const prev = viewStack.pop();
  showView(prev || 'home', false);
}

/* ================= Componentes ================= */
function chapterRowHtml(ch) {
  const free = isChapterFree(ch);
  const pct = chapterProgress(ch);
  const right = !free ? '<span class="ch-lock" aria-label="Conteúdo completo">🔒</span>'
    : (pct === 100 ? '<span class="ch-done" aria-label="Capítulo lido">✓</span>' : '');
  const meta = !free ? 'Conteúdo completo' : (pct > 0 ? pct + '% lido' : 'Não iniciado');
  return '<button type="button" class="chapter-row" data-open-chapter="' + ch.n + '">' +
    '<span class="ch-n">' + ch.n + '</span>' +
    '<span class="ch-main"><span class="ch-title">' + esc(ch.title) + '</span>' +
    '<span class="ch-meta">' + meta + '</span></span>' + right + '</button>';
}
function wireChapterRows(root) {
  $all('[data-open-chapter]', root).forEach((b) => {
    b.addEventListener('click', () => {
      const ch = chapterByN(Number(b.getAttribute('data-open-chapter')));
      if (!ch) return;
      if (!isChapterFree(ch)) { toast('Este capítulo faz parte do conteúdo completo.'); showView('settings'); return; }
      openChapter(ch.n);
    });
  });
}

/* ================= Início ================= */
function renderHome() {
  const m = MOMENTS.find((x) => x.id === user.moment);
  $('#home-moment-name').textContent = m ? m.name : 'Escolha seu momento para começar';
  const pct = totalProgress();
  $('#home-progress-fill').style.width = pct + '%';
  $('#home-progress-track').setAttribute('aria-valuenow', String(pct));
  $('#home-progress-text').textContent = pct + '% lido';
  const cont = $('#home-continue-card');
  if (user.lastRead && chapterById(user.lastRead.ch)) {
    const ch = chapterById(user.lastRead.ch);
    $('#home-continue-title').textContent = 'Capítulo ' + ch.n + ' — ' + ch.title;
    cont.hidden = false;
  } else { cont.hidden = true; }
  const list = $('#home-chapters');
  $('#home-moment-h').textContent = m ? 'Capítulos do seu momento' : 'Por onde começar';
  const ns = m ? m.chapters : [1, 2, 4];
  list.innerHTML = ns.map((n) => { const ch = chapterByN(n); return ch ? chapterRowHtml(ch) : ''; }).join('');
  wireChapterRows(list);
  $('#app-footer').textContent = footerText();
  updateTermsNotice();
}

/* ================= Capítulos (momentos + sumário) ================= */
function renderChapters() {
  const ml = $('#moments-list');
  let html = MOMENTS.map((m) => {
    const rows = m.chapters.map((n) => { const ch = chapterByN(n); return ch ? chapterRowHtml(ch) : ''; }).join('');
    return '<div class="moment-block"><h3>' + esc(m.name) + '</h3>' + rows + '</div>';
  }).join('');
  html += '<div class="moment-block"><h3>Sempre à mão — referência</h3>' +
    chapterRowHtml(chapterByN(12)) +
    '<button type="button" class="chapter-row" data-goto-folha="1"><span class="ch-n">✈️</span><span class="ch-main"><span class="ch-title">A folha do avião</span><span class="ch-meta">' + (user.unlocked ? 'A última página do livro' : 'Conteúdo completo') + '</span></span>' + (user.unlocked ? '' : '<span class="ch-lock">🔒</span>') + '</button></div>';
  ml.innerHTML = html;
  wireChapterRows(ml);
  const folhaBtn = $('[data-goto-folha]', ml);
  if (folhaBtn) folhaBtn.addEventListener('click', () => openFolha());
  const bl = $('#book-list');
  bl.innerHTML = book.chapters.map((ch) => chapterRowHtml(ch)).join('');
  wireChapterRows(bl);
}

/* ================= Leitura ================= */
function openChapter(n, opts) {
  opts = opts || {};
  const ch = chapterByN(n);
  if (!ch) return;
  if (!isChapterFree(ch)) { toast('Este capítulo faz parte do conteúdo completo.'); showView('settings'); return; }
  currentChapter = ch;
  showView('reader');
  $('#reader-title').textContent = 'Capítulo ' + ch.n + ' — ' + ch.title;
  const body = $('#reader-body');
  body.innerHTML = ch.sections.map((sec) => {
    const favOn = user.favs['sec:' + sec.id] && user.favs['sec:' + sec.id].on;
    const read = sectionRead(sec.id);
    return '<article class="reader-section" id="sec-' + sec.id + '" data-section="' + sec.id + '">' +
      '<div class="sec-head">' + (sec.heading ? '<h3>' + esc(sec.heading) + '</h3>' : '<h3 class="sr-only">Abertura</h3>') +
      '<button type="button" class="fav-btn' + (favOn ? ' on' : '') + '" data-fav-sec="' + sec.id + '" aria-label="Favoritar esta parte">⭐</button></div>' +
      '<div class="reader-body">' + sec.html + '</div>' +
      '<button type="button" class="btn small read-toggle' + (read ? ' is-read' : '') + '" data-read-sec="' + sec.id + '">' + (read ? 'Lida ✓' : 'Marcar como lida') + '</button>' +
      '</article>';
  }).join('');
  const extra = $('#reader-extra');
  if (ch.n === 12) {
    extra.innerHTML = '<div class="reader-extra-btns">' +
      '<button type="button" class="btn" data-goto="glossary">📚 Abrir o glossário</button>' +
      '<button type="button" class="btn" data-goto="checklists">✅ Abrir os checklists</button>' +
      '<button type="button" class="btn" id="reader-folha-btn">✈️ Ler a folha do avião</button></div>';
    wireGoto(extra);
    $('#reader-folha-btn').addEventListener('click', openFolha);
  } else { extra.innerHTML = ''; }
  updateReaderProgress();
  $all('[data-fav-sec]', body).forEach((b) => b.addEventListener('click', () => toggleFav('sec:' + b.getAttribute('data-fav-sec'), b)));
  $all('[data-read-sec]', body).forEach((b) => b.addEventListener('click', () => toggleRead(b.getAttribute('data-read-sec'), b)));
  user.lastRead = { ch: ch.id, sec: ch.sections[0] ? ch.sections[0].id : null, ts: Date.now() };
  changed();
  if (opts.secId) {
    const target = document.getElementById('sec-' + opts.secId);
    if (target) {
      target.scrollIntoView();
      target.classList.add('flash');
      if (opts.query) highlightIn(target, opts.query);
      if (opts.secId !== (ch.sections[0] || {}).id) {
        user.lastRead = { ch: ch.id, sec: opts.secId, ts: Date.now() };
        changed();
      }
    }
  }
}
function updateReaderProgress() {
  if (!currentChapter) return;
  const pct = chapterProgress(currentChapter);
  $('#reader-progress-fill').style.width = pct + '%';
  $('#reader-progress-text').textContent = pct + '% deste capítulo lido';
}
function toggleRead(secId, btn) {
  const now = !sectionRead(secId);
  user.read[secId] = { on: now, ts: Date.now() };
  if (btn) { btn.classList.toggle('is-read', now); btn.textContent = now ? 'Lida ✓' : 'Marcar como lida'; }
  changed();
  updateReaderProgress();
}
function toggleFav(id, btn) {
  const cur = user.favs[id];
  const now = !(cur && cur.on);
  user.favs[id] = { on: now, ts: Date.now() };
  if (btn) btn.classList.toggle('on', now);
  changed();
  toast(now ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.');
}
function highlightIn(root, query) {
  const q = norm(query);
  if (!q) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) { if (norm(node.nodeValue).indexOf(q) >= 0) nodes.push(node); }
  nodes.slice(0, 12).forEach((n) => {
    const text = n.nodeValue;
    const idx = norm(text).indexOf(q);
    if (idx < 0) return;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + query.length);
    const after = text.slice(idx + query.length);
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createTextNode(before));
    const mark = document.createElement('mark');
    mark.textContent = match;
    frag.appendChild(mark);
    frag.appendChild(document.createTextNode(after));
    n.parentNode.replaceChild(frag, n);
  });
}

/* ================= Checklists ================= */
function renderChecklists() {
  const wrap = $('#checklists-list');
  wrap.innerHTML = book.checklists.map((cl) => {
    const free = isChecklistFree(cl);
    const done = cl.items.filter((it) => user.checks[it.id] && user.checks[it.id].v).length;
    const right = !free ? '<span class="ch-lock">🔒</span>' : (done === cl.items.length ? '<span class="ch-done">✓</span>' : '');
    const meta = !free ? 'Conteúdo completo' : done + ' de ' + cl.items.length + ' feitos · ' + esc(cl.ref);
    return '<button type="button" class="chapter-row" data-open-checklist="' + cl.id + '"><span class="ch-n">✅</span>' +
      '<span class="ch-main"><span class="ch-title">' + esc(cl.title) + '</span><span class="ch-meta">' + meta + '</span></span>' + right + '</button>';
  }).join('');
  $all('[data-open-checklist]', wrap).forEach((b) => b.addEventListener('click', () => {
    const cl = book.checklists.find((x) => x.id === b.getAttribute('data-open-checklist'));
    if (!cl) return;
    if (!isChecklistFree(cl)) { toast('Esta checklist faz parte do conteúdo completo.'); showView('settings'); return; }
    openChecklist(cl.id);
  }));
}
function openChecklist(id) {
  const cl = book.checklists.find((x) => x.id === id);
  if (!cl) return;
  currentChecklist = cl;
  showView('checklist');
  $('#checklist-title').textContent = cl.title;
  const wrap = $('#checklist-items');
  wrap.innerHTML = cl.items.map((it) => {
    const on = !!(user.checks[it.id] && user.checks[it.id].v);
    return '<label class="check-item' + (on ? ' done' : '') + '">' +
      '<input type="checkbox" data-check-item="' + it.id + '"' + (on ? ' checked' : '') + '>' +
      '<span class="check-text">' + esc(it.text) + '</span></label>';
  }).join('');
  $all('[data-check-item]', wrap).forEach((input) => {
    input.addEventListener('change', () => {
      user.checks[input.getAttribute('data-check-item')] = { v: input.checked, ts: Date.now() };
      input.closest('.check-item').classList.toggle('done', input.checked);
      changed();
      updateChecklistProgress();
    });
  });
  updateChecklistProgress();
}
function updateChecklistProgress() {
  if (!currentChecklist) return;
  const done = currentChecklist.items.filter((it) => user.checks[it.id] && user.checks[it.id].v).length;
  $('#checklist-progress').textContent = done + ' de ' + currentChecklist.items.length + ' feitos';
}

/* ================= Glossário ================= */
function termCardHtml(term) {
  const free = isTermFree(term);
  const favOn = user.favs['term:' + term.name] && user.favs['term:' + term.name].on;
  return '<div class="term-card' + (free ? '' : ' term-locked') + '" data-term="' + esc(term.name) + '">' +
    '<div class="term-head"><span class="term-name"><strong>' + esc(term.name) + '</strong>' +
    (term.reading ? ' <span class="term-reading">' + esc(term.reading) + '</span>' : '') + '</span>' +
    (free ? '<button type="button" class="fav-btn' + (favOn ? ' on' : '') + '" data-fav-term="' + esc(term.name) + '" aria-label="Favoritar este termo">⭐</button>' : '<span class="ch-lock">🔒</span>') +
    '</div>' +
    '<p class="term-desc">' + (free ? esc(term.desc) : 'Parte do conteúdo completo.') + '</p></div>';
}
function renderGlossary() {
  const q = norm(($('#glossary-input') || {}).value || '');
  const fam = book.glossary.filter((t) => t.family === 'seguros');
  const famWrap = $('#glossary-family');
  if (!q) {
    famWrap.innerHTML = '<div class="term-card family-card"><p class="card-label">A família dos seguros</p>' +
      '<p class="term-desc">Tudo termina em <strong>hoken</strong> (seguro) — o começo da palavra diz seguro de quê. É a maior confusão de quem chega; aqui ela fica resolvida de uma vez.</p></div>' +
      fam.map(termCardHtml).join('');
  } else { famWrap.innerHTML = ''; }
  const terms = book.glossary.filter((t) => {
    if (!q) return t.family !== 'seguros';
    return norm(t.name).indexOf(q) >= 0 || norm(t.reading).indexOf(q) >= 0 || norm(t.desc).indexOf(q) >= 0;
  });
  const list = $('#glossary-list');
  list.innerHTML = terms.length ? terms.map(termCardHtml).join('') : '<p class="empty-note">Nenhum termo encontrado. Tente outra grafia — ou busque a palavra em português.</p>';
  $all('[data-fav-term]', $('#glossary')).forEach((b) => b.addEventListener('click', () => toggleFav('term:' + b.getAttribute('data-fav-term'), b)));
}

/* ================= Busca ================= */
let searchIndex = null;
function buildSearchIndex() {
  searchIndex = [];
  book.chapters.forEach((ch) => {
    if (!isChapterFree(ch)) return;
    ch.sections.forEach((sec) => {
      searchIndex.push({ kind: 'sec', ch: ch, sec: sec, text: stripHtml(sec.html) });
    });
  });
  book.glossary.forEach((t) => {
    if (isTermFree(t)) searchIndex.push({ kind: 'term', term: t, text: t.name + ' ' + t.reading + ' ' + t.desc });
  });
}
function renderSearch() {
  const input = $('#search-input');
  const qRaw = (input.value || '').trim();
  const q = norm(qRaw);
  const note = $('#search-note');
  note.textContent = user.unlocked ? '' : 'Na amostra grátis, a busca cobre o Capítulo 1 e parte do glossário. O livro inteiro entra na busca com o conteúdo completo.';
  const wrap = $('#search-results');
  if (q.length < 2) { wrap.innerHTML = q ? '<p class="empty-note">Digite pelo menos 2 letras.</p>' : ''; return; }
  if (!searchIndex) buildSearchIndex();
  const results = [];
  searchIndex.forEach((e) => {
    const idx = norm(e.text).indexOf(q);
    if (idx < 0) return;
    const start = Math.max(0, idx - 55);
    const snippet = (start > 0 ? '…' : '') + e.text.slice(start, idx + qRaw.length + 75).trim() + '…';
    results.push({ e: e, snippet: snippet });
  });
  if (!results.length) { wrap.innerHTML = '<p class="empty-note">Nada encontrado para “' + esc(qRaw) + '”. Tente outra palavra — às vezes o termo japonês ajuda (ex.: juminzei).</p>'; return; }
  wrap.innerHTML = results.slice(0, 30).map((r, i) => {
    const where = r.e.kind === 'term' ? 'Glossário' : 'Capítulo ' + r.e.ch.n + ' — ' + r.e.ch.title + (r.e.sec.heading ? ' · ' + r.e.sec.heading : '');
    return '<button type="button" class="result-row" data-result="' + i + '"><span class="r-where">' + esc(where) + '</span><span class="r-text">' + esc(r.snippet) + '</span></button>';
  }).join('');
  $all('[data-result]', wrap).forEach((b) => b.addEventListener('click', () => {
    const r = results[Number(b.getAttribute('data-result'))];
    if (!r) return;
    if (r.e.kind === 'term') {
      showView('glossary');
      $('#glossary-input').value = r.e.term.name;
      renderGlossary();
    } else {
      openChapter(r.e.ch.n, { secId: r.e.sec.id, query: qRaw });
    }
  }));
}

/* ================= Favoritos ================= */
function renderFavorites() {
  const wrap = $('#favorites-list');
  const ids = Object.keys(user.favs).filter((id) => user.favs[id] && user.favs[id].on);
  if (!ids.length) { wrap.innerHTML = '<p class="empty-note">Você ainda não marcou favoritos. Ao ler um capítulo, toque na ⭐ no topo de uma parte para guardá-la aqui.</p>'; return; }
  wrap.innerHTML = ids.map((id) => {
    if (id.indexOf('sec:') === 0) {
      const secId = id.slice(4);
      const ch = book.chapters.find((c) => c.sections.some((s) => s.id === secId));
      if (!ch) return '';
      const sec = ch.sections.find((s) => s.id === secId);
      return '<button type="button" class="result-row" data-fav-open-sec="' + ch.n + ':' + secId + '"><span class="r-where">Capítulo ' + ch.n + ' — ' + esc(ch.title) + '</span><span class="r-text">' + esc(sec.heading || 'Abertura do capítulo') + '</span></button>';
    }
    if (id.indexOf('term:') === 0) {
      const name = id.slice(5);
      return '<button type="button" class="result-row" data-fav-open-term="' + esc(name) + '"><span class="r-where">Glossário</span><span class="r-text">' + esc(name) + '</span></button>';
    }
    return '';
  }).join('');
  $all('[data-fav-open-sec]', wrap).forEach((b) => b.addEventListener('click', () => {
    const parts = b.getAttribute('data-fav-open-sec').split(':');
    openChapter(Number(parts[0]), { secId: parts[1] });
  }));
  $all('[data-fav-open-term]', wrap).forEach((b) => b.addEventListener('click', () => {
    showView('glossary');
    $('#glossary-input').value = b.getAttribute('data-fav-open-term');
    renderGlossary();
  }));
}

/* ================= Folha do avião ================= */
function openFolha() {
  if (!user.unlocked) { toast('A folha do avião é a última página do livro — faz parte do conteúdo completo.'); showView('settings'); return; }
  showView('folha');
  $('#folha-body').innerHTML = '<div class="folha-inner"><div class="tree-mark" aria-hidden="true"></div>' +
    '<p class="folha-intro">' + esc(book.folha.intro) + '</p>' +
    book.folha.lines.map((l) => '<p class="folha-line">' + esc(l) + '</p>').join('') + '</div>';
}

/* ================= Ajustes ================= */
function renderSettings() {
  const wrap = $('#settings-moments');
  wrap.innerHTML = MOMENTS.map((m) =>
    '<button type="button" class="radio-item' + (user.moment === m.id ? ' sel' : '') + '" data-moment="' + m.id + '"><span class="radio-dot" aria-hidden="true"></span><span>' + esc(m.name) + '</span></button>'
  ).join('');
  $all('[data-moment]', wrap).forEach((b) => b.addEventListener('click', () => {
    user.moment = b.getAttribute('data-moment');
    changed();
    renderSettings();
    toast('Momento atualizado.');
  }));
  $all('.seg button').forEach((b) => {
    b.classList.toggle('sel', user.fontSize === b.getAttribute('data-font'));
  });
  $('#unlock-locked').hidden = !!user.unlocked;
  $('#unlock-open').hidden = !user.unlocked;
  $('#conn-url').value = conn.url || '';
  $('#conn-key').value = conn.key || '';
  $('#settings-versions').textContent = footerText();
  updateConnStatus();
}
function applyUserToUI() {
  document.body.classList.toggle('font-small', user.fontSize === 'small');
  document.body.classList.toggle('font-large', user.fontSize === 'large');
  searchIndex = null;
  if (currentView === 'home') renderHome();
  else if (currentView === 'chapters') renderChapters();
  else if (currentView === 'checklists') renderChecklists();
  else if (currentView === 'glossary') renderGlossary();
  else if (currentView === 'favorites') renderFavorites();
  else if (currentView === 'settings') renderSettings();
}
function wireGoto(root) {
  $all('[data-goto]', root).forEach((b) => b.addEventListener('click', () => {
    const v = b.getAttribute('data-goto');
    if (v === 'folha') { openFolha(); return; }
    showView(v);
  }));
}

/* ================= Onboarding ================= */
function showOnboarding() {
  const ob = $('#onboarding');
  ob.hidden = false;
  $('#ob-about').innerHTML = ABOUT_HTML;
  const wrap = $('#ob-moments');
  wrap.innerHTML = MOMENTS.map((m) =>
    '<button type="button" class="radio-item" data-ob-moment="' + m.id + '"><span class="radio-dot" aria-hidden="true"></span><span>' + esc(m.name) + '</span></button>'
  ).join('');
  $all('[data-ob-moment]', wrap).forEach((b) => b.addEventListener('click', () => {
    user.moment = b.getAttribute('data-ob-moment');
    changed();
    obGoStep(2);
  }));
}
function obGoStep(n) {
  [1, 2, 3].forEach((i) => { $('#ob-step-' + i).hidden = i !== n; });
  $('#onboarding').scrollTop = 0;
}
function finishOnboarding() {
  user.onboarded = true;
  changed();
  $('#onboarding').hidden = true;
  showView('home', false);
}

/* ================= Inicialização ================= */
async function loadContent() {
  const res = await fetch('content/book.json');
  if (!res.ok) throw new Error('conteudo');
  book = await res.json();
}
function initStatic() {
  $('#about-body').innerHTML = ABOUT_HTML;
  $('#terms-body').innerHTML = TERMS_HTML;
  $('#more-footer').textContent = footerText();
  $('#app-footer').textContent = footerText();
}
function initEvents() {
  $all('#tabbar button').forEach((b) => b.addEventListener('click', () => { viewStack = []; showView(b.getAttribute('data-tab'), false); }));
  wireGoto(document);
  $('#home-change-moment').addEventListener('click', () => showView('settings'));
  $('#home-continue-btn').addEventListener('click', () => {
    if (user.lastRead) openChapter(chapterById(user.lastRead.ch).n, { secId: user.lastRead.sec });
  });
  $('#reader-back').addEventListener('click', goBack);
  $('#checklist-reset').addEventListener('click', () => {
    if (!currentChecklist) return;
    if (!window.confirm('Recomeçar esta lista? Todos os itens marcados voltam a ficar desmarcados.')) return;
    const ts = Date.now();
    currentChecklist.items.forEach((it) => { user.checks[it.id] = { v: false, ts: ts }; });
    changed();
    openChecklist(currentChecklist.id);
    toast('Lista recomeçada.');
  });
  let gTimer = null;
  $('#glossary-input').addEventListener('input', () => { if (gTimer) clearTimeout(gTimer); gTimer = setTimeout(renderGlossary, 120); });
  let sTimer = null;
  $('#search-input').addEventListener('input', () => { if (sTimer) clearTimeout(sTimer); sTimer = setTimeout(renderSearch, 150); });
  $all('.seg button').forEach((b) => b.addEventListener('click', () => {
    user.fontSize = b.getAttribute('data-font');
    changed();
    applyUserToUI();
    renderSettings();
  }));
  $('#unlock-btn').addEventListener('click', () => {
    const code = ($('#unlock-input').value || '').trim().toUpperCase();
    const msg = $('#unlock-msg');
    if (codeHash(code) === UNLOCK_HASH) {
      user.unlocked = true;
      saveUser(false); // destrave é local: não marca pendência nem viaja pra nuvem
      searchIndex = null;
      msg.textContent = '';
      renderSettings();
      toast('Conteúdo completo liberado. Boa leitura!');
    } else {
      msg.textContent = 'Código não reconhecido. Confira as letras e tente de novo — o código é o que você recebeu na compra.';
      msg.className = 'msg err';
    }
  });
  $('#conn-save').addEventListener('click', () => {
    conn.url = ($('#conn-url').value || '').trim();
    conn.key = ($('#conn-key').value || '').trim();
    saveConn();
    updateConnStatus();
    toast(connReady() ? 'Nuvem salva. Sincronizando…' : 'Nuvem salva (faltam link e chave).');
    if (connReady()) { if (isDirty()) syncPush(); else syncPull(true); }
  });
  $('#conn-push').addEventListener('click', () => { if (connReady()) { toast('Enviando…'); syncPush(); } else toast('Preencha o link e a chave da ponte.'); });
  $('#conn-pull').addEventListener('click', () => { if (connReady()) { toast('Baixando…'); syncPull(true); } else toast('Preencha o link e a chave da ponte.'); });
  $('#terms-ok-btn').addEventListener('click', ackTerms);
  $('#ob-skip').addEventListener('click', () => obGoStep(2));
  $('#ob-next-2').addEventListener('click', () => obGoStep(3));
  $('#ob-start').addEventListener('click', finishOnboarding);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (!connReady()) return;
      if (isDirty()) syncPush(); else syncPull(false);
    } else if (document.visibilityState === 'hidden') {
      if (connReady() && isDirty()) syncPush();
    }
  });
  window.addEventListener('online', () => {
    if (connReady() && isDirty()) syncPush();
  });
  window.addEventListener('focus', () => {
    if (!connReady()) return;
    if (isDirty()) syncPush(); else syncPull(false);
  });
}

(async function init() {
  initEvents();
  try {
    await loadContent();
  } catch (e) {
    $('#home-moment-name').textContent = 'Não foi possível carregar o conteúdo do livro.';
    $('#home-chapters').innerHTML = '<p class="empty-note">Verifique a conexão com a internet e reabra o app. O conteúdo fica guardado no aparelho depois da primeira abertura.</p>';
    return;
  }
  initStatic();
  applyUserToUI();
  if (!user.onboarded) showOnboarding();
  else showView('home', false);
  if (connReady()) { if (isDirty()) syncPush(); else syncPull(true); }
})();
