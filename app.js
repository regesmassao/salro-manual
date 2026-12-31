/* Salro Manual — Brasileiro no Japão · redistribuição celular 2026-12-20
   PWA de leitura do Manual do Brasileiro no Japão.
   Conteúdo: content/book.json (versionado, separado do código).
   Dados do usuário: aparelho + ponte Salro (Apps Script/Drive), padrão da casa. */
'use strict';

const APP_VERSION = '1.17.11'; // holerite dez: sem ajuda moradia, shakai confirmado (Manual fechado) // diagnostico: nao-descendente + geracao nao sei segue pro Working Holiday (mutation historica) // link mágico: botão no e-mail entra logado // segurança 2: CSP, anti-bot invisível, sessão rotativa, URL segura // segurança: conteúdo pago só servidor p/ comprador // suporte na janelinha + backup automático Neon // contador anônimo Cloudflare + "o que faltou?"; diagnóstico/Etapa 1 da v1.5.0, isotipo/ícone preservados
function ico(name, cls){ return '<svg class="salro-ico '+(cls||'')+'" aria-hidden="true" focusable="false"><use href="#ico-'+name+'"></use></svg>'; }
const UNLOCK_HASH = 'db42c08'; // hash simples do código pessoal (piloto consciente — spec §4.2)
const LS_USER = 'sm-user';
const LS_CONN = 'sm-conn';
const LS_DIRTY = 'sm-dirty';
const LS_TERMS = 'sm-terms-ack'; // aviso de Termos visto neste aparelho (local, não sincroniza)
const LS_LAST_SYNC = 'sm-last-sync'; // hora da última sincronização confirmada (selo)

/* Contador anônimo (Cloudflare Worker+D1, v1.6.0): só evento+caminho+versão,
   sem nome, sem id de pessoa, sem valor. Fire-and-forget: se falhar, Manual segue. */
const SALRO_CONTADOR = 'https://salro-contador.salro.workers.dev';
const CONTADOR_CAMINHOS = {'etapa1-nisei':'nisei','etapa1-sansei':'sansei','etapa1-yonsei':'yonsei','etapa1-working-holiday':'working-holiday','wh':'working-holiday','sem':'sem-caminho'};
function salroEvento(evento, caminho){
  try{ fetch(SALRO_CONTADOR+'/evento',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({evento:evento,caminho:CONTADOR_CAMINHOS[caminho]||caminho||'',versao:APP_VERSION}),keepalive:true}).catch(function(){/* rede/resposta falhou: segue com o que já está na tela */}); }catch(e){/* erro opcional ignorado de propósito: o fluxo principal segue */}
}
async function salroFeedback(texto){
  const r=await fetch(SALRO_CONTADOR+'/feedback',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({texto:texto,versao:APP_VERSION})});
  if(!r.ok) throw new Error('feedback nao enviado');
}


/* Conta opcional (v1.7.0): e-mail/senha no Worker salro-auth + Neon.
   Sem conta = tudo local como antes. Token só neste aparelho. Sync = progresso
   (checklist/leitura), nunca código de compra. */
const SALRO_AUTH = 'https://salro-auth.salro.workers.dev';
const LS_CONTA = 'sm-conta';
const LS_ULTIMO_ACESSO = 'sm-ultimo-acesso'; // só o método (e-mail), nunca a senha

/* Botões que respondem (v1.15, reel modelado): carregando→✓, erro treme,
   copiado confirma. Sem segurar/arrastar (leigo idoso), sem vidro. */
function btnOriginal(btn){ if(btn&&!btn.dataset.textoOriginal) btn.dataset.textoOriginal=btn.innerHTML; }
function btnCarregando(btn,texto){ if(!btn)return; btnOriginal(btn); btn.disabled=true; btn.setAttribute('aria-busy','true');
  btn.classList.remove('btn-ok','btn-erro'); btn.classList.add('btn-carregando','selected');
  btn.innerHTML='<span class="btn-spinner" aria-hidden="true"></span> '+texto; }
function btnPronto(btn,texto){ if(!btn)return; btnOriginal(btn); btn.disabled=false; btn.removeAttribute('aria-busy');
  btn.classList.remove('btn-carregando','btn-erro'); btn.classList.add('btn-ok');
  btn.innerHTML='✓ '+texto; setTimeout(()=>{ btn.innerHTML=btn.dataset.textoOriginal; btn.classList.remove('btn-ok','selected'); },2000); }
function btnErro(btn){ if(!btn)return; btnOriginal(btn); btn.disabled=false; btn.removeAttribute('aria-busy');
  btn.classList.remove('btn-carregando','btn-ok'); btn.innerHTML=btn.dataset.textoOriginal; tremer(btn); }
function tremer(el){ if(!el)return; el.classList.remove('treme'); void el.offsetWidth; el.classList.add('treme');
  setTimeout(()=>el.classList.remove('treme'),360); }
async function copiarTexto(texto,btn){
  let ok=false;
  try{ await navigator.clipboard.writeText(texto); ok=true; }catch(e){/* copiar/compartilhar sem permissão: a pessoa faz na mão */}
  if(!ok){ /* iPhone/PWA: clipboard pode recusar; caminho antigo síncrono */
    try{ const ta=document.createElement('textarea'); ta.value=texto; ta.setAttribute('readonly','');
      ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta);
      ta.focus(); ta.select(); ta.setSelectionRange(0,texto.length);
      ok=document.execCommand('copy'); ta.remove(); }catch(e){ ok=false; } }
  if(ok){ btnPronto(btn,'Copiado'); toast('✓ Copiado',2000); }
  else { btnErro(btn); toast('Não deu para copiar agora.',2000); } }
const FORM_ABERTO_EM = Date.now();
function antiBot(){ const a=document.querySelector('[data-armadilha]'); return {armadilha:a?a.value:'',tempoMs:Date.now()-FORM_ABERTO_EM}; }
function urlSegura(u){ try{ const x=new URL(String(u||'')); const ok=['www.moj.go.jp','www.br.emb-japan.go.jp','regesmassao.github.io','salro.com.br','www.salro.com.br'];
  return x.protocol==='https:'&&ok.includes(x.hostname)?x.href:'#'; }catch(e){ return '#'; } }
function contaLer(){ try{ return JSON.parse(localStorage.getItem(LS_CONTA)||'null'); }catch(e){ return null; } }
function contaGuardar(c){ try{ if(c){ localStorage.setItem(LS_CONTA,JSON.stringify(c)); localStorage.setItem(LS_ULTIMO_ACESSO,'email'); } else localStorage.removeItem(LS_CONTA); }catch(e){/* armazenamento do aparelho indisponível: segue sem travar a tela */} contaUI(); }
async function contaApi(rota, metodo, corpo){
  const c=contaLer();
  const r=await fetch(SALRO_AUTH+rota,{method:metodo,headers:{'Content-Type':'application/json',
    ...(c&&c.token?{Authorization:'Bearer '+c.token}:{})},body:corpo?JSON.stringify(corpo):undefined});
  const d=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(d.erro||'Não deu agora. Tente de novo daqui a pouco.');
  if(d.tokenNovo&&c&&c.email) contaGuardar({token:d.tokenNovo,email:c.email});
  return d;
}
let contaSyncTimer=null;
function contaSyncAgendar(){ if(!contaLer())return; clearTimeout(contaSyncTimer);
  contaSyncTimer=setTimeout(()=>{ const p={...user}; delete p.unlocked;
    contaApi('/sync/manual','PUT',{progresso:p}).catch(()=>{/* erro opcional ignorado de propósito: o fluxo principal segue */}); },3000); }
async function contaSyncBaixar(){
  try{ const d=await contaApi('/sync/manual','GET');
    if(d.progresso && (d.progresso.updatedAt||0)>(user.updatedAt||0)){
      const desbloqueado=user.unlocked; user=Object.assign(defaultUser(),d.progresso);
      user.unlocked=desbloqueado; saveUser(false); applyUserToUI(); renderHome();
    } else contaSyncAgendar();
  }catch(e){/* erro opcional ignorado de propósito: o fluxo principal segue */}
}
function contaUI(){
  const c=contaLer(), st=$('#conta-status'), btn=$('#conta-btn'), sair=$('#conta-sair'), ultimo=$('#conta-ultimo');
  if(!st) return;
  let ultimoAcesso=''; try{ ultimoAcesso=localStorage.getItem(LS_ULTIMO_ACESSO)||''; }catch(e){/* armazenamento do aparelho indisponível: segue sem travar a tela */}
  if(ultimo) ultimo.hidden=!(ultimoAcesso==='email'||(c&&c.email));
  if(c&&c.email){ st.textContent='Você está na conta '+c.email+'. Seu progresso é guardado automaticamente.';
    btn.innerHTML=ico('account','inline')+' Minha conta'; if(sair)sair.hidden=false; }
  else { st.textContent='Sem conta, o Manual funciona normal neste celular. Com conta grátis, seu progresso fica guardado e volta se você trocar de celular.';
    btn.innerHTML=ico('account','inline')+' Entrar ou criar conta grátis'; if(sair)sair.hidden=true; }
}
function initConta(){
  const btn=$('#conta-btn'), box=$('#conta-box'); if(!btn||!box) return;
  const msg=t=>{ const m=$('#conta-msg'); if(m)m.textContent=t; };
  const email=()=>($('#conta-email').value||'').trim().toLowerCase();
  const senha=()=>$('#conta-senha').value||'';
  btn.addEventListener('click',()=>{ contaUI(); box.hidden=!box.hidden; btn.setAttribute('aria-expanded',String(!box.hidden));
    btn.classList.toggle('selected',!box.hidden); if(!box.hidden)$('#conta-email-link').focus(); });
  async function entrar(rota,okMsg,btn){ msg('Um momento…'); btnCarregando(btn,rota.includes('criar')?'Criando conta…':'Entrando…');
    try{ const d=await contaApi(rota,'POST',{email:email(),senha:senha(),...antiBot()});
      contaGuardar({token:d.token,email:d.email}); msg(okMsg); btnPronto(btn,rota.includes('criar')?'Conta criada':'Você entrou'); contaSyncBaixar(); contaProdutos();
    }catch(e){ msg(e.message); btnErro(btn); tremer($('#conta-box')); } }
  $('#conta-entrar').addEventListener('click',()=>entrar('/conta/entrar','Pronto! Você entrou. Progresso guardado na conta.',$('#conta-entrar')));
  $('#conta-criar').addEventListener('click',()=>entrar('/conta/criar','Conta criada! Seu progresso agora fica guardado.',$('#conta-criar')));
  $('#conta-esqueci').addEventListener('click',async()=>{ const b=$('#conta-esqueci'); msg('Um momento…'); btnCarregando(b,'Enviando código…');
    try{ const d=await contaApi('/senha/esqueci','POST',{email:email(),...antiBot()});
      $('#conta-reset').hidden=false; msg(d.aviso||'Confira seu e-mail.'); btnPronto(b,'Código enviado'); $('#conta-codigo').focus();
    }catch(e){ msg(e.message); btnErro(b); } });
  $('#conta-redefinir').addEventListener('click',async()=>{ const b=$('#conta-redefinir'); msg('Um momento…'); btnCarregando(b,'Criando senha…');
    try{ const d=await contaApi('/senha/redefinir','POST',{email:email(),
        codigo:($('#conta-codigo').value||'').trim(),senha:$('#conta-senha-nova').value||''});
      contaGuardar({token:d.token,email:d.email}); $('#conta-reset').hidden=true;
      msg('Senha nova criada e você já entrou.'); btnPronto(b,'Senha criada'); contaSyncBaixar();
    }catch(e){ msg(e.message); btnErro(b); tremer($('#conta-codigo')); } });
  $('#conta-sair').addEventListener('click',async()=>{
    try{ await contaApi('/conta/sair','POST',{}); }catch(e){/* erro opcional ignorado de propósito: o fluxo principal segue */}
    contaGuardar(null); user.unlocked=false; try{localStorage.removeItem('sm-conteudo-pago');}catch(e){/* armazenamento do aparelho indisponível: segue sem travar a tela */} saveUser(false); msg('Você saiu. Seu progresso continua neste celular.'); setTimeout(()=>location.reload(),600); });
  const btnLink=$('#conta-link-magico');
  if(btnLink) btnLink.addEventListener('click',async()=>{
    const campo=$('#conta-email-link'), mLink=$('#conta-link-msg');
    const emailLink=(campo.value||'').trim().toLowerCase();
    const msgLink=t=>{ if(mLink)mLink.textContent=t; };
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailLink)){ msgLink('Digite seu e-mail da compra aqui em cima, depois toque no botão.'); campo.focus(); tremer(campo); return; }
    msgLink('Um momento…'); btnCarregando(btnLink,'Enviando link…');
    try{ const d=await contaApi('/conta/link-magico/pedir','POST',{email:emailLink,...antiBot()});
      msgLink(d.aviso||'Pronto! Abra seu e-mail e toque no botão vermelho para entrar.'); btnPronto(btnLink,'Link enviado');
    }catch(e){ msgLink(e.message); btnErro(btnLink); } });
  contaUI();
  /* Link mágico do e-mail (#acesso=TOKEN): entra logado sem digitar.
     Token sai da barra de endereço na hora; uso único no servidor. */
  const mAcesso=(location.hash||'').match(/acesso=([A-Za-z0-9_-]{20,128})/);
  if(mAcesso){
    try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){/* navegação opcional falhou: a tela atual continua válida */}
    msg('Entrando pela sua compra…');
    contaApi('/conta/link-magico','POST',{token:mAcesso[1]})
      .then(d=>{ contaGuardar({token:d.token,email:d.email});
        msg('Pronto! Você entrou com '+d.email+'. Seu acesso já está liberado.');
        toast('✓ Você entrou. Manual liberado.',3500);
        contaSyncBaixar(); contaProdutos(); })
      .catch(e=>{ msg(e.message); box.hidden=false; });
  } else if(contaLer()){ contaSyncBaixar(); contaProdutos(); }
}
function aplicarConteudoPago(p){ if(!p||!book) return;
  (p.chapters||[]).forEach(pc=>{ const c=book.chapters.find(x=>x.id===pc.id); if(c) c.sections=pc.sections; });
  (p.glossary||[]).forEach(pg=>{ const g=book.glossary.find(x=>x.name===pg.name); if(g) g.desc=pg.desc; });
  (p.checklists||[]).forEach(pc=>{ const c=book.checklists.find(x=>x.id===pc.id); if(c) c.items=pc.items; });
  if(p.folha) book.folha=p.folha; searchIndex=null; }
