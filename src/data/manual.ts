import type {
  BookChapter,
  BookData,
  Checklist,
  GlossaryTerm,
  ProblemaItem,
  ViewName,
} from '@/types';

export const APP_VERSION = '1.17.14';
export const FREE_CHECKLIST = 'embarcar';

export interface MomentDef {
  id: string;
  name: string;
  shortName: string;
  chapters: number[];
}

export const MOMENTS: MomentDef[] = [
  { id: 'brasil', name: 'Ainda no Brasil — planejando', shortName: 'No Brasil', chapters: [1, 10, 11] },
  { id: 'cheguei', name: 'Cheguei — primeiros 14 dias', shortName: 'Primeiros 14 dias', chapters: [2, 3, 9] },
  { id: 'emprego', name: 'Primeiro emprego e primeiro salário', shortName: 'Primeiro emprego', chapters: [4, 5, 6] },
  { id: 'vida', name: 'A vida andando', shortName: 'Vida andando', chapters: [7, 8, 6] },
  { id: 'familia', name: 'Família e longo prazo', shortName: 'Longo prazo', chapters: [10, 11] },
];

export interface HomeWindowDef {
  id: string;
  icon: 'arrived' | 'job' | 'home' | 'money' | 'documents';
  name: string;
  subtitle: string;
  chapters: number[];
}

export const HOME_WINDOWS: HomeWindowDef[] = [
  { id: 'cheguei-agora', icon: 'arrived', name: 'Cheguei agora', subtitle: 'Primeiras providências e rotina', chapters: [2, 7, 9] },
  { id: 'primeiro-emprego', icon: 'job', name: 'Primeiro emprego', subtitle: 'Contrato, fábrica e holerite', chapters: [4, 6] },
  { id: 'moradia', icon: 'home', name: 'Moradia', subtitle: 'Casa, aluguel e contas do mês', chapters: [3, 8] },
  { id: 'dinheiro', icon: 'money', name: 'Dinheiro', subtitle: 'Remessa, banco e reserva', chapters: [5, 11] },
  { id: 'documentos', icon: 'documents', name: 'Documentos', subtitle: 'Vistos, registro e consultas', chapters: [1, 2, 12] },
];

export const ETAPA1_PATHS = [
  { id: 'etapa1-nisei', name: 'Nisei', sub: 'Filho(a) de japonês' },
  { id: 'etapa1-sansei', name: 'Sansei', sub: 'Neto(a) de japonês' },
  { id: 'etapa1-yonsei', name: 'Yonsei', sub: 'Bisneto(a) de japonês' },
  { id: 'etapa1-working-holiday', name: 'Working Holiday', sub: 'Sem descendência · 18 a 30 anos' },
];

export interface StoryboardDef {
  title: string;
  intro: string;
  frames: { tela: string; toque: string; resultado: string }[];
  pending?: string;
}

export const STORYBOARDS: Record<string, StoryboardDef> = {
  'cap5-s7': {
    title: 'Storyboard: mandar dinheiro para o Brasil pelo Wise',
    intro:
      'Quatro quadros fixos. Leia um quadro de cada vez: o que aparece na tela, onde você toca e o que acontece. O texto completo continua logo abaixo.',
    frames: [
      {
        tela: 'O aplicativo do Wise aberto no celular.',
        toque: 'Toque em “adicionar”.',
        resultado: 'Você escolhe quanto quer depositar.',
      },
      {
        tela: 'O ATM (caixa eletrônico) do konbini Family Mart, com a sua conta do Yucho (o banco do correio).',
        toque: 'Faça o depósito do valor que você escolheu no quadro 1.',
        resultado: 'O depósito é feito e o dinheiro cai no Wise.',
      },
      {
        tela: 'O aplicativo do Wise, antes de enviar.',
        toque: 'Confira o nome: o nome da conta que envia (Wise) tem que ser o mesmo da conta que recebe (banco lá no Brasil).',
        resultado: 'Nomes iguais, pode seguir. Nome diferente é o detalhe que não pode errar.',
      },
      {
        tela: 'O aplicativo do Wise, depois que o dinheiro já caiu.',
        toque: 'Envie para o banco lá no Brasil.',
        resultado: 'A taxa é pequena e já vem informada no ato da transferência. No relato deste Manual, cai em segundos.',
      },
    ],
    pending:
      'Confirmação pendente: os nomes dos botões na tela do ATM ainda não foram conferidos visualmente. Por isso nenhum nome de botão do ATM está escrito aqui — na hora, leia a tela do ATM com calma e confirme o valor antes de concluir o depósito.',
  },
};

