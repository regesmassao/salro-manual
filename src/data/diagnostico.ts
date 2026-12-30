export interface DiagOption {
  value: string;
  label: string;
}

export interface DiagQuestion {
  id: string;
  q: string;
  help: string;
  type?: 'number';
  opts: DiagOption[];
  extra?: { id: string; label: string; ph: string };
}

export interface DiagResult {
  cat: 'nisei' | 'sansei' | 'yonsei' | 'wh' | 'descoberta' | 'sem';
  titulo: string;
  desc: string;
  passos: string[];
  travas: string[];
  docs: string[];
  link: [string, string];
}

export const DIAG_QUESTIONS: DiagQuestion[] = [
  { id: 'desc', q: 'Você é descendente de japonês?', help: 'Descendente é quem tem pai, mãe, avô, avó, bisavô ou bisavó japonês.', opts: [{ value: 'sim', label: 'Sim, sou descendente' }, { value: 'nao', label: 'Não sou descendente' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'geracao', q: 'Quem é o japonês da sua família?', help: 'Pense na pessoa japonesa mais próxima de você na família.', opts: [{ value: 'pai', label: 'Meu pai ou minha mãe' }, { value: 'avo', label: 'Meu avô ou minha avó' }, { value: 'bisavo', label: 'Meu bisavô ou minha bisavó' }, { value: 'outro', label: 'Outra pessoa' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'koseki', q: 'Você sabe onde está registrado o koseki dessa pessoa no Japão?', help: 'Koseki é o registro da família no Japão. É o documento que prova a ligação.', opts: [{ value: 'tenho', label: 'Já tenho o koseki' }, { value: 'cidade', label: 'Sei a cidade do registro' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'cadeia', q: 'Os documentos que ligam essa pessoa até você estão completos?', help: 'São as certidões de nascimento e casamento de cada geração, com os nomes iguais.', opts: [{ value: 'sim', label: 'Sim, está tudo completo' }, { value: 'falta', label: 'Falta algum documento' }, { value: 'nome', label: 'Tem nome diferente em algum documento' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'idade', q: 'Qual é a sua idade hoje?', help: 'A idade decide alguns caminhos: Working Holiday é de 18 a 30 anos. Yonsei é de 18 a 35 anos.', type: 'number', opts: [{ value: 'naosei', label: 'Não sei / prefiro não dizer' }] },
  { id: 'mora', q: 'Você mora no Brasil hoje?', help: 'Isso decide em qual consulado você pede e se pode pedir o Working Holiday.', opts: [{ value: 'sim', label: 'Sim, moro no Brasil' }, { value: 'nao', label: 'Não, moro fora do Brasil' }, { value: 'naosei', label: 'Não sei' }], extra: { id: 'cidade', label: 'Em qual estado e cidade? (pode deixar em branco)', ph: 'Ex.: Paraná, Curitiba' } },
  { id: 'whantes', q: 'Você já recebeu o visto Working Holiday do Japão alguma vez?', help: 'Working Holiday é o visto de férias-trabalho. Ele só é dado uma única vez.', opts: [{ value: 'sim', label: 'Sim, já recebi' }, { value: 'nao', label: 'Não, nunca recebi' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'passaporte', q: 'Você já tem passaporte brasileiro válido?', help: 'Válido quer dizer: dentro do prazo, sem estar vencido.', opts: [{ value: 'sim', label: 'Sim, tenho e está válido' }, { value: 'nao', label: 'Não tenho' }, { value: 'vencido', label: 'Tenho, mas está vencido' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'garantidor', q: 'Tem alguém no Japão que pode garantir ou apoiar você no começo?', help: 'Essa pessoa se chama garantidor. Para bisneto, se chama supporter. Sem essa pessoa, alguns pedidos travam.', opts: [{ value: 'parente', label: 'Sim, um parente' }, { value: 'conhecido', label: 'Sim, um conhecido' }, { value: 'empregador', label: 'Sim, um empregador' }, { value: 'ninguem', label: 'Ninguém' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'sustento', q: 'Como você prova o dinheiro para o começo no Japão?', help: 'O governo quer ver que você consegue se sustentar no início.', opts: [{ value: 'saldo', label: 'Tenho saldo guardado no meu nome' }, { value: 'emprego', label: 'Tenho promessa de emprego no Japão' }, { value: 'pessoa', label: 'Uma pessoa no Japão me sustenta' }, { value: 'nenhum', label: 'Ainda não tenho' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'antecedente', q: 'Você tem antecedente criminal ou algum processo?', help: 'Alguns caminhos pedem a certidão de antecedentes. Esta resposta não fica guardada: é só para orientar você.', opts: [{ value: 'nao', label: 'Não tenho' }, { value: 'sim', label: 'Sim, tenho' }, { value: 'conferir', label: 'Prefiro conferir' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'japones', q: 'Como está o seu japonês hoje?', help: 'N5 é o nível inicial. N2 é nível avançado. Se você não fez prova, escolha o mais perto.', opts: [{ value: 'zero', label: 'Zero, não falo nada' }, { value: 'n5', label: 'N5 (inicial)' }, { value: 'n4', label: 'N4' }, { value: 'n3', label: 'N3' }, { value: 'n2', label: 'N2 ou acima' }, { value: 'escola', label: 'Estudei em escola japonesa por 1 ano ou mais' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'companhia', q: 'Você vai sozinho ou com alguém?', help: 'Em alguns caminhos, cônjuge e filhos não podem acompanhar. Por isso perguntamos.', opts: [{ value: 'sozinho', label: 'Vou sozinho(a)' }, { value: 'conjuge', label: 'Com meu cônjuge' }, { value: 'filhos', label: 'Com meus filhos' }, { value: 'todos', label: 'Com cônjuge e filhos' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'objetivo', q: 'Qual é o seu objetivo principal?', help: 'Responda o que você quer de verdade. Isso muda o caminho.', opts: [{ value: 'morar', label: 'Morar e trabalhar no Japão por anos' }, { value: 'ano', label: 'Passar até 1 ano conhecendo, trabalhando para custear a viagem' }, { value: 'naosei', label: 'Não sei ainda' }] },
  { id: 'guardado', q: 'Quanto você já tem guardado para documentos, passagem e primeiros meses?', help: 'Não precisa ser exato. É só para você enxergar o tamanho do preparo.', opts: [{ value: 'nada', label: 'Ainda nada' }, { value: 'pouco', label: 'Um pouco, estou começando' }, { value: 'parte', label: 'Uma parte do que preciso' }, { value: 'reserva', label: 'Já tenho uma reserva guardada' }, { value: 'naosei', label: 'Não sei' }] },
  { id: 'prazo', q: 'Em quanto tempo você imagina ir?', help: 'Documento tem validade e algumas vagas abrem por ano. Prazo muito curto pode travar.', opts: [{ value: '3m', label: 'Em até 3 meses' }, { value: '6m', label: 'De 3 a 6 meses' }, { value: '12m', label: 'De 6 meses a 1 ano' }, { value: 'mais', label: 'Mais de 1 ano' }, { value: 'naosei', label: 'Não sei' }] },
];

export const DIAG_LINKS: Record<string, [string, string]> = {
  nisei: ['Fonte oficial: Agência de Imigração do Japão (ISA) — filho de japonês', 'https://www.moj.go.jp/isa/applications/status/spouseorchildofjapanese02.html'],
  sansei: ['Fonte oficial: Agência de Imigração do Japão (ISA) — neto de japonês', 'https://www.moj.go.jp/isa/applications/status/longtermresident_01.html'],
  yonsei: ['Fonte oficial: Agência de Imigração do Japão (ISA) — programa yonsei', 'https://www.moj.go.jp/isa/applications/resources/nyuukokukanri07_00166.html'],
  wh: ['Fonte oficial: Embaixada do Japão no Brasil — Working Holiday', 'https://www.br.emb-japan.go.jp/itpr_pt/11_000001_01249.html'],
  coe: ['Fonte oficial: Agência de Imigração do Japão (ISA) — como pedir o COE', 'https://www.moj.go.jp/isa/applications/procedures/16-1.html'],
};

export const DIAG_DOCS: Record<string, string[]> = {
  nisei: [
    'Desenhe sua árvore da família: quem é o japonês, com o nome exato do documento',
    'Koseki completo (certidão inteira) do seu pai ou da sua mãe japonês',
    'Sua certidão de nascimento',
    'Certidão de casamento dos seus pais (na rota do consulado)',
    'Prova de sustento: impostos do último ano de quem sustenta no Japão, ou saldo seu, ou promessa de emprego',
    'Carta de garantia de quem garante você no Japão',
    'Registro de residência (jūminhyō) de quem mora com você no Japão, se for o caso',
    'Cópia do passaporte, para o nome sair igual em tudo',
    'Tradução para japonês dos documentos brasileiros',
  ],
  sansei: [
    'Desenhe sua árvore da família: avós japoneses → seus pais → você',
    'Koseki completo dos seus avós japoneses',
    'Certidões de casamento dos avós e dos pais',
    'Certidões de nascimento dos seus pais e a sua',
    'Seu documento oficial de identidade (RG/CIN ou outro)',
    'Certidão de antecedentes criminais',
    'Prova de sustento: saldo no seu nome + promessa de emprego, OU impostos do último ano de quem sustenta no Japão',
    'Carta de garantia: garantidor japonês ou residente permanente no Japão',
    'Tradução para japonês dos documentos brasileiros',
    'Só para pedir 5 anos: prova de japonês no nível pedido (sem isso, não peça 5 anos)',
  ],
  yonsei: [
    'Desenhe sua árvore da família: bisavós japoneses → avós → pais → você',
    'Koseki completo dos seus bisavós japoneses (emitido há até 3 meses na entrega)',
    'Certidões de casamento de bisavós, avós e pais',
    'Certidões de nascimento de avós, pais e a sua',
    'Seu documento oficial de identidade',
    'Certidão de antecedentes criminais',
    'Saldo no seu nome e, se já tiver, promessa de emprego',
    'Prova do seu japonês no nível da sua idade (18–30: N5 ou N4; 31–35: N3 ou acima)',
    'Resultado de exame de saúde e prova de seguro médico',
    'Termo de compromisso do supporter no Japão e os documentos dele',
    'Declaração oficial do programa, preenchida',
    'Tradução para japonês dos documentos brasileiros',
  ],
  wh: [
    'Passaporte brasileiro válido',
    'Formulário de solicitação de visto',
    'Currículo no modelo do consulado',
    'Plano resumido do seu ano no Japão, no modelo oficial',
    'Carta de motivação de cerca de 1 página: férias e cultura são o objetivo principal',
    'Reserva da passagem de ida',
    'Passagem de volta ou prova de dinheiro para comprá-la',
    'Saldo/extratos para se manter no começo, sem depender de salário',
    'Termo de compromisso ou comprovante de seguro médico para todo o período',
  ],
  descoberta: [
    'Desenhe sua árvore da família no papel: nomes, datas e cidades de cada geração',
    'Junte as certidões de nascimento e casamento que você já tem em casa',
    'Pergunte aos parentes mais velhos: nome exato do ancestral japonês e cidade de origem',
    'Descubra a cidade de registro (honseki) — sem ela, não dá para pedir o koseki',
    'Só depois de saber a geração e o koseki, volte aqui e responda de novo',
  ],
  sem: [
    'Guarde esta resposta: nesta base, não há caminho para o seu caso hoje',
    'Não pague ninguém que prometa visto fora das regras oficiais',
    'Se sua situação mudar (idade, onde mora, descoberta de descendência), responda de novo',
  ],
};

export const DIAG_CHECKLIST: Partial<Record<DiagResult['cat'], { id: string; label: string }>> = {
  nisei: { id: 'etapa1-nisei', label: 'Abrir minha lista Etapa 1 — Nisei' },
  sansei: { id: 'etapa1-sansei', label: 'Abrir minha lista Etapa 1 — Sansei' },
  yonsei: { id: 'etapa1-yonsei', label: 'Abrir minha lista Etapa 1 — Yonsei' },
  wh: { id: 'etapa1-working-holiday', label: 'Abrir minha lista Etapa 1 — Working Holiday' },
};

function diagIdadeNum(a: Record<string, string>): number | null {
  const n = parseInt(a.idade || '', 10);
  return Number.isNaN(n) ? null : n;
}

function diagJaponesOkYonsei(a: Record<string, string>): boolean | null {
  const i = diagIdadeNum(a);
  if (i === null) return null;
  if (i >= 18 && i <= 30) return ['n5', 'n4', 'n3', 'n2', 'escola'].includes(a.japones);
  if (i >= 31 && i <= 35) return ['n3', 'n2', 'escola'].includes(a.japones);
  return false;
}

export function diagComputeResult(a: Record<string, string>): DiagResult {
  const idade = diagIdadeNum(a);
  const travas: string[] = [];
  let cat: DiagResult['cat'];
  let titulo: string;
  let desc: string;
  let passos: string[];

  const semGarantidor = a.garantidor === 'ninguem';
  const semSustento = a.sustento === 'nenhum';
  let descDesconhecida = a.desc === 'naosei' || (a.desc === 'sim' && a.geracao === 'naosei');
  if (a.desc === 'sim' && (a.koseki === 'naosei' || a.cadeia === 'naosei')) descDesconhecida = true;
  if (a.desc === 'sim' && a.geracao === 'outro') descDesconhecida = true;

  if (descDesconhecida) {
    cat = 'descoberta';
    titulo = 'Primeiro passo: descobrir sua geração e o koseki';
    desc = 'Você respondeu “não sei” em um ponto que decide tudo. Sem saber a geração e onde está o koseki, ninguém pode dizer seu caminho com honestidade. Seu resultado agora é uma tarefa de descoberta — não uma classificação.';
    passos = [
      'Desenhe a árvore da sua família no papel, geração por geração, com nomes e cidades.',
      'Junte as certidões que já existem em casa e pergunte aos parentes mais velhos pelo nome exato e pela cidade do ancestral japonês.',
      'Com a cidade de registro descoberta, peça o koseki. Depois volte e responda de novo: aí sim dá para apontar o caminho.',
    ];
  } else if (a.desc === 'sim' && a.geracao === 'pai') {
    cat = 'nisei';
    titulo = 'Filho(a) de japonês (nisei)';
    desc = 'Seu caminho provável é o de filho de japonês. O status se chama “Cônjuge ou filho de japonês”. Ser filho não dispensa documento: é preciso provar a ligação com o koseki do seu pai ou da sua mãe.';
    passos = [
      'Confirme o koseki completo do seu pai ou da sua mãe japonês e confira se o nome bate com os documentos brasileiros.',
      'Defina quem garante e quem sustenta você no Japão — ou junte saldo seu / promessa de emprego.',
      'Confira a lista atual da sua rota (COE no Japão ou visto direto no consulado da sua região) antes de pedir documento com validade curta.',
    ];
  } else if (a.desc === 'sim' && a.geracao === 'avo') {
    cat = 'sansei';
    if (semGarantidor && semSustento) {
      titulo = 'Neto(a) de japonês (sansei) — caminho travado por enquanto';
      desc = 'Seu caminho provável é o de neto de japonês (residente de longo prazo). Mas ele está travado no ponto nº 1: você não tem garantidor no Japão nem sustento provado. Sem resolver isso, o pedido não anda.';
      passos = [
        'Resolva quem pode ser seu garantidor no Japão (japonês ou residente permanente) — ou junte saldo no seu nome + promessa de emprego no Japão.',
        'Enquanto isso, complete a cadeia de certidões: avós → pais → você, com nomes iguais.',
        'Não compre passagem nem curso contando com data de aprovação. Primeiro destrave o garantidor/sustento.',
      ];
    } else {
      titulo = 'Neto(a) de japonês (sansei)';
      desc = 'Seu caminho provável é o de neto de japonês (residente de longo prazo). Ele pede a cadeia completa da família, antecedentes criminais e garantidor no Japão.';
      passos = [
        'Complete a cadeia: koseki dos avós + casamentos e nascimentos de cada geração, com nomes iguais.',
        'Confirme garantidor e sustento: carta de garantia + impostos de quem sustenta, ou saldo seu + promessa de emprego.',
        'Confira a lista atual da sua rota (COE ou consulado) e as validades antes de emitir antecedentes e koseki.',
      ];
    }
  } else if (a.desc === 'sim' && a.geracao === 'bisavo') {
    cat = 'yonsei';
    if (idade !== null && idade < 18) {
      titulo = 'Bisneto(a) menor (yonsei) — caminho a conferir';
      desc = 'Bisneto menor, solteiro e dependente de um residente qualificado pode ter caminho como filho dependente. Isso depende de quem chama você, do status dessa pessoa e do sustento provado. Não é automático: precisa conferir caso a caso na fonte oficial.';
      passos = [
        'Confirme quem chamaria você no Japão e qual é o status de residência dessa pessoa.',
        'Complete a cadeia de certidões: bisavós → avós → pais → você.',
        'Confira a categoria exata na Agência de Imigração antes de juntar documento com validade curta.',
      ];
    } else {
      const jOk = diagJaponesOkYonsei(a);
      const travadoYonsei =
        semGarantidor ||
        jOk === false ||
        (idade !== null && (idade < 18 || idade > 35)) ||
        a.companhia === 'conjuge' ||
        a.companhia === 'filhos' ||
        a.companhia === 'todos';
      titulo = travadoYonsei
        ? 'Bisneto(a) (yonsei) — programa travado por enquanto'
        : 'Programa para bisneto(a) (yonsei), 18 a 35 anos';
      desc = 'Bisneto adulto não é “neto com um papel a mais”. Existe um programa próprio, de até 5 anos no total, para conhecer a cultura e o modo de vida do Japão, com trabalho só para complementar os fundos. Não é residência definitiva automática e não pode levar família acompanhando.';
      passos = [
        'Confirme o supporter no Japão: pessoa ou organização qualificada que apoia você de graça nos primeiros 3 anos.',
        'Alcance o japonês da sua idade (18–30: N5 ou N4 provado; 31–35: N3 ou acima) e guarde a prova do exame.',
        'Complete a cadeia de certidões até os bisavós e confira a lista oficial do programa antes de emitir documentos.',
      ];
    }
  } else {
    const whIdade = idade !== null && idade >= 18 && idade <= 30;
    const whOk = whIdade && a.mora === 'sim' && a.whantes === 'nao' && !semSustento && a.objetivo !== 'morar';
    if (whOk) {
      cat = 'wh';
      titulo = 'Working Holiday (férias-trabalho), até 1 ano';
      desc = 'Sem descendência, seu caminho provável nesta base é o Working Holiday: até 1 ano no Japão, uma única vez, com férias e cultura como objetivo principal. Trabalho é só para custear a viagem. Se o objetivo principal for trabalhar, o visto não é concedido.';
      passos = [
        'Confira no consulado da sua região se as solicitações do ano estão abertas — a cota é anual e pode encerrar.',
        'Prepare currículo, plano do ano e carta de motivação nos modelos oficiais, sem inventar experiência.',
        'Junte as provas de dinheiro: ida, volta (ou dinheiro para ela) e saldo para o começo, sem depender de salário.',
      ];
    } else {
      cat = 'sem';
      titulo = 'Nesta base, não há caminho para o seu caso';
      desc = 'Com honestidade: esta base cobre descendentes (filho, neto, bisneto), cônjuge de descendente e Working Holiday para brasileiro de 18 a 30 anos morando no Brasil. Fora disso, ela não tem caminho para indicar — e não vamos inventar um. Esta base não cobre, por exemplo, estudo ou trabalho qualificado.';
      passos = [
        'Veja abaixo onde seu caso trava nesta base — às vezes é um item que muda com o tempo.',
        'Não pague ninguém que prometa visto fora das regras oficiais.',
        'Se algo mudar (descobrir descendência, voltar a morar no Brasil, idade), responda de novo.',
      ];
    }
  }

  if (a.desc === 'sim' && a.koseki === 'naosei' && cat !== 'descoberta') {
    travas.push('Koseki não localizado: sem a cidade de registro, não dá para pedir o documento que prova a ligação.');
  }
  if (a.cadeia === 'falta') travas.push('Falta documento na cadeia da família: casamento ou nascimento de alguma geração precisa ser localizado.');
  if (a.cadeia === 'nome') travas.push('Nome diferente entre documentos: isso é bloqueio, não detalhe. Precisa ser corrigido ou explicado oficialmente.');
  if (semGarantidor && (cat === 'nisei' || cat === 'sansei')) travas.push('Sem garantidor no Japão: a carta de garantia é pedida na sua categoria.');
  if (semGarantidor && cat === 'yonsei') travas.push('Sem supporter no Japão: no programa yonsei, o supporter qualificado é obrigatório nos primeiros 3 anos.');
  if (semSustento && cat !== 'descoberta' && cat !== 'sem') travas.push('Sustento inicial ainda não provado: saldo seu, promessa de emprego ou pessoa no Japão sustentando.');
  if (a.passaporte === 'nao') travas.push('Sem passaporte brasileiro: tire o passaporte antes de qualquer pedido de visto.');
  if (a.passaporte === 'vencido') travas.push('Passaporte vencido: renove antes de pedir visto.');
  if (a.antecedente === 'sim') travas.push('Antecedente criminal/processo: confira oficialmente como isso afeta sua categoria antes de protocolar. Este diagnóstico não julga seu caso.');
  if (a.antecedente === 'conferir' || a.antecedente === 'naosei') travas.push('Antecedentes a conferir: algumas categorias pedem a certidão. Emita só perto da entrega, porque ela tem validade.');
  if (cat === 'yonsei' && idade !== null && idade >= 18) {
    if (idade > 35) travas.push('Idade acima de 35 anos: o programa yonsei adulto é de 18 a 35 anos.');
    const j2 = diagJaponesOkYonsei(a);
    if (j2 === false && idade <= 35) travas.push('Japonês abaixo do nível da sua idade: 18–30 anos pede N5 ou N4 provado; 31–35 pede N3 ou acima.');
    if (a.companhia === 'conjuge' || a.companhia === 'filhos' || a.companhia === 'todos') {
      travas.push('Família acompanhando: no programa yonsei adulto, a regra oficial é não levar cônjuge/filhos junto.');
    }
  }
  if (cat === 'wh') {
    if (a.companhia === 'filhos' || a.companhia === 'todos') {
      travas.push('Dependentes acompanhando: no Working Holiday, só acompanha quem tiver, por conta própria, requisito para entrar.');
    }
    travas.push('Cota anual do Working Holiday: confira se o consulado da sua região está recebendo pedidos na data em que você for protocolar.');
  }
  if (cat === 'sem') {
    if (idade !== null && idade > 30) travas.push('Working Holiday é de 18 a 30 anos no pedido — sua idade está fora dessa faixa.');
    if (a.mora === 'nao') travas.push('Working Holiday pede morar no Brasil no momento do pedido.');
    if (a.whantes === 'sim') travas.push('Working Holiday só é concedido uma única vez — você já recebeu.');
    if (semSustento) travas.push('Working Holiday pede dinheiro inicial sem depender de salário depois da chegada.');
    if (a.objetivo === 'morar') travas.push('Seu objetivo é morar e trabalhar por anos: o Working Holiday é de férias, até 1 ano, sem prorrogação.');
  }
  if (a.prazo === '3m') {
    travas.push('Prazo de até 3 meses é apertado: documento tem validade (certificados no Japão, em regra até 3 meses na entrega à Imigração) e a análise não tem data prometida. Não compre passagem contando com aprovação.');
  }
  if (a.guardado === 'nada') {
    travas.push('Nada guardado ainda: documentos, tradução, passagem e primeiros meses custam dinheiro. Comece a reserva antes de emitir documento com validade.');
  }

  const link =
    cat === 'wh' ? DIAG_LINKS.wh :
    cat === 'nisei' ? DIAG_LINKS.nisei :
    cat === 'sansei' ? DIAG_LINKS.sansei :
    cat === 'yonsei' ? DIAG_LINKS.yonsei :
    DIAG_LINKS.coe;

  return {
    cat,
    titulo,
    desc,
    passos,
    travas,
    docs: DIAG_DOCS[cat] || DIAG_DOCS.descoberta,
    link,
  };
}

/* --- Overwell modelado (2026-12-30), nunca copiado ---
   Só o que faltava, honesto: barras de prontidão derivadas das
   próprias respostas (metodologia visível, sem nota fabricada),
   projeção em marcos sem promessa de prazo de aprovação, objetivo
   espelhado e reenquadramento sem culpa. Preço/garantia cedo ficam
   na tela de resultado (DiagnosticoView), só para caminho viável. */

export interface DiagBarra { label: string; pct: number; nota: string }

export function diagProntidao(a: Record<string, string>): DiagBarra[] {
  const docs = a.koseki === 'tenho' && a.cadeia === 'sim' ? 100
    : a.koseki === 'cidade' || a.cadeia === 'falta' ? 50
    : a.cadeia === 'nome' ? 40 : 20;
  const apoio = ['parente', 'conhecido', 'empregador'].includes(a.garantidor) ? 100
    : a.garantidor === 'ninguem' ? 0 : 30;
  const dinheiro = a.sustento !== 'nenhum' && a.sustento !== 'naosei' && a.guardado === 'reserva' ? 100
    : a.guardado === 'parte' ? 60 : a.guardado === 'pouco' ? 35 : a.guardado === 'nada' ? 10 : 30;
  const japones = a.japones === 'n2' || a.japones === 'escola' ? 100
    : a.japones === 'n3' ? 75 : a.japones === 'n4' ? 55 : a.japones === 'n5' ? 40
    : a.japones === 'zero' ? 10 : 30;
  const prazo = a.prazo === 'mais' ? 100 : a.prazo === '12m' ? 80
    : a.prazo === '6m' ? 55 : a.prazo === '3m' ? 25 : 40;
  return [
    { label: 'Documentos da família', pct: docs, nota: 'koseki + cadeia de certidões, pelas suas respostas' },
    { label: 'Apoio no Japão', pct: apoio, nota: 'garantidor/supporter declarado' },
    { label: 'Dinheiro do começo', pct: dinheiro, nota: 'sustento provado + reserva guardada' },
    { label: 'Japonês hoje', pct: japones, nota: 'nível que você declarou' },
    { label: 'Prazo realista', pct: prazo, nota: 'tempo que você imagina até ir' },
  ];
}

export function diagObjetivoEspelhado(a: Record<string, string>): string {
  if (a.objetivo === 'morar') return 'Você disse: morar e trabalhar no Japão por anos. O plano abaixo é montado para esse objetivo — não para uma viagem curta.';
  if (a.objetivo === 'ano') return 'Você disse: passar até 1 ano conhecendo, trabalhando para custear a viagem. O plano abaixo respeita esse objetivo.';
  return 'Você ainda não fechou o objetivo. Sem problema: o plano abaixo mostra o caminho provável para você decidir com calma.';
}

export const DIAG_MARCOS: Record<DiagResult['cat'], string[]> = {
  nisei: ['Semana 1: árvore da família + koseki conferido', 'Semana 2: garantidor e sustento definidos', 'Semana 3: certidões e traduções na ordem da lista', 'Semana 4: conferir lista oficial da sua rota antes de protocolar'],
  sansei: ['Semana 1: cadeia avós → pais → você desenhada', 'Semana 2: garantidor/sustento destravado', 'Semana 3: certidões completas, nomes iguais', 'Semana 4: antecedentes e koseki só perto da entrega'],
  yonsei: ['Semana 1: supporter confirmado', 'Semana 2: japonês da sua idade em estudo com prova marcada', 'Semana 3: cadeia até os bisavós completa', 'Semana 4: saúde, seguro e lista oficial do programa conferidos'],
  wh: ['Semana 1: consulado e cota do ano conferidos', 'Semana 2: currículo, plano do ano e carta nos modelos oficiais', 'Semana 3: provas de dinheiro juntadas', 'Semana 4: seguro e reservas conferidos antes de protocolar'],
  descoberta: ['Semana 1: árvore da família no papel', 'Semana 2: certidões de casa juntadas', 'Semana 3: nome exato e cidade do ancestral descobertos', 'Semana 4: responder de novo com a geração sabida'],
  sem: ['Semana 1: entender onde o caso trava nesta base', 'Semana 2: não pagar promessa fora da regra oficial', 'Semana 3: acompanhar se algo muda (idade, moradia, descendência)', 'Semana 4: responder de novo se a situação mudar'],
};