async function contaConteudoPago(){
  try{ const d=await contaApi('/conteudo/manual','GET');
    try{ localStorage.setItem('sm-conteudo-pago',JSON.stringify(d.conteudo)); }catch(e){/* armazenamento do aparelho indisponível: segue sem travar a tela */}
    aplicarConteudoPago(d.conteudo); renderHome();
  }catch(e){/* armazenamento do aparelho indisponível: segue sem travar a tela */} }
async function contaProdutos(){
  try{ const d=await contaApi('/conta/eu','GET');
    const liberado=(d.liberados||[]).includes('manual');
    if(liberado) contaConteudoPago();
    else { try{ localStorage.removeItem('sm-conteudo-pago'); }catch(e){/* armazenamento do aparelho indisponível: segue sem travar a tela */} }
    if(liberado!==!!user.unlocked){ user.unlocked=liberado; saveUser(false); applyUserToUI(); renderHome(); }
    const st=$('#conta-status');
    if(st&&liberado) st.textContent='Você está na conta '+d.email+'. Manual completo liberado pela sua compra — sem código.';
  }catch(e){/* erro opcional ignorado de propósito: o fluxo principal segue */}
}

const MOMENTS = [
  { id: 'brasil',  name: 'Ainda no Brasil — planejando',        chapters: [1, 10, 11] },
  { id: 'cheguei', name: 'Cheguei — primeiros 14 dias',         chapters: [2, 3, 9] },
  { id: 'emprego', name: 'Primeiro emprego e primeiro salário', chapters: [4, 5, 6] },
  { id: 'vida',    name: 'A vida andando',                      chapters: [7, 8, 6] },
  { id: 'familia', name: 'Família e longo prazo',               chapters: [10, 11] }
];
const FREE_CHECKLIST = 'embarcar';
/* Storyboard do passo difícil (estudo 9 sites, 60fps — 2026-12-20): quadros
   FIXOS tela/toque/resultado, para reler parado no ATM. Conteúdo só do que o
   Capítulo 5 já diz (Wise + Yucho + ATM do konbini Family Mart). Nenhum nome
   de botão da tela do ATM foi inventado: os rótulos do ATM ainda não foram
   conferidos visualmente, e o quadro diz isso (confirmação pendente). */
const STORYBOARDS = {
  'cap5-s7': {
    title: 'Storyboard: mandar dinheiro para o Brasil pelo Wise',
    intro: 'Quatro quadros fixos. Leia um quadro de cada vez: o que aparece na tela, onde você toca e o que acontece. O texto completo continua logo abaixo.',
    frames: [
      { tela: 'O aplicativo do Wise aberto no celular.',
        toque: 'Toque em “adicionar”.',
        resultado: 'Você escolhe quanto quer depositar.' },
      { tela: 'O ATM (caixa eletrônico) do konbini Family Mart, com a sua conta do Yucho (o banco do correio).',
        toque: 'Faça o depósito do valor que você escolheu no quadro 1.',
        resultado: 'O depósito é feito e o dinheiro cai no Wise.' },
      { tela: 'O aplicativo do Wise, antes de enviar.',
        toque: 'Confira o nome: o nome da conta que envia (Wise) tem que ser o mesmo da conta que recebe (banco lá no Brasil).',
        resultado: 'Nomes iguais, pode seguir. Nome diferente é o detalhe que não pode errar.' },
      { tela: 'O aplicativo do Wise, depois que o dinheiro já caiu.',
        toque: 'Envie para o banco lá no Brasil.',
        resultado: 'A taxa é pequena e já vem informada no ato da transferência. No relato deste Manual, cai em segundos.' }
    ],
    pending: 'Confirmação pendente: os nomes dos botões na tela do ATM ainda não foram conferidos visualmente. Por isso nenhum nome de botão do ATM está escrito aqui — na hora, leia a tela do ATM com calma e confirme o valor antes de concluir o depósito.'
  }
};
function storyboardHtml(secId) {
  const sb = STORYBOARDS[secId];
  if (!sb) return '';
  return '<div class="storyboard" aria-label="' + esc(sb.title) + '">' +
    '<p class="sb-title">' + esc(sb.title) + '</p>' +
    '<p class="sb-intro">' + esc(sb.intro) + '</p>' +
    sb.frames.map((f, i) =>
      '<div class="sb-frame"><span class="sb-n" aria-hidden="true">' + (i + 1) + '</span>' +
      '<dl class="sb-rows">' +
      '<div class="sb-row"><dt>Tela</dt><dd>' + esc(f.tela) + '</dd></div>' +
      '<div class="sb-row sb-touch"><dt>Toque</dt><dd>' + esc(f.toque) + '</dd></div>' +
      '<div class="sb-row"><dt>Resultado</dt><dd>' + esc(f.resultado) + '</dd></div>' +
      '</dl></div>').join('') +
    (sb.pending ? '<p class="sb-pending">' + ico('warning','inline') + ' ' + esc(sb.pending) + '</p>' : '') +
    '</div>';
}
/* Etiqueta por momento (estudo 9 sites, Inspora): uma etiqueta só, no topo da
   leitura, dizendo em que momento da vida aquele capítulo entra. Reusa os
   MOMENTS que já existem; capítulo 12 é referência de sempre. */
function momentTagForChapter(n) {
  if (n === 12) return 'Sempre à mão — referência';
  const m = MOMENTS.find((x) => x.chapters.indexOf(n) >= 0);
  return m ? m.name : '';
}
function renderFooters() {
  $all('.footer-version').forEach((el) => { el.textContent = footerText(); });
}
/* Janelinhas do Início (redistribuição 2026-12-20): entrada por momento da vida,
   reusando só capítulos que já existem — nenhum conteúdo novo. Tocar abre só os
   capítulos daquela janelinha; o sumário completo continua na aba Capítulos. */
const HOME_WINDOWS = [
  { id: 'cheguei-agora',    icon: 'arrived', name: 'Cheguei agora',    chapters: [2, 7, 9] },
  { id: 'primeiro-emprego', icon: 'job', name: 'Primeiro emprego', chapters: [4, 6] },
  { id: 'moradia',          icon: 'home', name: 'Moradia',          chapters: [3, 8] },
  { id: 'dinheiro',         icon: 'money', name: 'Dinheiro',         chapters: [5, 11] },
  { id: 'documentos',       icon: 'documents', name: 'Documentos',       chapters: [1, 2, 12] }
];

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
  '<h3>Privacidade</h3>',
  '<p>Sem conta, seu progresso fica só neste celular. Com conta, guardamos seu e-mail e seu progresso para ele voltar em outro celular. A contagem de uso do Manual é anônima: só o evento, o caminho e a versão, sem seu nome.</p>',
  '<p>Ao usar este app, você concorda com estes termos.</p>',
  '<p><em>Última atualização: 4 de dezembro de 2026.</em></p>'
].join('');

/* ================= Estado ================= */
let book = null;          // conteúdo (book.json)
let problemas = [];       // índice problema -> destino (content/problemas.json, offline)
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
           read: {}, checks: {}, favs: {}, lastRead: null, etapaPath: null, updatedAt: 0 };
}
function loadUser() {
  try {
    const raw = localStorage.getItem(LS_USER);
    if (raw) { const u = Object.assign(defaultUser(), JSON.parse(raw)); return u; }
  } catch (e) {/* dado guardado inválido: segue com o padrão seguro */}
  return defaultUser();
}
function saveUser(touch) {
  if (touch !== false) user.updatedAt = Date.now();
  try { localStorage.setItem(LS_USER, JSON.stringify(user)); } catch (e) {/* dado guardado inválido: segue com o padrão seguro */}
}
function loadConn() {
  try {
    const raw = localStorage.getItem(LS_CONN);
    if (raw) { const c = JSON.parse(raw); if (c && c.url) return { url: c.url, key: c.key || '' }; }
  } catch (e) {/* dado guardado inválido: segue com o padrão seguro */}
  return { url: '', key: '' };
}
function saveConn() { try { localStorage.setItem(LS_CONN, JSON.stringify(conn)); } catch (e) {/* dado guardado inválido: segue com o padrão seguro */} }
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
function toast(msg, duracao) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, duracao || 2600);
}
function chapterByN(n) { return book ? book.chapters.find((c) => c.n === n) || null : null; }
function chapterById(id) { return book ? book.chapters.find((c) => c.id === id) || null : null; }
function isChapterFree(ch) { return !!ch && (ch.free || user.unlocked); }
function isTermFree(term) { return user.unlocked || !!term.cap1; }
function isChecklistFree(cl) { return user.unlocked || cl.id === FREE_CHECKLIST || cl.id.indexOf('etapa1-') === 0; } // Etapa 1 (básico da lei) é a primeira coisa do usuário: grátis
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
  try { localStorage.setItem(LS_DIRTY, '1'); } catch (e) {/* armazenamento do aparelho indisponível: segue sem travar a tela */}
  schedulePush();
  contaSyncAgendar();
  updateConnStatus();
}
function isDirty() { try { return localStorage.getItem(LS_DIRTY) === '1'; } catch (e) { return false; } }
/* Aviso de Termos de Uso: aparece na tela inicial só até a pessoa tocar em
   "Entendi" neste aparelho. "Ler os Termos" NÃO marca como visto. */