export const ABOUT_PARAGRAPHS = [
  'Este manual foi escrito por um brasileiro que veio trabalhar no Japão, foi embora e voltou — somando praticamente 5 anos de vida aqui entre a primeira e a segunda estadia.',
  'Nada aqui é teoria copiada da internet. Cada capítulo nasceu de uma experiência real: o dinheiro que acabou antes do primeiro salário, o imposto que chegou um ano depois, o holerite lido linha a linha até fazer sentido. O que ele aprendeu errando e acertando virou este livro — para você não precisar pagar o mesmo preço para aprender.',
  'O compromisso deste manual: contar a experiência como ela foi, com valores e situações reais da época em que aconteceram, e dizer o óbvio — nenhum termo japonês fica sem explicação.',
  'O que este manual não é: ele não substitui advogado, contador, a prefeitura ou qualquer órgão oficial. Procedimentos e regras mudam com o tempo; antes de decidir algo importante, confirme sempre na fonte oficial. A experiência mostra o caminho — a regra vigente quem diz é a fonte.',
];

export const TERMS_SECTIONS: { heading?: string; body: string }[] = [
  {
    body: 'Estes são os termos de uso do Salro Manual — Brasileiro no Japão. Eles explicam, em linguagem simples, o que este app é, o que ele não é e como funciona o seu acesso. Leia com calma: é curto.',
  },
  {
    heading: 'O que é o Salro Manual',
    body: 'O Salro Manual — Brasileiro no Japão é um guia digital em formato de aplicativo. Ele reúne a experiência real de um brasileiro que mora e trabalha no Japão: o que ele viveu e o que aprendeu errando e acertando, organizado para você consultar na hora em que precisar. É um conteúdo informativo e educativo — um relato de experiência, feito para ajudar quem está planejando a mudança ou já chegou ao Japão.',
  },
  {
    heading: 'O que ele não é',
    body: 'Este manual não é consultoria jurídica, de imigração, contábil ou trabalhista. Ele não substitui advogado, contador, despachante, a prefeitura, a imigração ou qualquer outro órgão oficial. Cada situação tem detalhes próprios, e só um profissional ou o órgão responsável pode analisar o seu caso concreto. Use o manual para entender o caminho — e confirme qualquer decisão importante na fonte oficial ou com um profissional.',
  },
  {
    heading: 'Valores, prazos e procedimentos mudam',
    body: 'Os valores, prazos, taxas e procedimentos citados no livro são os da época em que foram vividos pelo autor. Leis mudam, valores são reajustados e procedimentos são atualizados com o tempo. Antes de pagar, assinar ou decidir qualquer coisa com base no livro, confirme a informação atual no site ou no balcão do órgão oficial responsável.',
  },
  {
    heading: 'Seu acesso',
    body: 'O acesso ao conteúdo completo é pessoal e intransferível: ele é liberado pela conta Salro vinculada ao e-mail da compra, feita nas plataformas oficiais (Kiwify ou Hotmart). Não compartilhe o seu acesso. Para entrar, o caminho principal é o link enviado ao e-mail da compra; quando o botão “Entrar com Google” estiver disponível, ele é uma opção extra e só libera o conteúdo pago se a conta do Google usar o mesmo e-mail da compra. As atualizações de conteúdo do livro estão incluídas: quando o livro for atualizado, a nova versão aparece no app, sem custo extra.',
  },
  {
    heading: 'Reembolso',
    body: 'Se você se arrepender da compra, você tem 7 (sete) dias corridos, contados da data da compra, para pedir o reembolso — é o prazo que o Código de Defesa do Consumidor garante para compras feitas pela internet. O pedido é feito na própria plataforma onde você comprou (Kiwify ou Hotmart), pelo canal de atendimento dela, e o valor é devolvido pela plataforma.',
  },
  {
    heading: 'Conteúdo protegido',
    body: 'Todo o conteúdo deste app — textos, checklists, glossário e a organização do material — é protegido por direitos autorais. Você pode ler e usar para a sua própria jornada, quantas vezes quiser. Não é permitido copiar, reproduzir, revender ou redistribuir o conteúdo, no todo ou em parte, por qualquer meio.',
  },
  {
    heading: 'Fale com a gente',
    body: 'Dúvida, problema ou sugestão: fale pelo canal de atendimento da plataforma onde você comprou, pelo suporte dentro do Manual ou pelo Instagram @regesmassao.',
  },
  {
    heading: 'Privacidade',
    body: 'Sem conta, seu progresso fica só neste celular. Com conta, guardamos seu e-mail e seu progresso para ele voltar em outro celular. A contagem de uso do Manual é anônima: só o evento, o caminho e a versão, sem seu nome. Quando o monitoramento de erros estiver ligado, ele envia só o erro técnico e a versão do app para corrigirmos falhas — sem seu nome, e-mail, senha, progresso ou valores.',
  },
  {
    body: 'Ao usar este app, você concorda com estes termos. Última atualização: 1 de janeiro de 2027.',
  },
];