function termsAcked() { try { return localStorage.getItem(LS_TERMS) === '1'; } catch (e) { return true; } }
function ackTerms() { try { localStorage.setItem(LS_TERMS, '1'); } catch (e) {/* armazenamento do aparelho indisponível: segue sem travar a tela */} updateTermsNotice(); }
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
  try { localStorage.setItem(LS_LAST_SYNC, String(syncState.lastSyncAt)); } catch (e) {/* armazenamento do aparelho indisponível: segue sem travar a tela */}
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
      try { localStorage.removeItem(LS_DIRTY); } catch (e) {/* armazenamento do aparelho indisponível: segue sem travar a tela */}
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
  if (seedCloud) { try { localStorage.setItem(LS_DIRTY, '1'); } catch (e) {/* armazenamento do aparelho indisponível: segue sem travar a tela */} syncPush(); }
}
function updateConnStatus() {
  const el = $('#conn-status');
  const pill = $('#sync-pill');
  const hhmm = syncState.lastSyncAt
    ? String(new Date(syncState.lastSyncAt).getHours()).padStart(2, '0') + ':' + String(new Date(syncState.lastSyncAt).getMinutes()).padStart(2, '0')
    : '';
  let pillText, pillClass, msg, msgClass;
  if (!connReady()) {
    pillText = ico('cloud','inline') + ' nuvem não ligada'; pillClass = 'sync-pill off';
    msg = 'Nuvem não configurada.'; msgClass = 'msg';
  } else if (syncState.busy) {
    pillText = ico('cloud','inline') + ' sincronizando…'; pillClass = 'sync-pill busy';
    msg = 'Sincronizando…'; msgClass = 'msg';
  } else if (isDirty()) {
    pillText = syncState.failed ? ico('warning','inline') + ' pendente — tento de novo' : ico('cloud','inline') + ' pendente — enviando já já';
    pillClass = 'sync-pill warn';
    msg = syncState.failed ? 'Alterações aguardando envio (sem conexão com a ponte — tento de novo sozinho).' : 'Alterações aguardando envio.';
    msgClass = 'msg';
  } else if (hhmm) {
    pillText = ico('cloud','inline') + ' sincronizado · ' + hhmm; pillClass = 'sync-pill ok';
    msg = 'Sincronizado às ' + hhmm + '.'; msgClass = 'msg ok';
  } else {
    pillText = ico('cloud','inline') + ' nuvem ligada'; pillClass = 'sync-pill ok';
    msg = 'Nuvem configurada.'; msgClass = 'msg';
  }
  if (pill) { pill.innerHTML = pillText; pill.className = pillClass; }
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
    b.classList.toggle('active', t === name || (t === 'home' && name === 'diagnostico') || (t === 'more' && ['search', 'favorites', 'folha', 'about', 'terms', 'settings'].indexOf(name) >= 0) || (t === 'chapters' && name === 'reader') || (t === 'checklists' && name === 'checklist'));
  });
  window.scrollTo(0, 0);
  if (name === 'home') renderHome();
  if (name === 'diagnostico') renderDiagnostico();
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
  const right = !free ? '<span class="ch-lock" aria-label="Conteúdo completo">' + ico('lock') + '</span>'
    : (pct === 100 ? '<span class="ch-done" aria-label="Capítulo lido">✓</span>' : '');
  const meta = !free ? 'Conteúdo completo — toque para saber como liberar' : (pct > 0 ? pct + '% lido' : 'Não iniciado');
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
      if (!isChapterFree(ch)) { tremer(b); toast('Bloqueado: este capítulo é do Manual completo. Comprou? Entre com o e-mail da compra e libera sozinho.'); setTimeout(()=>showView('settings'),900); return; }
      openChapter(ch.n);
    });
  });
}

/* ================= Início ================= */
let heroCounted = false;
function animateHeroProgress(pct) {
  const el = $('#home-progress-text');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroCounted || reduced || pct === 0) { el.textContent = pct + '% lido'; heroCounted = true; return; }
  heroCounted = true;
  const start = performance.now();
  const dur = 350; // regra da casa: 100-350ms, uma vez, termina exato
  function step(now) {
    const k = Math.min(1, (now - start) / dur);
    el.textContent = Math.round(pct * k) + '% lido';
    if (k < 1) requestAnimationFrame(step);
    else el.textContent = pct + '% lido';
  }
  requestAnimationFrame(step);
}

function etapa1Lista(){ if(!book||!user.etapaPath) return null;
  return book.checklists.find(c=>c.id===user.etapaPath)||null; }
function renderEtapa1Progresso(){
  const fill=$('#etapa1-fill'), txt=$('#etapa1-texto'), prox=$('#etapa1-proximo');
  if(!fill||!txt) return;
  const cl=etapa1Lista();
  if(!cl){ fill.style.transform='scaleX(0)'; txt.textContent='Escolha seu caminho acima para começar.';
    if(prox)prox.textContent=''; return; }
  const feitos=cl.items.filter(it=>user.checks[it.id]&&user.checks[it.id].v);
  const pct=cl.items.length?Math.round(feitos.length/cl.items.length*100):0;
  fill.style.transform='scaleX('+(pct/100)+')';
  $('#etapa1-track').setAttribute('aria-valuenow',String(pct));
  txt.textContent=pct+'% da Etapa 1 ('+feitos.length+' de '+cl.items.length+' documentos)';
  const proximo=cl.items.find(it=>!(user.checks[it.id]&&user.checks[it.id].v));
  if(prox) prox.textContent=proximo?('Próximo documento: '+proximo.text):'Etapa 1 completa. Parabéns!';
  const lem=localStorage.getItem('sm-lembrete-etapa1');
  const msg=$('#etapa1-lembrete-msg');
  if(msg&&lem&&Number(lem)<=Date.now()&&proximo)
    msg.innerHTML=ico('bell','inline')+' Lembrete: hoje é dia de juntar o próximo documento da Etapa 1.';
}
function initEtapa1Progresso(){
  const abrir=$('#etapa1-abrir'), lem=$('#etapa1-lembrete');
  if(abrir) abrir.addEventListener('click',()=>{ abrir.classList.add('selected');
    if(user.etapaPath) openChecklist(user.etapaPath);
    else toast('Escolha seu caminho na Etapa 1 primeiro.'); });
  if(lem) lem.addEventListener('click',async()=>{ lem.classList.add('selected');
    const amanha=new Date(); amanha.setDate(amanha.getDate()+1); amanha.setHours(9,0,0,0);
    try{ localStorage.setItem('sm-lembrete-etapa1',String(amanha.getTime())); }catch(e){/* armazenamento do aparelho indisponível: segue sem travar a tela */}
    if('Notification' in window && Notification.permission==='default'){
      try{ await Notification.requestPermission(); }catch(e){/* armazenamento do aparelho indisponível: segue sem travar a tela */} }
    const msg=$('#etapa1-lembrete-msg');
    if(msg) msg.textContent='Lembrete marcado para amanhã às 9h. Ao abrir o Manual, ele aparece aqui.';
    btnPronto(lem,'Lembrete marcado'); toast('Lembrete marcado para amanhã às 9h.'); });
}
function renderHome() {
  const m = MOMENTS.find((x) => x.id === user.moment);
  var _hmn=$('#home-moment-name'); if(_hmn)_hmn.textContent = m ? m.name : 'Escolha seu momento para começar';
  const pct = totalProgress();
  $('#home-progress-fill').style.transform = 'scaleX(' + (pct / 100) + ')';
  $('#home-progress-track').setAttribute('aria-valuenow', String(pct));
  animateHeroProgress(pct);
  const cont = $('#home-continue-card');
  if (user.lastRead && chapterById(user.lastRead.ch)) {
    const ch = chapterById(user.lastRead.ch);
    $('#home-continue-title').textContent = 'Capítulo ' + ch.n + ' — ' + ch.title;
    cont.hidden = false;
  } else { cont.hidden = true; }
  var supBtn=$('#suporte-btn'), supBox=$('#suporte-box');
  if(supBtn&&supBox&&!supBtn.dataset.ligado){ supBtn.dataset.ligado='1'; supBtn.addEventListener('click',function(){
    supBox.hidden=!supBox.hidden; supBtn.classList.toggle('selected',!supBox.hidden);
    supBtn.setAttribute('aria-expanded',String(!supBox.hidden));
    var c=contaLer(), em=$('#suporte-email'); if(c&&c.email&&em&&!em.value) em.value=c.email;
  }); }
  var supSend=$('#suporte-enviar');
  if(supSend&&!supSend.dataset.ligado){ supSend.dataset.ligado='1'; supSend.addEventListener('click',async function(){
    var m=$('#suporte-msg'), texto=($('#suporte-texto').value||'').trim();
    if(texto.length<3){ m.textContent='Escreva sua dúvida em poucas palavras.'; m.className='msg err'; tremer($('#suporte-texto')); return; }
    btnCarregando(supSend,'Enviando…'); m.textContent='Enviando…'; m.className='msg';
    try{
      var c=contaLer(), headers={'Content-Type':'application/json'};
      if(c&&c.token) headers.Authorization='Bearer '+c.token;
      var r=await fetch(SALRO_AUTH+'/suporte',{method:'POST',headers:headers,
        body:JSON.stringify({email:($('#suporte-email').value||'').trim(),produto:$('#suporte-produto').value,mensagem:texto,...antiBot()})});
      var d=await r.json().catch(function(){return{};});
      if(!r.ok) throw new Error(d.erro||'Não foi possível enviar agora.');
      $('#suporte-texto').value=''; m.textContent='✓ '+(d.aviso||'Recebido!'); m.className='msg ok'; btnPronto(supSend,'Enviado');
    }catch(e){ m.textContent=e.message+' Confira a internet e toque em Enviar de novo.'; m.className='msg err'; btnErro(supSend); }
  }); }
  $all('[data-etapa-path]').forEach((b) => b.classList.toggle('selected', b.getAttribute('data-etapa-path') === user.etapaPath));
  renderEtapa1Progresso();
  renderHomeWindows();
  renderHomeProblems();
  renderFooters();
  updateTermsNotice();
}

let openWindowId = null;
function renderHomeWindows() {
  const grid = $('#home-windows');
  const panel = $('#home-window-panel');
  if (!grid || !panel) return;
  grid.innerHTML = HOME_WINDOWS.map((w, i) =>
    '<button type="button" class="window-tile' + (i === HOME_WINDOWS.length - 1 ? ' wide' : '') + '"' +
    ' data-home-window="' + w.id + '" aria-expanded="' + (openWindowId === w.id ? 'true' : 'false') + '">' +
    '<span class="w-ico" aria-hidden="true">' + ico(w.icon) + '</span>' +
    '<span class="w-name">' + esc(w.name) + '</span>' +
    '<span class="w-meta">Capítulos ' + w.chapters.join(' · ') + '</span></button>'
  ).join('');
  $all('[data-home-window]', grid).forEach((b) => b.addEventListener('click', () => {
    const id = b.getAttribute('data-home-window');
    openWindowId = openWindowId === id ? null : id; // tocar de novo fecha
    renderHomeWindows();
    if (openWindowId) panel.scrollIntoView({ block: 'nearest' });
  }));
  const w = HOME_WINDOWS.find((x) => x.id === openWindowId);
  if (!w) { panel.hidden = true; panel.innerHTML = ''; return; }
  panel.hidden = false;
  panel.innerHTML = '<h3>' + ico(w.icon,'inline') + ' ' + esc(w.name) + '</h3>' +
    w.chapters.map((n) => { const ch = chapterByN(n); return ch ? chapterRowHtml(ch) : ''; }).join('');
  wireChapterRows(panel);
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
    '<button type="button" class="chapter-row" data-goto-folha="1"><span class="ch-n seal-soft">✈️</span><span class="ch-main"><span class="ch-title">A folha do avião</span><span class="ch-meta">' + (user.unlocked ? 'A última página do livro' : 'Conteúdo completo') + '</span></span>' + (user.unlocked ? '' : '<span class="ch-lock">' + ico('lock') + '</span>') + '</button></div>';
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
  if (!isChapterFree(ch)) { toast('Bloqueado: este capítulo é do Manual completo. Comprou? Entre com o e-mail da compra e libera sozinho.'); showView('settings'); return; }
  currentChapter = ch;
  salroEvento('capitulo_abriu','');
  showView('reader');
  $('#reader-back').textContent = opts.fromSearch ? '‹ Voltar à busca' : '‹ Voltar';
  $('#reader-title').textContent = 'Capítulo ' + ch.n + ' — ' + ch.title;
  const tag = $('#reader-moment-tag');
  if (tag) { const t = momentTagForChapter(ch.n); tag.textContent = t; tag.hidden = !t; }
  const body = $('#reader-body');
  body.innerHTML = ch.sections.map((sec, i) => {
    const favOn = user.favs['sec:' + sec.id] && user.favs['sec:' + sec.id].on;
    const read = sectionRead(sec.id);
    const title = sec.heading || 'Abertura do capítulo';
    return '<article class="reader-section' + (read ? ' done' : '') + '" id="sec-' + sec.id + '" data-section="' + sec.id + '">' +
      '<div class="step-head-row">' +
      '<label class="step-head">' +
      '<span class="step-n" aria-hidden="true">' + (read ? '✓' : (i + 1)) + '</span>' +
      '<input type="checkbox" class="step-check" data-step-check="' + sec.id + '"' + (read ? ' checked' : '') +
      ' aria-label="Marcar o passo ' + (i + 1) + ' como lido: ' + esc(title) + '">' +
      '<span class="step-head-text"><span class="step-kicker">Passo ' + (i + 1) + ' de ' + ch.sections.length + (read ? ' · lido ✓' : '') + '</span>' +
      '<h3>' + esc(title) + '</h3></span></label>' +
      '<button type="button" class="fav-btn' + (favOn ? ' on' : '') + '" data-fav-sec="' + sec.id + '" aria-label="Favoritar esta parte">' + ico('favorites') + '</button></div>' +
      storyboardHtml(sec.id) +
      '<div class="reader-body">' + sec.html + '</div>' +
      '</article>';
  }).join('');
  const extra = $('#reader-extra');
  extra.innerHTML = '<div class="mais-acoes"><button type="button" class="btn mais-acoes-btn" id="reader-mais" aria-expanded="false" aria-label="Mais ações deste capítulo">+ Mais ações</button>'+
    '<div class="mais-acoes-box" id="reader-mais-box" hidden>'+
    '<button type="button" class="btn ghost" id="reader-copiar">Copiar link do Manual</button>'+
    '<button type="button" class="btn ghost" id="reader-buscar">Buscar um problema</button>'+
    '<button type="button" class="btn ghost" id="reader-suporte">Falar com o suporte</button></div></div>';
  const maisBtn=$('#reader-mais'), maisBox=$('#reader-mais-box');
  maisBtn.addEventListener('click',()=>{ maisBox.hidden=!maisBox.hidden; maisBtn.setAttribute('aria-expanded',String(!maisBox.hidden));
    maisBtn.classList.toggle('selected',!maisBox.hidden); maisBtn.textContent=maisBox.hidden?'+ Mais ações':'− Fechar ações'; });
  $('#reader-copiar').addEventListener('click',(e)=>copiarTexto('https://regesmassao.github.io/salro-manual/',e.currentTarget));
  $('#reader-buscar').addEventListener('click',()=>showView('search'));
  $('#reader-suporte').addEventListener('click',()=>{ showView('home',false); setTimeout(()=>{ const b=$('#suporte-btn'); if(b){ b.scrollIntoView(); if($('#suporte-box').hidden)b.click(); } },80); });
  if (ch.n === 12) {
    extra.innerHTML += '<div class="reader-extra-btns">' +
      '<button type="button" class="btn" data-goto="glossary">' + ico('glossary','inline') + ' Abrir o glossário</button>' +
      '<button type="button" class="btn" data-goto="checklists">✅ Abrir os checklists</button>' +
      '<button type="button" class="btn" id="reader-folha-btn">' + ico('plane','inline') + ' Ler a folha do avião</button></div>';
    wireGoto(extra);
    $('#reader-folha-btn').addEventListener('click', openFolha);
  }
  updateReaderProgress();
  $all('[data-fav-sec]', body).forEach((b) => b.addEventListener('click', () => toggleFav('sec:' + b.getAttribute('data-fav-sec'), b)));
  $all('[data-step-check]', body).forEach((input) => input.addEventListener('change', () => {
    setStepRead(input.getAttribute('data-step-check'), input.checked, input.closest('.reader-section'));
  }));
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
  const done = currentChapter.sections.filter((s) => sectionRead(s.id)).length;
  $('#reader-progress-fill').style.transform = 'scaleX(' + (pct / 100) + ')';
  const track = $('#reader-progress-track');
  if (track) track.setAttribute('aria-valuenow', String(pct));
  $('#reader-progress-text').textContent =
    done + ' de ' + currentChapter.sections.length + ' passos lidos · ' + pct + '% deste capítulo';
  const next = $('#reader-next');
  if (!next) return;
  if (done < currentChapter.sections.length) next.textContent = 'Próximo passo ↓';
  else if (chapterByN(currentChapter.n + 1)) next.textContent = 'Próximo capítulo →';
  else next.textContent = 'Voltar ao Início';
}
/* Check no passo → progresso avança na hora e % visível (recompensa sem casino:
   sem streak, sem confete, sem notificação). Estado fica no aparelho (user.read,
   mesmo padrão de storage/sync que já existia). */