export const SEARCH_STOP = [
  'de','da','do','das','dos','que','eu','me','meu','minha','uma','um','o','a','os','as','na','no','nas','nos','em','para','pra','com','como','e','ou','se','ao','aos','por','pelo','pela','nao','sei','quero','preciso',
];

export function norm(s?: string | null): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function fmtDate(iso?: string): string {
  if (!iso) return '';
  const p = String(iso).slice(0, 10).split('-');
  if (p.length !== 3) return iso;
  const meses = [
    'janeiro','fevereiro','março','abril','maio','junho',
    'julho','agosto','setembro','outubro','novembro','dezembro',
  ];
  return `${Number(p[2])} de ${meses[Number(p[1]) - 1] || ''} de ${p[0]}`;
}

export function stripHtml(html?: string): string {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function urlSegura(u?: string | null): string {
  try {
    const x = new URL(String(u || ''));
    const ok = [
      'www.moj.go.jp',
      'www.br.emb-japan.go.jp',
      'regesmassao.github.io',
      'salro.com.br',
      'www.salro.com.br',
    ];
    return x.protocol === 'https:' && ok.includes(x.hostname) ? x.href : '#';
  } catch {
    /* URL inválida é descartada por segurança */
    return '#';
  }
}

export function momentTagForChapter(n: number): string {
  if (n === 12) return 'Sempre à mão — referência';
  const m = MOMENTS.find((x) => x.chapters.includes(n));
  return m ? m.name : '';
}

export function isChapterFree(ch: BookChapter | null, unlocked: boolean): boolean {
  return Boolean(ch && (ch.free || unlocked));
}

export function isTermFree(term: GlossaryTerm, unlocked: boolean): boolean {
  return unlocked || Boolean(term.cap1);
}

export function isChecklistFree(cl: Checklist, unlocked: boolean): boolean {
  return unlocked || cl.id === FREE_CHECKLIST || cl.id.startsWith('etapa1-');
}

export function searchTokens(q: string): string[] {
  return norm(q)
    .split(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/)
    .filter((w) => w.length > 1 && !SEARCH_STOP.includes(w));
}

export function scoreProblema(p: ProblemaItem, qRaw: string, tokens: string[]): number {
  const q = norm(qRaw).trim();
  const prob = norm(p.problema);
  const sins = (p.sinonimos || []).map(norm);
  let score = 0;
  if (q.length >= 3 && prob.includes(q)) score += 100;
  sins.forEach((s) => {
    if (s === q) score += 90;
    else if (q.length >= 3 && s.includes(q)) score += 70;
    else if (s.length >= 3 && q.includes(s)) score += 60;
  });
  let matched = 0;
  tokens.forEach((w) => {
    let hit = false;
    if (prob.includes(w)) { score += 12; hit = true; }
    if (sins.some((s) => s.includes(w))) { score += 10; hit = true; }
    if (norm(p.resumo).includes(w)) { score += 2; hit = true; }
    if (hit) matched++;
  });
  if (tokens.length > 1 && matched === tokens.length) score += 25;
  return score;
}

export function footerText(book: BookData | null): string {
  return `Salro Manual v${APP_VERSION}${
    book ? ` · Conteúdo v${book.contentVersion} · Atualizado em ${fmtDate(book.updatedAt)}` : ''
  }`;
}

export function termShortGloss(term: GlossaryTerm): string {
  const d = String(term.desc || '');
  const cut = d.split(/[:.]/)[0].trim();
  return cut.length > 72 ? `${cut.slice(0, 72).trim()}…` : cut;
}

export function highlightQueryInHtml(html: string, query?: string): string {
  if (!query || query.trim().length < 2) return html;
  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  return html.replace(/(>[^<]+<)/g, (segment) =>
    segment.replace(regex, '<mark>$1</mark>')
  );
}

export const TAB_VIEWS: ViewName[] = ['home', 'chapters', 'checklists', 'glossary', 'more'];