function setStepRead(secId, on, article) {
  const wasComplete = currentChapter && chapterProgress(currentChapter) === 100;
  user.read[secId] = { on: !!on, ts: Date.now() };
  if (article) {
    article.classList.toggle('done', !!on);
    const seal = $('.step-n', article);
    if (seal && currentChapter) {
      const j = currentChapter.sections.findIndex((s) => s.id === secId);
      seal.textContent = on ? '✓' : String(j + 1);
    }
    if (on) {
      article.classList.remove('just-confirmed');
      void article.offsetWidth; // reinicia a animação curta do ✓
      article.classList.add('just-confirmed');
      setTimeout(() => article.classList.remove('just-confirmed'), 260);
    }
    const kicker = $('.step-kicker', article);
    if (kicker && currentChapter) {
      const i = currentChapter.sections.findIndex((s) => s.id === secId);
      kicker.textContent = 'Passo ' + (i + 1) + ' de ' + currentChapter.sections.length + (on ? ' · lido ✓' : '');
    }
  }
  changed();
  updateReaderProgress();
  if (!wasComplete && currentChapter && chapterProgress(currentChapter) === 100) {
    toast('Capítulo completo ✓');
  }
}
function readerNext() {
  if (!currentChapter) return;
  const pending = currentChapter.sections.find((s) => !sectionRead(s.id));
  if (pending) {
    const target = document.getElementById('sec-' + pending.id);
    if (!target) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    target.classList.add('flash');
    setTimeout(() => target.classList.remove('flash'), 1600);
    return;
  }
  const nextCh = chapterByN(currentChapter.n + 1);
  if (!nextCh) { showView('home'); return; }
  if (!isChapterFree(nextCh)) {
    toast('O próximo capítulo faz parte do conteúdo completo.');
    showView('settings');
    return;
  }
  openChapter(nextCh.n);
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

/* ================= Diagnóstico "Descubra seu caminho" (v1.5.0) =================
   Protótipo aprovado 23/12/2026 integrado à Etapa 1: 16 perguntas, uma por
   tela, resultado com caminho provável / onde trava / próximos 3 passos /
   documentos / custo "a conferir" (sem inventar número) / fonte oficial.
   Grátis, sem destrave. As respostas ficam SÓ na memória desta abertura:
   não salvam no aparelho, não vão pra nuvem (a pergunta de antecedentes
   promete isso na tela). Sem promessa de visto: quem decide é o governo
   japonês. Custos R$ e ¥ sempre separados. */
const DIAG_QUESTIONS=[
{id:"desc",q:"Você é descendente de japonês?",help:"Descendente é quem tem pai, mãe, avô, avó, bisavô ou bisavó japonês.",opts:[["sim","Sim, sou descendente"],["nao","Não sou descendente"],["naosei","Não sei"]]},
{id:"geracao",q:"Quem é o japonês da sua família?",help:"Pense na pessoa japonesa mais próxima de você na família.",opts:[["pai","Meu pai ou minha mãe"],["avo","Meu avô ou minha avó"],["bisavo","Meu bisavô ou minha bisavó"],["outro","Outra pessoa"],["naosei","Não sei"]]},
{id:"koseki",q:"Você sabe onde está registrado o koseki dessa pessoa no Japão?",help:"Koseki é o registro da família no Japão. É o documento que prova a ligação.",opts:[["tenho","Já tenho o koseki"],["cidade","Sei a cidade do registro"],["naosei","Não sei"]]},
{id:"cadeia",q:"Os documentos que ligam essa pessoa até você estão completos?",help:"São as certidões de nascimento e casamento de cada geração, com os nomes iguais.",opts:[["sim","Sim, está tudo completo"],["falta","Falta algum documento"],["nome","Tem nome diferente em algum documento"],["naosei","Não sei"]]},
{id:"idade",q:"Qual é a sua idade hoje?",help:"A idade decide alguns caminhos: Working Holiday é de 18 a 30 anos. Yonsei é de 18 a 35 anos.",type:"number",opts:[["naosei","Não sei / prefiro não dizer"]]},
{id:"mora",q:"Você mora no Brasil hoje?",help:"Isso decide em qual consulado você pede e se pode pedir o Working Holiday.",opts:[["sim","Sim, moro no Brasil"],["nao","Não, moro fora do Brasil"],["naosei","Não sei"]],extra:{id:"cidade",label:"Em qual estado e cidade? (pode deixar em branco)",ph:"Ex.: Paraná, Curitiba"}},
{id:"whantes",q:"Você já recebeu o visto Working Holiday do Japão alguma vez?",help:"Working Holiday é o visto de férias-trabalho. Ele só é dado uma única vez.",opts:[["sim","Sim, já recebi"],["nao","Não, nunca recebi"],["naosei","Não sei"]]},
{id:"passaporte",q:"Você já tem passaporte brasileiro válido?",help:"Válido quer dizer: dentro do prazo, sem estar vencido.",opts:[["sim","Sim, tenho e está válido"],["nao","Não tenho"],["vencido","Tenho, mas está vencido"],["naosei","Não sei"]]},
{id:"garantidor",q:"Tem alguém no Japão que pode garantir ou apoiar você no começo?",help:"Essa pessoa se chama garantidor. Para bisneto, se chama supporter. Sem essa pessoa, alguns pedidos travam.",opts:[["parente","Sim, um parente"],["conhecido","Sim, um conhecido"],["empregador","Sim, um empregador"],["ninguem","Ninguém"],["naosei","Não sei"]]},
{id:"sustento",q:"Como você prova o dinheiro para o começo no Japão?",help:"O governo quer ver que você consegue se sustentar no início.",opts:[["saldo","Tenho saldo guardado no meu nome"],["emprego","Tenho promessa de emprego no Japão"],["pessoa","Uma pessoa no Japão me sustenta"],["nenhum","Ainda não tenho"],["naosei","Não sei"]]},
{id:"antecedente",q:"Você tem antecedente criminal ou algum processo?",help:"Alguns caminhos pedem a certidão de antecedentes. Esta resposta não fica guardada: é só para orientar você.",opts:[["nao","Não tenho"],["sim","Sim, tenho"],["conferir","Prefiro conferir"],["naosei","Não sei"]]},
{id:"japones",q:"Como está o seu japonês hoje?",help:"N5 é o nível inicial. N2 é nível avançado. Se você não fez prova, escolha o mais perto.",opts:[["zero","Zero, não falo nada"],["n5","N5 (inicial)"],["n4","N4"],["n3","N3"],["n2","N2 ou acima"],["escola","Estudei em escola japonesa por 1 ano ou mais"],["naosei","Não sei"]]},
{id:"companhia",q:"Você vai sozinho ou com alguém?",help:"Em alguns caminhos, cônjuge e filhos não podem acompanhar. Por isso perguntamos.",opts:[["sozinho","Vou sozinho(a)"],["conjuge","Com meu cônjuge"],["filhos","Com meus filhos"],["todos","Com cônjuge e filhos"],["naosei","Não sei"]]},
{id:"objetivo",q:"Qual é o seu objetivo principal?",help:"Responda o que você quer de verdade. Isso muda o caminho.",opts:[["morar","Morar e trabalhar no Japão por anos"],["ano","Passar até 1 ano conhecendo, trabalhando para custear a viagem"],["naosei","Não sei ainda"]]},
{id:"guardado",q:"Quanto você já tem guardado para documentos, passagem e primeiros meses?",help:"Não precisa ser exato. É só para você enxergar o tamanho do preparo.",opts:[["nada","Ainda nada"],["pouco","Um pouco, estou começando"],["parte","Uma parte do que preciso"],["reserva","Já tenho uma reserva guardada"],["naosei","Não sei"]]},
{id:"prazo",q:"Em quanto tempo você imagina ir?",help:"Documento tem validade e algumas vagas abrem por ano. Prazo muito curto pode travar.",opts:[["3m","Em até 3 meses"],["6m","De 3 a 6 meses"],["12m","De 6 meses a 1 ano"],["mais","Mais de 1 ano"],["naosei","Não sei"]]}
];
const DIAG_LINKS={
nisei:["Fonte oficial: Agência de Imigração do Japão (ISA) — filho de japonês","https://www.moj.go.jp/isa/applications/status/spouseorchildofjapanese02.html"],
sansei:["Fonte oficial: Agência de Imigração do Japão (ISA) — neto de japonês","https://www.moj.go.jp/isa/applications/status/longtermresident_01.html"],
yonsei:["Fonte oficial: Agência de Imigração do Japão (ISA) — programa yonsei","https://www.moj.go.jp/isa/applications/resources/nyuukokukanri07_00166.html"],
wh:["Fonte oficial: Embaixada do Japão no Brasil — Working Holiday","https://www.br.emb-japan.go.jp/itpr_pt/11_000001_01249.html"],
coe:["Fonte oficial: Agência de Imigração do Japão (ISA) — como pedir o COE","https://www.moj.go.jp/isa/applications/procedures/16-1.html"]};
const DIAG_DOCS={
nisei:["Desenhe sua árvore da família: quem é o japonês, com o nome exato do documento","Koseki completo (certidão inteira) do seu pai ou da sua mãe japonês","Sua certidão de nascimento","Certidão de casamento dos seus pais (na rota do consulado)","Prova de sustento: impostos do último ano de quem sustenta no Japão, ou saldo seu, ou promessa de emprego","Carta de garantia de quem garante você no Japão","Registro de residência (jūminhyō) de quem mora com você no Japão, se for o caso","Cópia do passaporte, para o nome sair igual em tudo","Tradução para japonês dos documentos brasileiros"],
sansei:["Desenhe sua árvore da família: avós japoneses → seus pais → você","Koseki completo dos seus avós japoneses","Certidões de casamento dos avós e dos pais","Certidões de nascimento dos seus pais e a sua","Seu documento oficial de identidade (RG/CIN ou outro)","Certidão de antecedentes criminais","Prova de sustento: saldo no seu nome + promessa de emprego, OU impostos do último ano de quem sustenta no Japão","Carta de garantia: garantidor japonês ou residente permanente no Japão","Tradução para japonês dos documentos brasileiros","Só para pedir 5 anos: prova de japonês no nível pedido (sem isso, não peça 5 anos)"],
yonsei:["Desenhe sua árvore da família: bisavós japoneses → avós → pais → você","Koseki completo dos seus bisavós japoneses (emitido há até 3 meses na entrega)","Certidões de casamento de bisavós, avós e pais","Certidões de nascimento de avós, pais e a sua","Seu documento oficial de identidade","Certidão de antecedentes criminais","Saldo no seu nome e, se já tiver, promessa de emprego","Prova do seu japonês no nível da sua idade (18–30: N5 ou N4; 31–35: N3 ou acima)","Resultado de exame de saúde e prova de seguro médico","Termo de compromisso do supporter no Japão e os documentos dele","Declaração oficial do programa, preenchida","Tradução para japonês dos documentos brasileiros"],
wh:["Passaporte brasileiro válido","Formulário de solicitação de visto","Currículo no modelo do consulado","Plano resumido do seu ano no Japão, no modelo oficial","Carta de motivação de cerca de 1 página: férias e cultura são o objetivo principal","Reserva da passagem de ida","Passagem de volta ou prova de dinheiro para comprá-la","Saldo/extratos para se manter no começo, sem depender de salário","Termo de compromisso ou comprovante de seguro médico para todo o período"],
descoberta:["Desenhe sua árvore da família no papel: nomes, datas e cidades de cada geração","Junte as certidões de nascimento e casamento que você já tem em casa","Pergunte aos parentes mais velhos: nome exato do ancestral japonês e cidade de origem","Descubra a cidade de registro (honseki) — sem ela, não dá para pedir o koseki","Só depois de saber a geração e o koseki, volte aqui e responda de novo"],
sem:["Guarde esta resposta: nesta base, não há caminho para o seu caso hoje","Não pague ninguém que prometa visto fora das regras oficiais","Se sua situação mudar (idade, onde mora, descoberta de descendência), responda de novo"]};
function diagIdadeNum(a){var n=parseInt(a.idade,10);return isNaN(n)?null:n;}
function diagJaponesOkYonsei(a){var i=diagIdadeNum(a);if(i===null)return null;
 if(i>=18&&i<=30)return ["n5","n4","n3","n2","escola"].indexOf(a.japones)>=0;
 if(i>=31&&i<=35)return ["n3","n2","escola"].indexOf(a.japones)>=0;return false;}
function diagComputeResult(a){
 var idade=diagIdadeNum(a),travas=[],cat,titulo,desc,passos;
 var semGarantidor=(a.garantidor==="ninguem"),semSustento=(a.sustento==="nenhum");
 var descDesconhecida=(a.desc==="naosei"||(a.desc==="sim"&&a.geracao==="naosei")); /* nao-descendente nao precisa saber geracao: Working Holiday segue */
 if(a.desc==="sim"&&(a.koseki==="naosei"||a.cadeia==="naosei"))descDesconhecida=true;
 if(a.desc==="sim"&&a.geracao==="outro")descDesconhecida=true;
 if(descDesconhecida){cat="descoberta";titulo="Primeiro passo: descobrir sua geração e o koseki";
  desc="Você respondeu “não sei” em um ponto que decide tudo. Sem saber a geração e onde está o koseki, ninguém pode dizer seu caminho com honestidade. Seu resultado agora é uma tarefa de descoberta — não uma classificação.";
  passos=["Desenhe a árvore da sua família no papel, geração por geração, com nomes e cidades.","Junte as certidões que já existem em casa e pergunte aos parentes mais velhos pelo nome exato e pela cidade do ancestral japonês.","Com a cidade de registro descoberta, peça o koseki. Depois volte e responda de novo: aí sim dá para apontar o caminho."];
 } else if(a.desc==="sim"&&a.geracao==="pai"){cat="nisei";titulo="Filho(a) de japonês (nisei)";
  desc="Seu caminho provável é o de filho de japonês. O status se chama “Cônjuge ou filho de japonês”. Ser filho não dispensa documento: é preciso provar a ligação com o koseki do seu pai ou da sua mãe.";
  passos=["Confirme o koseki completo do seu pai ou da sua mãe japonês e confira se o nome bate com os documentos brasileiros.","Defina quem garante e quem sustenta você no Japão — ou junte saldo seu / promessa de emprego.","Confira a lista atual da sua rota (COE no Japão ou visto direto no consulado da sua região) antes de pedir documento com validade curta."];
 } else if(a.desc==="sim"&&a.geracao==="avo"){cat="sansei";
  if(semGarantidor&&semSustento){titulo="Neto(a) de japonês (sansei) — caminho travado por enquanto";
   desc="Seu caminho provável é o de neto de japonês (residente de longo prazo). Mas ele está travado no ponto nº 1: você não tem garantidor no Japão nem sustento provado. Sem resolver isso, o pedido não anda.";
   passos=["Resolva quem pode ser seu garantidor no Japão (japonês ou residente permanente) — ou junte saldo no seu nome + promessa de emprego no Japão.","Enquanto isso, complete a cadeia de certidões: avós → pais → você, com nomes iguais.","Não compre passagem nem curso contando com data de aprovação. Primeiro destrave o garantidor/sustento."];
  }else{titulo="Neto(a) de japonês (sansei)";
   desc="Seu caminho provável é o de neto de japonês (residente de longo prazo). Ele pede a cadeia completa da família, antecedentes criminais e garantidor no Japão.";
   passos=["Complete a cadeia: koseki dos avós + casamentos e nascimentos de cada geração, com nomes iguais.","Confirme garantidor e sustento: carta de garantia + impostos de quem sustenta, ou saldo seu + promessa de emprego.","Confira a lista atual da sua rota (COE ou consulado) e as validades antes de emitir antecedentes e koseki."];
  }
 } else if(a.desc==="sim"&&a.geracao==="bisavo"){cat="yonsei";
  if(idade!==null&&idade<18){titulo="Bisneto(a) menor (yonsei) — caminho a conferir";
   desc="Bisneto menor, solteiro e dependente de um residente qualificado pode ter caminho como filho dependente. Isso depende de quem chama você, do status dessa pessoa e do sustento provado. Não é automático: precisa conferir caso a caso na fonte oficial.";
   passos=["Confirme quem chamaria você no Japão e qual é o status de residência dessa pessoa.","Complete a cadeia de certidões: bisavós → avós → pais → você.","Confira a categoria exata na Agência de Imigração antes de juntar documento com validade curta."];
  }else{
   var jOk=diagJaponesOkYonsei(a);
   var travadoYonsei=semGarantidor||jOk===false||(idade!==null&&(idade<18||idade>35))||a.companhia==="conjuge"||a.companhia==="filhos"||a.companhia==="todos";
   titulo=travadoYonsei?"Bisneto(a) (yonsei) — programa travado por enquanto":"Programa para bisneto(a) (yonsei), 18 a 35 anos";
   desc="Bisneto adulto não é “neto com um papel a mais”. Existe um programa próprio, de até 5 anos no total, para conhecer a cultura e o modo de vida do Japão, com trabalho só para complementar os fundos. Não é residência definitiva automática e não pode levar família acompanhando.";
   passos=["Confirme o supporter no Japão: pessoa ou organização qualificada que apoia você de graça nos primeiros 3 anos.","Alcance o japonês da sua idade (18–30: N5 ou N4 provado; 31–35: N3 ou acima) e guarde a prova do exame.","Complete a cadeia de certidões até os bisavós e confira a lista oficial do programa antes de emitir documentos."];
  }
 } else {
  /* sem descendência (ou geração fora da base): Working Holiday ou sem caminho */
  var whIdade=idade!==null&&idade>=18&&idade<=30;
  var whOk=whIdade&&a.mora==="sim"&&a.whantes==="nao"&&!semSustento&&a.objetivo!=="morar";
  if(whOk){cat="wh";titulo="Working Holiday (férias-trabalho), até 1 ano";
   desc="Sem descendência, seu caminho provável nesta base é o Working Holiday: até 1 ano no Japão, uma única vez, com férias e cultura como objetivo principal. Trabalho é só para custear a viagem. Se o objetivo principal for trabalhar, o visto não é concedido.";
   passos=["Confira no consulado da sua região se as solicitações do ano estão abertas — a cota é anual e pode encerrar.","Prepare currículo, plano do ano e carta de motivação nos modelos oficiais, sem inventar experiência.","Junte as provas de dinheiro: ida, volta (ou dinheiro para ela) e saldo para o começo, sem depender de salário."];
  }else{cat="sem";titulo="Nesta base, não há caminho para o seu caso";
   desc="Com honestidade: esta base cobre descendentes (filho, neto, bisneto), cônjuge de descendente e Working Holiday para brasileiro de 18 a 30 anos morando no Brasil. Fora disso, ela não tem caminho para indicar — e não vamos inventar um. Esta base não cobre, por exemplo, estudo ou trabalho qualificado.";
   passos=["Veja abaixo onde seu caso trava nesta base — às vezes é um item que muda com o tempo.","Não pague ninguém que prometa visto fora das regras oficiais.","Se algo mudar (descobrir descendência, voltar a morar no Brasil, idade), responda de novo."];
  }
 }
 /* travas transversais */
 if(a.desc==="sim"&&a.koseki==="naosei"&&cat!=="descoberta")travas.push("Koseki não localizado: sem a cidade de registro, não dá para pedir o documento que prova a ligação.");
 if(a.cadeia==="falta")travas.push("Falta documento na cadeia da família: casamento ou nascimento de alguma geração precisa ser localizado.");
 if(a.cadeia==="nome")travas.push("Nome diferente entre documentos: isso é bloqueio, não detalhe. Precisa ser corrigido ou explicado oficialmente.");
 if(semGarantidor&&(cat==="nisei"||cat==="sansei"))travas.push("Sem garantidor no Japão: a carta de garantia é pedida na sua categoria.");
 if(semGarantidor&&cat==="yonsei")travas.push("Sem supporter no Japão: no programa yonsei, o supporter qualificado é obrigatório nos primeiros 3 anos.");
 if(semSustento&&cat!=="descoberta"&&cat!=="sem")travas.push("Sustento inicial ainda não provado: saldo seu, promessa de emprego ou pessoa no Japão sustentando.");
 if(a.passaporte==="nao")travas.push("Sem passaporte brasileiro: tire o passaporte antes de qualquer pedido de visto.");
 if(a.passaporte==="vencido")travas.push("Passaporte vencido: renove antes de pedir visto.");
 if(a.antecedente==="sim")travas.push("Antecedente criminal/processo: confira oficialmente como isso afeta sua categoria antes de protocolar. Este diagnóstico não julga seu caso.");
 if(a.antecedente==="conferir"||a.antecedente==="naosei")travas.push("Antecedentes a conferir: algumas categorias pedem a certidão. Emita só perto da entrega, porque ela tem validade.");
 if(cat==="yonsei"&&idade!==null&&idade>=18){
   if(idade>35)travas.push("Idade acima de 35 anos: o programa yonsei adulto é de 18 a 35 anos.");
   var j2=diagJaponesOkYonsei(a);
   if(j2===false&&idade<=35)travas.push("Japonês abaixo do nível da sua idade: 18–30 anos pede N5 ou N4 provado; 31–35 pede N3 ou acima.");
   if(a.companhia==="conjuge"||a.companhia==="filhos"||a.companhia==="todos")travas.push("Família acompanhando: no programa yonsei adulto, a regra oficial é não levar cônjuge/filhos junto.");
 }
 if(cat==="wh"){
   if(a.companhia==="filhos"||a.companhia==="todos")travas.push("Dependentes acompanhando: no Working Holiday, só acompanha quem tiver, por conta própria, requisito para entrar.");
   travas.push("Cota anual do Working Holiday: confira se o consulado da sua região está recebendo pedidos na data em que você for protocolar.");
 }
 if(cat==="sem"){
   if(idade!==null&&idade>30)travas.push("Working Holiday é de 18 a 30 anos no pedido — sua idade está fora dessa faixa.");
   if(a.mora==="nao")travas.push("Working Holiday pede morar no Brasil no momento do pedido.");
   if(a.whantes==="sim")travas.push("Working Holiday só é concedido uma única vez — você já recebeu.");
   if(semSustento)travas.push("Working Holiday pede dinheiro inicial sem depender de salário depois da chegada.");
   if(a.objetivo==="morar")travas.push("Seu objetivo é morar e trabalhar por anos: o Working Holiday é de férias, até 1 ano, sem prorrogação.");
 }
 if(a.prazo==="3m")travas.push("Prazo de até 3 meses é apertado: documento tem validade (certificados no Japão, em regra até 3 meses na entrega à Imigração) e a análise não tem data prometida. Não compre passagem contando com aprovação.");
 if(a.guardado==="nada")travas.push("Nada guardado ainda: documentos, tradução, passagem e primeiros meses custam dinheiro. Comece a reserva antes de emitir documento com validade.");
 var link=cat==="wh"?DIAG_LINKS.wh:cat==="nisei"?DIAG_LINKS.nisei:cat==="sansei"?DIAG_LINKS.sansei:cat==="yonsei"?DIAG_LINKS.yonsei:DIAG_LINKS.coe;
 return {cat:cat,titulo:titulo,desc:desc,passos:passos,travas:travas,docs:DIAG_DOCS[cat]||DIAG_DOCS.descoberta,link:link};
}
const DIAG_CHECKLIST = {
  nisei: { id: 'etapa1-nisei', label: 'Abrir minha lista Etapa 1 — Nisei' },
  sansei: { id: 'etapa1-sansei', label: 'Abrir minha lista Etapa 1 — Sansei' },
  yonsei: { id: 'etapa1-yonsei', label: 'Abrir minha lista Etapa 1 — Yonsei' },
  wh: { id: 'etapa1-working-holiday', label: 'Abrir minha lista Etapa 1 — Working Holiday' }
  /* descoberta ("não sei") e sem caminho: SEM botão de checklist de propósito —
     botão errado mandaria a pessoa juntar documento do caminho que não é o dela. */
};
let diagAnswers = {};
let diagStep = 0;        // 0..15 pergunta atual; 16 = resultado
let diagSelected = null;
let diagContouResultado = false;
function startDiagnostico() {
  salroEvento('etapa1_abriu',''); salroEvento('diagnostico_comecou',''); diagContouResultado=false;
  showView('diagnostico');
}
function renderDiagnostico() {
  if (diagStep >= DIAG_QUESTIONS.length) renderDiagResult();
  else renderDiagQuestion();
  renderFooters();
}
function diagSaveExtra(q) {
  if (q.extra) { const e = $('#diag-extra'); if (e) diagAnswers[q.extra.id] = e.value.trim(); }
}
function renderDiagQuestion() {
  const q = DIAG_QUESTIONS[diagStep];
  diagSelected = diagAnswers[q.id] || null;
  const pct = Math.round(((diagStep + 1) / DIAG_QUESTIONS.length) * 100);
  let h = '<p class="diag-kicker">Etapa 1 — Descubra seu caminho · grátis</p>' +
    '<div class="diag-progress"><p class="diag-progress-lab"><span>Pergunta ' + (diagStep + 1) + ' de ' + DIAG_QUESTIONS.length + '</span><span>' + pct + '%</span></p>' +
    '<div class="progress-track" role="progressbar" aria-label="Progresso do diagnóstico" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">' +
    '<div class="progress-fill" style="transform:scaleX(' + (pct / 100) + ')"></div></div></div>' +
    '<div class="card"><h2 class="diag-q">' + esc(q.q) + '</h2><p class="diag-help">' + esc(q.help) + '</p>';
  if (q.type === 'number') {
    const v = (diagSelected && diagSelected !== 'naosei') ? diagSelected : '';
    h += '<label class="diag-flab" for="diag-num">Sua idade (só o número)</label>' +
      '<input class="diag-input' + (v ? ' selected' : '') + '" id="diag-num" type="number" inputmode="numeric" min="1" max="110" placeholder="Ex.: 28" value="' + esc(v) + '">';
  }
  q.opts.forEach((o) => {
    const on = diagSelected === o[0];
    h += '<button type="button" class="diag-opt' + (on ? ' selected' : '') + '" data-diag-opt="' + esc(o[0]) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<span class="diag-dot" aria-hidden="true">✓</span><span>' + esc(o[1]) + '</span></button>';
  });
  if (q.extra) {
    h += '<label class="diag-flab" for="diag-extra">' + esc(q.extra.label) + '</label>' +
      '<input class="diag-input" id="diag-extra" type="text" placeholder="' + esc(q.extra.ph) + '" value="' + esc(diagAnswers[q.extra.id] || '') + '">';
  }
  h += '<div class="diag-nav">' +
    '<button type="button" class="diag-nav-btn back" id="diag-back">← Voltar</button>' +
    '<button type="button" class="diag-nav-btn next" id="diag-next"' + (diagSelected ? '' : ' disabled') + '>' +
    (diagStep === DIAG_QUESTIONS.length - 1 ? 'Ver meu resultado' : 'Continuar →') + '</button></div>' +
    '<p class="diag-hint">Toque numa resposta: ela fica marcada em azul-marinho, com ✓. Depois toque em Continuar. Se não souber, toque em “Não sei” — sem problema. Suas respostas não ficam guardadas.</p></div>';
  $('#diag-body').innerHTML = h;
  const num = $('#diag-num');
  if (num) {
    num.addEventListener('input', () => {
      const v = num.value.trim();
      if (v) {
        diagSelected = v;
        num.classList.add('selected');
        $all('[data-diag-opt]').forEach((b) => { b.classList.remove('selected'); b.setAttribute('aria-pressed', 'false'); });
      } else { diagSelected = null; num.classList.remove('selected'); }
      $('#diag-next').disabled = !diagSelected;
    });
  }
  $all('[data-diag-opt]').forEach((b) => b.addEventListener('click', () => {
    diagSelected = b.getAttribute('data-diag-opt');
    $all('[data-diag-opt]').forEach((x) => {
      x.classList.toggle('selected', x === b);
      x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
    });
    if (num) { num.value = ''; num.classList.remove('selected'); }
    $('#diag-next').disabled = false;
  }));
  $('#diag-back').addEventListener('click', () => {
    diagSaveExtra(q);
    if (diagStep === 0) showView('home');
    else { diagStep--; renderDiagQuestion(); window.scrollTo(0, 0); }
  });
  $('#diag-next').addEventListener('click', () => {
    if (!diagSelected) return;
    diagAnswers[q.id] = diagSelected;
    diagSaveExtra(q);
    diagStep++;
    renderDiagnostico();
    window.scrollTo(0, 0);
  });
}
function renderDiagResult() {
  const r = diagComputeResult(diagAnswers);
  if(!diagContouResultado){ diagContouResultado=true; salroEvento('diagnostico_terminou', r.cat); }
  const cl = DIAG_CHECKLIST[r.cat] || null;
  let h = '<p class="diag-kicker">Etapa 1 — Descubra seu caminho · grátis</p>' +
    '<div class="diag-result-head"><div class="tree-mark" aria-hidden="true"></div><div>' +
    '<p class="diag-result-k">Seu caminho provável</p><p class="diag-result-t">' + esc(r.titulo) + '</p>' +
    '<p class="diag-result-d">' + esc(r.desc) + '</p></div></div>' +
    '<div class="card"><h2 class="diag-sec" style="margin-top:0">Onde pode travar</h2>';
  if (r.travas.length) h += '<ul class="diag-plain">' + r.travas.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>';
  else h += '<p style="margin:0">Nenhuma trava apareceu nas suas respostas. Mesmo assim, confira a lista oficial atual antes de protocolar: documento incompleto atrasa ou gera decisão desfavorável.</p>';
  h += '<h2 class="diag-sec">Seus próximos 3 passos</h2><ol class="diag-steps">' +
    r.passos.map((p) => '<li><span>' + esc(p) + '</span></li>').join('') + '</ol>' +
    '<h2 class="diag-sec">Documentos, na ordem certa</h2><ul class="diag-docs">' +
    r.docs.map((d) => '<li><span class="box" aria-hidden="true"></span><span>' + esc(d) + '</span></li>').join('') + '</ul>' +
    '<div class="diag-note">Documento em português entregue à Imigração do Japão vai com <strong>tradução para japonês</strong>. Documento com validade curta (koseki, antecedentes) só peça perto da entrega.</div>' +
    '<h2 class="diag-sec">Custo</h2><div class="diag-cost">' +
    '<div><div class="cur">EM REAIS (R$)</div><div class="val">A conferir</div></div>' +
    '<div><div class="cur">EM IENES (¥)</div><div class="val">A conferir</div></div></div>' +
    (r.cat === 'wh' ? '<p style="margin:14px 0 0">A taxa do visto Working Holiday é <strong>isenta</strong>, segundo a fonte oficial consultada em 23/12/2026. Passagem, seguro e reserva inicial são por sua conta.</p>' : '') +
    '<p class="diag-small" style="margin:12px 0 0">Os custos desta base ainda não foram fechados com fonte e data, por isso mostramos “a conferir” — sem inventar número. R$ e ¥ sempre separados, nunca somados sem câmbio declarado.</p>' +
    '<h2 class="diag-sec">Confira na fonte oficial</h2>' +
    '<a class="diag-official" href="' + esc(urlSegura(r.link[1])) + '" target="_blank" rel="noopener noreferrer">' + esc(r.link[0]) + ' ↗</a>' +
    '<div class="diag-warn"><strong>Não é promessa de visto.</strong> Quem decide é o governo japonês. Antes de protocolar, confira a lista atual no consulado da sua região ou na Agência de Imigração (ISA). Regra muda: fontes consultadas em <strong>23/12/2026</strong>.</div>';
  if (cl) {
    h += '<button type="button" class="diag-checklist-btn" data-diag-checklist="' + cl.id + '">' + esc(cl.label) + ' →</button>' +
      '<p class="diag-hint">Abre a lista de documentos deste caminho, para marcar item por item. Fica salvo neste aparelho. Também é grátis.</p>';
  } else {
    h += '<p class="diag-hint">Por isso, aqui não há botão de lista de documentos: juntar documento do caminho errado custa tempo e dinheiro. Faça os 3 passos acima e responda de novo quando algo mudar.</p>';
  }
  h += '<div class="diag-nav">' +
    '<button type="button" class="diag-nav-btn back" id="diag-result-back">← Voltar</button>' +
    '<button type="button" class="diag-nav-btn next" id="diag-again">Responder de novo</button></div>' +
    '<button type="button" class="btn ghost block" id="diag-home" style="margin-top:10px">Voltar ao Início</button></div>';
  $('#diag-body').innerHTML = h;
  const clBtn = $('[data-diag-checklist]');
  if (clBtn) clBtn.addEventListener('click', () => {
    const id = clBtn.getAttribute('data-diag-checklist');
    user.etapaPath = id; // caminho escolhido fica marcado na Etapa 1 (outra cor + ✓)
    $all('[data-etapa-path]').forEach((x) => x.classList.toggle('selected', x.getAttribute('data-etapa-path') === id));
    changed();
    openChecklist(id); // Etapa 1 é grátis: abre sem destrave
  });
  $('#diag-result-back').addEventListener('click', () => { diagStep = DIAG_QUESTIONS.length - 1; renderDiagQuestion(); window.scrollTo(0, 0); });
  $('#diag-again').addEventListener('click', () => { diagAnswers = {}; diagStep = 0; renderDiagQuestion(); window.scrollTo(0, 0); });
  $('#diag-home').addEventListener('click', () => showView('home'));
}

/* ================= Checklists ================= */
function renderChecklists() {
  const wrap = $('#checklists-list');
  wrap.innerHTML = book.checklists.map((cl) => {
    const free = isChecklistFree(cl);
    const done = cl.items.filter((it) => user.checks[it.id] && user.checks[it.id].v).length;
    const right = !free ? '<span class="ch-lock">' + ico('lock') + '</span>' : (done === cl.items.length ? '<span class="ch-done">✓</span>' : '');
    const meta = !free ? 'Conteúdo completo' : done + ' de ' + cl.items.length + ' feitos · ' + esc(cl.ref);
    return '<button type="button" class="chapter-row" data-open-checklist="' + cl.id + '"><span class="ch-n seal-soft">✅</span>' +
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
  salroEvento('checklist_abriu', id);
  showView('checklist');
  $('#checklist-title').textContent = cl.title;
  const intro = $('#checklist-intro');
  if (intro) {
    intro.innerHTML = (cl.intro ? '<p class="etapa1-intro">' + esc(cl.intro) + '</p>' : '') +
      (cl.warning ? '<p class="etapa1-warning">' + ico('warning','inline') + ' ' + esc(cl.warning) + '</p>' : '') +
      (cl.sourceUrl ? '<p class="etapa1-source"><a href="' + esc(urlSegura(cl.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">' + esc(cl.sourceLabel || 'Fonte oficial') + ' ↗</a></p>' : '');
  }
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
  const pct = currentChecklist.items.length ? Math.round((done / currentChecklist.items.length) * 100) : 0;
  $('#checklist-progress').textContent = done + ' de ' + currentChecklist.items.length + ' feitos · ' + pct + '%';
}

/* ================= Glossário ================= */
function termShortGloss(term) {
  /* Tradução curta = primeira parte da explicação que já existe (sem inventar texto). */
  const d = String(term.desc || '');
  const cut = d.split(/[:.]/)[0].trim();
  return cut.length > 72 ? cut.slice(0, 72).trim() + '…' : cut;
}
function termCardHtml(term) {
  const free = isTermFree(term);
  const favOn = user.favs['term:' + term.name] && user.favs['term:' + term.name].on;
  const short = free ? termShortGloss(term) : 'conteúdo completo';
  return '<div class="term-card' + (free ? '' : ' term-locked') + '" data-term="' + esc(term.name) + '">' +
    '<div class="term-row-wrap">' +
    '<button type="button" class="term-main" data-term-toggle aria-expanded="false" aria-label="Ver a explicação de ' + esc(term.name) + '">' +
    '<span class="term-line">' +
    (term.reading ? '<span class="term-jp">' + esc(term.reading) + '</span> ' : '') +
    '<span class="term-romaji">' + esc(term.name) + '</span>' +
    '<span class="term-short"> — ' + esc(short) + '</span></span>' +
    '<span class="term-chevron" aria-hidden="true">›</span></button>' +
    (free ? '<button type="button" class="fav-btn' + (favOn ? ' on' : '') + '" data-fav-term="' + esc(term.name) + '" aria-label="Favoritar este termo">' + ico('favorites') + '</button>' : '<span class="ch-lock">' + ico('lock') + '</span>') +
    '</div>' +
    '<p class="term-desc" hidden>' + (free ? esc(term.desc) : 'Parte do conteúdo completo.') + '</p></div>';
}
function wireTermToggles(root) {
  $all('[data-term-toggle]', root).forEach((b) => b.addEventListener('click', () => {
    const card = b.closest('.term-card');
    const desc = card ? $('.term-desc', card) : null;
    if (!desc) return;
    desc.hidden = !desc.hidden;
    b.setAttribute('aria-expanded', desc.hidden ? 'false' : 'true');
  }));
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
  if (!terms.length) {
    list.innerHTML = '<p class="empty-note">Nenhum termo encontrado. Tente outra grafia — ou busque a palavra em português.</p>';
  } else if (q) {
    list.innerHTML = terms.map(termCardHtml).join('');
  } else {
    /* Lista curta agrupada por letra (romaji), para achar sem rolar tudo. */
    const sorted = terms.slice().sort((a, b) => norm(a.name).localeCompare(norm(b.name)));
    let html = '', letter = '';
    sorted.forEach((t) => {
      const l = norm(t.name).charAt(0).toUpperCase();
      if (l !== letter) { letter = l; html += '<h3 class="glossary-letter">' + esc(letter) + '</h3>'; }
      html += termCardHtml(t);
    });
    list.innerHTML = html;
  }
  wireTermToggles(document);
  $all('[data-fav-term]').forEach((b) => b.addEventListener('click', () => toggleFav('term:' + b.getAttribute('data-fav-term'), b)));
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
const SEARCH_STOP = ['de','da','do','das','dos','que','eu','meu','minha','uma','um','o','a','os','as','na','no','nas','nos','em','para','pra','com','como','e','ou','se','ao','aos','por','pelo','pela','nao','sei','quero','preciso'];
function searchTokens(q) {
  return norm(q).split(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/).filter((w) => w.length > 1 && SEARCH_STOP.indexOf(w) < 0);
}
function scoreProblema(p, qRaw, tokens) {
  const q = norm(qRaw).trim();
  const prob = norm(p.problema);
  const sins = (p.sinonimos || []).map(norm);
  let score = 0;
  if (q.length >= 3 && prob.indexOf(q) >= 0) score += 100;
  sins.forEach((s) => {
    if (s === q) score += 90;
    else if (q.length >= 3 && s.indexOf(q) >= 0) score += 70;
    else if (s.length >= 3 && q.indexOf(s) >= 0) score += 60;
  });
  let matched = 0;
  tokens.forEach((w) => {
    let hit = false;
    if (prob.indexOf(w) >= 0) { score += 12; hit = true; }
    if (sins.some((s) => s.indexOf(w) >= 0)) { score += 10; hit = true; }
    if (norm(p.resumo).indexOf(w) >= 0) { score += 2; hit = true; }
    if (hit) matched++;
  });
  if (tokens.length > 1 && matched === tokens.length) score += 25;
  return score;
}
function problemaDestinoLabel(p) {
  const ch = chapterByN(p.destino.capitulo);
  if (!ch) return '';
  const sec = ch.sections.find((s) => s.id === p.destino.secao);
  return 'Capítulo ' + ch.n + ' — ' + ch.title + (sec && sec.heading ? ' · ' + sec.heading : '');
}
function problemaRowHtml(p, i) {
  const ch = chapterByN(p.destino.capitulo);
  const locked = ch && !isChapterFree(ch) && !p.destino.view;
  return '<button type="button" class="result-row problem" data-problema="' + esc(p.id) + '">' +
    '<span class="r-title">' + esc(p.problema) + (locked ? ' ' + ico('lock','inline') : '') + '</span>' +
    '<span class="r-text">' + esc(p.resumo) + '</span>' +
    '<span class="r-where">Vai para: ' + esc(problemaDestinoLabel(p)) + (locked ? ' · conteúdo completo' : '') + '</span></button>';
}
function openProblema(p) {
  if (!p) return;
  const d = p.destino;
  if (d.view) { showView(d.view); return; }
  const ch = chapterByN(d.capitulo);
  if (!ch) return;
  if (!isChapterFree(ch)) {
    toast('Este problema é resolvido no Capítulo ' + ch.n + ', do conteúdo completo.');
    showView('settings');
    return;
  }
  openChapter(ch.n, { secId: d.secao, fromSearch: currentView === 'search' });
}
function wireProblemas(root) {
  $all('[data-problema]', root).forEach((b) => b.addEventListener('click', () => {
    openProblema(problemas.find((p) => p.id === b.getAttribute('data-problema')));
  }));
}
function renderHomeProblems() {
  const wrap = $('#home-problems');
  if (!wrap) return;
  const mine = problemas.filter((p) => p.momento === user.moment);
  const list = (mine.length >= 4 ? mine : problemas.filter((p) => ['cheguei', 'emprego', 'vida'].indexOf(p.momento) >= 0)).slice(0, 6);
  wrap.innerHTML = '<div class="problem-grid">' + list.map((p) => {
    const ch = chapterByN(p.destino.capitulo);
    const locked = ch && !isChapterFree(ch) && !p.destino.view;
    return '<button type="button" class="problem-card" data-problema="' + esc(p.id) + '">' + esc(p.problema) +
      '<span class="p-where">Capítulo ' + p.destino.capitulo + (locked ? ' ' + ico('lock','inline') : '') + '</span></button>';
  }).join('') + '</div>';
  wireProblemas(wrap);
}
function renderAllProblems(wrap) {
  const order = MOMENTS.map((m) => m.id);
  let html = '<p class="empty-note">Toque num problema para ir direto à parte do livro que resolve. Ou escreva o seu, com as suas palavras, no campo acima.</p>';
  order.forEach((mid) => {
    const m = MOMENTS.find((x) => x.id === mid);
    const list = problemas.filter((p) => p.momento === mid);
    if (!list.length) return;
    html += '<h3 class="search-group-h">' + esc(m.name) + '</h3>' + list.map(problemaRowHtml).join('');
  });
  wrap.innerHTML = html;
  wireProblemas(wrap);
}
function renderSearch() {
  const input = $('#search-input');
  const qRaw = (input.value || '').trim();
  const q = norm(qRaw);
  const note = $('#search-note');
  note.textContent = user.unlocked ? '' : 'Na amostra grátis, o Capítulo 1 abre inteiro. Problema de capítulo do conteúdo completo aparece com o mapa do que ele resolve ' + ico('lock','inline') + ' — sem esconder que existe.';
  const wrap = $('#search-results');
  if (!q) { renderAllProblems(wrap); return; }
  if (q.length < 2) { wrap.innerHTML = '<p class="empty-note">Digite pelo menos 2 letras.</p>'; return; }
  const tokens = searchTokens(qRaw);
  let html = '';
  // 0) "capítulo 5" acha o capítulo 5 (Jakob's Law)
  const capMatch = q.match(/^(?:capitulo|cap\.?)\s*(\d{1,2})$/);
  const capCh = capMatch ? chapterByN(Number(capMatch[1])) : null;
  if (capCh) {
    html += '<button type="button" class="result-row problem" data-open-chapter="' + capCh.n + '">' +
      '<span class="r-title">Capítulo ' + capCh.n + ' — ' + esc(capCh.title) + (isChapterFree(capCh) ? '' : ' ' + ico('lock','inline')) + '</span>' +
      '<span class="r-where">Vai para: o capítulo inteiro</span></button>';
  }
  // 1) problema curado
  const scored = problemas
    .map((p) => ({ p: p, score: scoreProblema(p, qRaw, tokens) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  html += scored.map((x) => problemaRowHtml(x.p)).join('');
  // 2) glossário e 3) trecho de capítulo (índice existente, só conteúdo liberado)
  if (!searchIndex) buildSearchIndex();
  const termHits = [], textHits = [];
  searchIndex.forEach((e) => {
    const idx = norm(e.text).indexOf(q);
    if (idx < 0) return;
    const start = Math.max(0, idx - 55);
    const snippet = (start > 0 ? '…' : '') + e.text.slice(start, idx + qRaw.length + 75).trim() + '…';
    (e.kind === 'term' ? termHits : textHits).push({ e: e, snippet: snippet });
  });
  const rest = termHits.slice(0, 4).concat(textHits.slice(0, 12));
  html += rest.map((r, i) => {
    const where = r.e.kind === 'term' ? 'Glossário' : 'Capítulo ' + r.e.ch.n + ' — ' + r.e.ch.title + (r.e.sec.heading ? ' · ' + r.e.sec.heading : '');
    return '<button type="button" class="result-row" data-result="' + i + '"><span class="r-where">' + esc(where) + '</span><span class="r-text">' + esc(r.snippet) + '</span></button>';
  }).join('');
  if (!html) {
    const parecidos = problemas.slice(0, 4);
    wrap.innerHTML = '<p class="empty-note">Não achei isso no Manual ainda. Talvez um destes problemas seja o seu:</p>' +
      parecidos.map(problemaRowHtml).join('') +
      '<div class="search-actions"><button type="button" class="btn" data-goto="glossary">' + ico('glossary','inline') + ' Abrir o glossário</button>' +
      '<button type="button" class="btn" data-goto="checklists">✅ Abrir os checklists</button></div>';
    wireProblemas(wrap);
    wireGoto(wrap);
    return;
  }
  wrap.innerHTML = html;
  wireProblemas(wrap);
  wireChapterRows(wrap);
  $all('[data-result]', wrap).forEach((b) => b.addEventListener('click', () => {
    const r = rest[Number(b.getAttribute('data-result'))];
    if (!r) return;
    if (r.e.kind === 'term') {
      showView('glossary');
      $('#glossary-input').value = r.e.term.name;
      renderGlossary();
    } else {
      openChapter(r.e.ch.n, { secId: r.e.sec.id, query: qRaw, fromSearch: true });
    }
  }));
}

/* ================= Favoritos ================= */
function renderFavorites() {
  const wrap = $('#favorites-list');
  const ids = Object.keys(user.favs).filter((id) => user.favs[id] && user.favs[id].on);
  if (!ids.length) { wrap.innerHTML = '<p class="empty-note">Você ainda não marcou favoritos. Ao ler um capítulo, toque na ' + ico('favorites','inline') + ' no topo de uma parte para guardá-la aqui.</p>'; return; }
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
  try{ const cache=JSON.parse(localStorage.getItem('sm-conteudo-pago')||'null');
    if(cache && user && user.unlocked) aplicarConteudoPago(cache); }catch(e){/* dado guardado inválido: segue com o padrão seguro */}
  try {
    const pres = await fetch('content/problemas.json');
    if (pres.ok) { const pj = await pres.json(); problemas = pj.problemas || []; }
  } catch (e) { problemas = []; }
}
function initStatic() {
  $('#about-body').innerHTML = ABOUT_HTML;
  $('#terms-body').innerHTML = TERMS_HTML;
  renderFooters();
}
function initEvents() {
  $all('#tabbar button').forEach((b) => b.addEventListener('click', () => { viewStack = []; showView(b.getAttribute('data-tab'), false); }));
  wireGoto(document);
  $('#diag-start').addEventListener('click', startDiagnostico);
  var fbBtn=$('#o-que-faltou-btn'), fbBox=$('#o-que-faltou-box');
  if(fbBtn&&fbBox) fbBtn.addEventListener('click',function(){
    fbBox.hidden=!fbBox.hidden; fbBtn.classList.toggle('selected',!fbBox.hidden);
    fbBtn.setAttribute('aria-expanded',String(!fbBox.hidden));
    if(!fbBox.hidden){ salroEvento('o_que_faltou_abriu',''); var t=$('#o-que-faltou-texto'); if(t)t.focus(); }
  });
  var fbSend=$('#o-que-faltou-enviar');
  if(fbSend) fbSend.addEventListener('click',async function(){
    var t=$('#o-que-faltou-texto'), m=$('#o-que-faltou-msg'), texto=(t.value||'').trim();
    if(texto.length<3){ m.textContent='Escreva um pouquinho mais, para a gente entender.'; m.className='msg err'; tremer(t); return; }
    btnCarregando(fbSend,'Enviando…'); m.textContent='Enviando…'; m.className='msg';
    try{ await salroFeedback(texto.slice(0,1000)); t.value=''; m.textContent='✓ Recebido. Obrigado! É assim que o Manual melhora.'; m.className='msg ok'; btnPronto(fbSend,'Enviado'); }
    catch(e){ m.textContent='Não foi possível enviar agora. Confira a internet e toque em Enviar de novo.'; m.className='msg err'; btnErro(fbSend); }
  });
  $all('[data-etapa-path]').forEach((b) => b.addEventListener('click', () => {
    const id = b.getAttribute('data-etapa-path');
    user.etapaPath = id; // toque marcado em outra cor + lembra o caminho escolhido
    $all('[data-etapa-path]').forEach((x) => x.classList.toggle('selected', x === b));
    changed();
    salroEvento('etapa1_abriu', id);
    openChecklist(id);
  }));
  var _hcm=$('#home-change-moment'); if(_hcm)_hcm.addEventListener('click', () => showView('settings'));
  $('#home-continue-btn').addEventListener('click', () => {
    if (user.lastRead) openChapter(chapterById(user.lastRead.ch).n, { secId: user.lastRead.sec });
  });
  $('#reader-back').addEventListener('click', goBack);
  $('#reader-next').addEventListener('click', readerNext);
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
  $('#search-form').addEventListener('submit', (ev) => { ev.preventDefault(); renderSearch(); });
  $('#home-problem-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    $('#search-input').value = $('#home-problem-input').value;
    showView('search');
  });
  $('#home-problems-all').addEventListener('click', () => {
    $('#search-input').value = '';
    showView('search');
  });
  $all('.seg button').forEach((b) => b.addEventListener('click', () => {
    user.fontSize = b.getAttribute('data-font');
    changed();
    applyUserToUI();
    renderSettings();
  }));
  $('#unlock-btn').addEventListener('click', () => {
    const msg = $('#unlock-msg');
    msg.textContent = 'Não precisa de código: comprou, o conteúdo libera sozinho na sua conta. Entre com o e-mail da compra em "Entrar ou criar conta".';
    msg.className = 'msg';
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
    var _hmn2=$('#home-moment-name'); if(_hmn2)_hmn2.textContent = 'Não foi possível carregar o conteúdo do livro.';
    $('#home-window-panel').hidden = false;
    $('#home-window-panel').innerHTML = '<p class="empty-note">Conecte uma vez para baixar o Manual. Depois da primeira abertura, o livro e a busca por problema funcionam sem internet.</p>';
    return;
  }
  initStatic();
  initConta(); initEtapa1Progresso();
  salroEvento('manual_abriu','');
  applyUserToUI();
  if (!user.onboarded) showOnboarding();
  else showView('home', false);
  if (connReady()) { if (isDirty()) syncPush(); else syncPull(true); }
})();

/* v1.11 exemplo: janelinha (sheet) só detalhe curto — conta e feedback.
   Leitura/checklist/diagnóstico continuam tela própria. Fecha e volta ao mesmo lugar. */
(function(){
  var backdrop=document.getElementById('sheet-backdrop'),body=document.getElementById('sheet-body'),
      title=document.getElementById('sheet-title'),closeBtn=document.getElementById('sheet-close');
  if(!backdrop) return;
  var moved=null,home=null,lastFocus=null,scrollY=0;
  function openSheet(t,node){
    lastFocus=document.activeElement; scrollY=window.scrollY;
    title.textContent=t; moved=node; home=node.parentNode;
    node.hidden=false; body.appendChild(node); backdrop.hidden=false;
    document.body.style.overflow='hidden'; closeBtn.focus();
  }
  function closeSheet(){
    if(moved&&home){ moved.hidden=true; home.appendChild(moved); }
    backdrop.hidden=true; document.body.style.overflow='';
    window.scrollTo(0,scrollY); if(lastFocus) lastFocus.focus();
    moved=null;
  }
  closeBtn.addEventListener('click',closeSheet);
  backdrop.addEventListener('click',function(e){ if(e.target===backdrop) closeSheet(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!backdrop.hidden) closeSheet(); });
  var contaBtn=document.getElementById('conta-btn'),contaBox=document.getElementById('conta-box');
  if(contaBtn&&contaBox) contaBtn.addEventListener('click',function(){ setTimeout(function(){ if(!contaBox.hidden) openSheet('Sua conta Salro',contaBox); },0); },true);
  var fbBtn=document.getElementById('o-que-faltou-btn'),fbBox=document.getElementById('o-que-faltou-box');
  if(fbBtn&&fbBox) fbBtn.addEventListener('click',function(){ setTimeout(function(){ if(!fbBox.hidden) openSheet('O que faltou?',fbBox); },0); },true);
  var supBtn=document.getElementById('suporte-btn'),supBox=document.getElementById('suporte-box');
  if(supBtn&&supBox) supBtn.addEventListener('click',function(){ setTimeout(function(){ if(!supBox.hidden) openSheet('Suporte Salro',supBox); },0); },true);
})();

/* v1.11: deslizar esquerda/direita troca aba (telas principais) ou capítulo
   (leitura). Só gesto bem horizontal e rápido — rolagem vertical nunca briga. */
(function(){
  var x0=null,y0=null,t0=0;
  document.addEventListener('touchstart',function(e){
    if(e.touches.length!==1){ x0=null; return; }
    var t=e.target;
    if(t.closest && t.closest('input,textarea,select,[contenteditable],#sheet-backdrop:not([hidden])')){ x0=null; return; }
    x0=e.touches[0].clientX; y0=e.touches[0].clientY; t0=Date.now();
  },{passive:true});
  document.addEventListener('touchend',function(e){
    if(x0===null||!e.changedTouches.length) return;
    var dx=e.changedTouches[0].clientX-x0, dy=e.changedTouches[0].clientY-y0;
    x0=null;
    if(Date.now()-t0>600||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2) return;
    var dir=dx<0?1:-1; /* desliza p/ esquerda = próximo */
    if(currentView==='reader'&&currentChapter){
      var alvo=chapterByN(currentChapter.n+dir);
      if(alvo) openChapter(alvo.n);
      return;
    }
    var i=TAB_VIEWS.indexOf(currentView);
    if(i<0) return;
    var j=i+dir;
    if(j<0||j>=TAB_VIEWS.length) return;
    viewStack=[]; showView(TAB_VIEWS[j],false);
  },{passive:true});
})();

if ('serviceWorker' in navigator) window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{/* sem service worker: o app segue online do mesmo jeito */});});
