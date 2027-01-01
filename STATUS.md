# STATUS — onde paramos (Salro Manual)

> Qualquer IA (Muse, AI Studio ou outra): leia este arquivo + `AGENTS.md`
> antes de criar/alterar qualquer coisa. Ao terminar uma etapa, atualize
> este arquivo na mesma PR. Sem segredos, sem e-mails, sem dados do casal.

Atualizado: 2027-01-01 (aviso opcional de atualização v1.17.15)

## v1.17.15 (2027-01-01) — aviso opcional de atualização
- Pedido do Reges: avisar quem usa versão anterior que há atualização,
  sem forçar, linguagem de leigo/idoso, dados seguros. Igual nos 6 apps.
- Novo `public/aviso-atualizacao.js` (raiz igual, legado) +
  `public/versao.json`: ao abrir, ao voltar para a aba e a cada 30 min
  busca `./versao.json` sem cache; se a versão publicada é maior, banner
  no topo (papel #FFFCF5, marinho, vermelho #E60012 só detalhe, botões
  >=52px): "Tem uma versão nova do Salro Manual", dados continuam salvos
  neste aparelho, "Atualizar agora" (recarrega com ?atualizado=<versao>)
  ou "Agora não" (volta a avisar só depois de 3 dias para aquela versão;
  versão ainda mais nova avisa de novo; dispensa em
  `salro-aviso-atualizacao-manual`). Nunca apaga/migra dado, nunca força;
  sem internet = silêncio.
- `index.html` carrega o aviso (defer, caminho relativo p/ subpath);
  SW guarda o aviso no cache novo e NÃO cacheia `versao.json`.
  Cache SW public v2-0-11 / raiz v1-17-15; versão 1.17.15 (package,
  src/data/manual.ts, app.js legado); Ajuda no app ganhou a novidade;
  teste test/aviso-atualizacao.test.js (+ pins antigos atualizados).
- Limite honesto: versão antiga sem este código não mostra o banner
  desta vez (network-first já traz a nova ao abrir com internet); daqui
  em diante toda versão futura avisa dentro do app.
- Preço R$ 197/checkout/login/Etapa 1/dados intactos.
  Rollback: reverter merge v1.17.15 (volta v1.17.14).
- Falta: conferência do Reges no iPhone; site Atualizações na mesma
  entrega (outro agente).

## v1.17.14 (2027-01-01) — Sentry monitorar erros, privacidade primeiro
- Aprovado pelo Reges: instalar Sentry começando pelo Manual. SDK
  `@sentry/react` 11.30.0 instalado e tela de falha simples
  ("Algo travou por aqui" + abrir de novo) no ErrorBoundary.
- **Ligado em 2027-01-01**: organização Sentry `salro-x0` (EU),
  projeto React `salro-manual`, plano grátis. DSN público gravado
  como padrão no código (só envia erros, não lê dados nem entra na
  conta; `VITE_SENTRY_DSN` pode sobrescrever; nunca auth token).
  Erro de teste aceito pela ingestão EU: evento
  `f51916fbcdbf42008a4c69f175027658`, release
  `salro-manual@1.17.14`, sem dado pessoal/valor.
- Privacidade: `dataCollection` todo desligado (usuário/IP inferido,
  cookies, cabeçalhos, corpos, query params, variáveis de stack e
  linhas de contexto), sem breadcrumbs/replay/tracing/feedback e
  `beforeSend` removendo usuário, requisição, breadcrumbs, contexto
  livre e limpando e-mail, URL, token/senha e valores monetários da
  mensagem. Só ficam erro técnico limpo, app e versão.
- CSP libera só os hosts oficiais de ingestão do Sentry. Termos >
  Privacidade e Ajuda explicam em linguagem simples. Preço R$ 197,
  checkout, login, Etapa 1 e dados intactos; zero função removida.
- Cache SW public v2-0-10 / raiz v1-17-14; teste
  test/sentry-privacidade.test.js. Rollback: reverter merge v1.17.14
  (volta v1.17.13) ou remover/trocar o DSN padrão e republicar.
- **Conferido pelo Reges em 2027-01-01**: erro de teste do Sentry
  conferido e Manual v1.17.14 conferido no iPhone — correto,
  aprovado. Site Atualizações atualizado na mesma entrega da
  publicação.

## Auditoria 2026-12-31 — isotipo no meio do rodapé (padrão de referência)
- Pedido do Reges: isotipo no meio em todos os rodapés, padrão do Manual.
  Auditoria do head v1.17.13: JÁ estava completo — isotipo oficial sozinho
  centrado (flex flex-col items-center + text-center, h-14 = 56px, faísca
  Vermelho Japão #E60012 só detalhe), frase só no rodapé, versão centrada,
  "Falar com o suporte" 44px reutilizando o suporte in-app, papel #FFFCF5.
- Sem bump de versão: nenhuma mudança de tela/função; bump sem mudança seria
  versão falsa. Só o teste test/rodape-suporte.test.js ganhou travas do
  centro/tamanho para o padrão não regredir. Preço/checkout/login intactos.
- Rollback: reverter o PR desta auditoria (só teste + STATUS).
- Falta: conferência do Reges no iPhone (já listada na v1.17.13).

## v1.17.13 (2026-12-31) — suporte no rodapé padronizado
- Auditoria 2026-12-31: isotipo oficial sozinho, frase "Valorizando
  cada momento." só no rodapé e versão já estavam certos; faltava o
  suporte no rodapé (existia só dentro do app).
- Correção só disso: rodapé ganhou "Falar com o suporte" (toque de
  44px, sublinhado, retorno visual ao tocar) reutilizando a mesma
  janela de suporte in-app (SupportSheet via setSupportOpen), sem
  canal novo. Isotipo continua sozinho, frase/versão legíveis,
  "Termos e privacidade" com o mesmo toque de 44px. Ajuda no app
  atualizada na mesma versão. Preço R$ 197/checkout/login (incl.
  Google oculto até OAuth)/Etapa 1/dados intactos.
- Cache SW public v2-0-9 / raiz v1-17-13; teste
  test/rodape-suporte.test.js. Foto antes/depois (valores
  fictícios) na pasta do objetivo. Rollback: reverter merge
  v1.17.13 (volta v1.17.12, suporte segue dentro do app).
- Falta: conferência do Reges no iPhone (fechar/reabrir pelo ícone
  e tocar "Falar com o suporte" no rodapé).

## v1.17.12 (2026-12-31) — isotipo oficial no rodapé (#50)
- Reges percebeu isotipo errado no rodapé. Causa: `BrandMark` usava os PNGs
  antigos `src/assets/brand/salro-mark-*.png` (S-árvore creme #FBE5BF +
  faísca cobre, cor antiga), diferentes do ícone oficial v1.17.5.
- Correção: marca derivada do arquivo oficial transparente do isotipo
  aprovado (S-árvore), traço papel #FFFCF5 no marinho / marinho #091835 no
  papel, faísca da coroa Vermelho Japão #E60012 (acento Manual, só detalhe),
  em `src/lib/brand-mark.ts` (data URI, sem binário novo no repo). Rodapé
  assina com o isotipo sozinho, maior (h-14), linha "Valorizando cada
  momento." mantida; topo/telas usam a mesma marca corrigida. Ajuda no app
  atualizada na mesma versão. Zero função removida; preço R$ 197/checkout/
  login (incl. Google v1.17.11)/dados intactos.
- Cache SW public v2-0-8 / raiz v1-17-12; teste
  test/isotipo-rodape.test.js barra a marca antiga voltar.
  Rollback: reverter merge v1.17.12 (volta v1.17.11).
- Falta: conferência do Reges no iPhone (fechar/reabrir pelo ícone).

## v1.17.11 (2026-12-31) — Entrar com Google como opção extra
- Aprovado pelo Reges: Google é opção EXTRA. O caminho principal
  continua sendo “Receber link de entrada no e-mail”, visível primeiro
  na tela da conta; depois vem o Google (quando ligado) e depois
  criar conta/entrar com senha. Zero função removida; preço/checkout/
  dados intactos.
- Sem CTA morto e sem client ID inventado: a seção “Entrar com
  Google” só aparece se GET /conta/google/config (salro-auth)
  responder enabled=true + clientId válido do Google. Desligado,
  erro ou sem clientId = nada na tela. Em 2026-12-31 a config ainda
  respondia 404 no Worker, então em produção o botão fica OCULTO até
  o client ID ser ligado no servidor — sem nova versão do app.
- Botão oficial Google Identity Services (renderButton, large,
  pt-BR, “signin_with”), papel #FFFCF5, marinho #091835, vermelho
  #E60012 só no filete lateral; área de toque de pelo menos 56px
  (botão oficial large tem 40px, escala visual 1,4x com largura
  calculada para caber). Texto de ajuda na tela: use o mesmo e-mail
  da compra; com e-mail diferente, o acesso pago não abre.
- Callback envia só a credential em POST /conta/google; quem valida
  é o servidor. Credential/token/senha nunca registrados nem
  guardados no cliente. A sessão que volta segue o mesmo mecanismo
  de sempre (sm-conta via onLoggedIn/saveAccount) e os liberados são
  atualizados (resposta do Google + conferência /conta/eu, que agora
  também lê o campo liberados). Erros em pt-BR claro, sempre
  apontando o link no e-mail como caminho que continua funcionando.
- CSP do index.html liberou só os endereços oficiais do GIS
  (script/frame/connect/style em accounts.google.com/gsi) e o
  referrer virou strict-origin-when-cross-origin (recomendado pelo
  Google; só a origem vai para fora, nunca o caminho).
- Ajuda no app atualizada na mesma versão (Ajustes > Guardar seu
  progresso, dica de acesso simples e Termos > Seu acesso).
  Cache SW public v2-0-7 / raiz v1-17-11; versão 1.17.11 (package,
  src/data/manual.ts, app.js legado); teste test/entrar-google.test.js.
  Rollback: reverter o merge da v1.17.11 (volta v1.17.10; o Google
  some da tela e link/senha seguem como antes).
- Falta: conferência do Reges no iPhone (fechar/reabrir pelo ícone;
  com a config desligada, confirmar que NADA do Google aparece e o
  link segue primeiro). Quando o client ID ligar no servidor,
  conferir o botão grande, entrar com o e-mail da compra e confirmar
  que o Manual completo libera; com outro e-mail, confirmar que o
  acesso pago não abre e a mensagem explica.

## v1.17.10 (2026-12-31) — papel quase branco quente, sem bege
- Reges apontou: o papel #FFF8EC da v1.17.9 ainda parecia bege.
  Correção: papel quase branco quente #FFFCF5 dominante (fundo,
  theme-color e telas do App), superfície/cartão branco #FFFFFF;
  resíduo bege removido (#FFF8EC, #FFFDF7 e #FFF7E8 fora de
  src/index/App/Início). Sem grade/textura/gradiente no CSS de
  produção (src/index.css). Marinho #091835 médio, dourado #C9A227
  só filete/detalhe, vermelho Japão #E60012 só detalhe/foco.
  Zero função removida; preço R$ 197/checkout/login/dados intactos
  (nenhum arquivo de preço, checkout ou login foi alterado).
- Manual dos apps atualizado na mesma versão (capítulo Manual,
  nota v1.17.10). Cache SW public v2-0-6 / raiz v1-17-10; teste
  test/ojo-manual.test.js barra bege (#FFF8EC/#FBE5BF/#F6ECD8/
  #E3D9C4/#FFFDF7/#FFF7E8) e grade/gradiente de voltar.
  Rollback: reverter merge v1.17.10 (volta v1.17.9).
- Falta: conferência do Reges no iPhone (fechar/reabrir pelo ícone).

## v1.17.9 (2026-12-31) — Manual sem creme: papel claro padrão catálogo
- Reges apontou: cor do Manual ainda constava creme; padrão é papel
  claro. Auditoria: fundo já era #FFF8EC (OJO), mas secundário/muted
  #F6ECD8 e bordas #E3D9C4 puxavam bege/creme lavado (descartado no
  catálogo de ideias). Correção: papel claro #FFF8EC dominante,
  marinho #091835 médio, dourado #C9A227 só filete/detalhe, vermelho
  Japão #E60012 só detalhe/foco; secundário #EEF3FA e bordas
  #D9E2F0 (azul-marinho clarinho). Zero função removida; preço/
  checkout/login/dados intactos.
- Auditoria cores catálogo (2026-12-31, código local mais recente):
  Salário/Recibos/Vendas papel claro com resíduo creme pequeno;
  Meu IR e Central ainda têm mais #FBE5BF em detalhe/logo — corrigir
  nas próximas versões naturais, um por vez; site atual escuro
  (preto/cinza), fora do papel claro — decisão do Reges pendente.
- Cache SW public v2-0-5 / raiz v1-17-9; teste test/ojo-manual.test.js
  barra creme/bege voltar. Rollback: reverter merge v1.17.9.
- Falta: conferência do Reges no iPhone (fechar/reabrir pelo ícone).

## Quadradinhos copiar/colar — auditoria 2026-12-31 (#40): NÃO se aplica ao Manual
- Regra nova do Reges: campo que precise copiar/colar ganha só
  quadradinhos pequenos copiar/colar ao lado daquele campo; nenhum
  botão gigante escrito.
- Reconfirmado no head atual (v1.17.8 OJO): o Manual NÃO tem campo de
  chave secreta de sync visível/editável (auditoria #38 segue válida).
  Senha de login (mascarada + olho) e token de sessão/magic link
  NUNCA copiar/mostrar — quadradinho nesses campos exporia credencial.
- Único copiar do app: "Copiar link do Manual" no leitor (link
  público, sem segredo), botão pequeno `secondary size=sm` — nenhum
  botão gigante de copiar acesso/link/chave existe para trocar.
- Conclusão: nenhuma mudança de código/versão; só este registro.
  Login memorizado, manifest absoluto /salro-manual/ e dados intactos.
  Reavaliar se um dia o Manual ganhar campo de chave sync visível:
  aí nascem os quadradinhos ao lado daquele campo.
  Rollback: reverter este commit de STATUS.

## v1.17.8 (2026-12-31) — padrão OJO do Salário aplicado ao Manual
- Autorizado pelo Reges. Hero benefício gigante "Como faço sem errar?"
  (cabeça do usuário), Etapa 1 documentos primeiro logo abaixo; papel
  claro #FFF8EC + marinho, acento Manual Vermelho Japão #E60012 só em
  detalhe (ponto/foco/ícone ativo), nunca valor nem texto longo — preço
  R$ 197 segue marinho. Fonte normal 17px, leitura maior, toques maiores
  (CTA 60px, atalhos 92px, abas 72px).
- Início curto: 5 atalhos grandes (Etapa 1 documentos, diagnóstico,
  capítulos, busca pelo problema, glossário) e dobras para momentos da
  jornada e problemas comuns. Zero função removida: 12 capítulos (cap. 1
  grátis), progresso %, próximo capítulo/continuar, magic link/entrar sem
  senha, compra desbloqueia só o pago, preço/checkout intactos, conteúdo
  pago só após login (Neon/Worker), suporte, login memorizado 180d,
  manifest absoluto /salro-manual/, senha mascarada com olho.
- Ajuda no app atualizada na mesma versão (Início/atalhos/dobras).
  Cache SW public v2-0-4 / raiz v1-17-8; teste test/ojo-manual.test.js.
  Rollback: reverter o merge da v1.17.8 (volta v1.17.7).
- Falta: conferência do Reges no iPhone (fechar/reabrir pelo ícone).

## Copiar acesso/chave — auditoria 2026-12-31 (#38): NÃO se aplica ao Manual
- Pedido: botão "Copiar acesso" igual ao do Vendas (link + chave da
  nuvem) onde houver chave/link copiável; senha de login nunca
  copiar/mostrar.
- Auditoria de `src/` (produção Vite/React): o Manual NÃO tem campo de
  chave secreta de sync visível/editável. O acesso é conta: login com
  senha (mascarada + olho, v1.17.6; senha nunca guardada pelo app),
  link mágico por e-mail (uso único, chega no e-mail, é consumido do
  `#acesso=` e apagado da URL ao abrir — nunca exibido no app) e token
  de sessão revogável em `sm-conta` (credencial bearer: nunca copiar,
  mostrar ou registrar).
- Ponte legada `sm-conn` (url+key) ainda existe no código de sync, mas
  sem nenhum campo na tela (SettingsView não renderiza link/chave) e a
  Central não lê ponte do Manual: botão de copiar exporia uma chave
  invisível sem destino útil. Não inventar botão de copiar senha/token.
- Já existe "Copiar link do Manual" no leitor (link público do app,
  sem segredo). Ressalva registrada: ele copia `location.href`; o
  `#acesso=` é removido ao abrir, mas endurecer para copiar só
  origem+caminho fica como melhoria futura (sem urgência, não feito
  nesta etapa para não mexer em produção sem necessidade).
- Conclusão: nenhuma mudança de código/versão no Manual nesta etapa;
  só este registro. Rollback: reverter este commit de STATUS.
  Reavaliar se um dia o Manual ganhar campo de chave sync visível.


## v1.17.7 (2026-12-31) — sessão memorizada, login só primeira vez (#36)
- Reges: ícone pedia login/senha toda vez. Auditoria: token já ficava
  em localStorage (sm-conta, armazenamento do ícone PWA é separado da
  aba do Safari — entrar no Safari não loga o ícone), Worker sessão
  30 dias/rotação 7 dias, mas MAX_SESSOES=5 derrubava sessões antigas,
  rotação apagava token antigo sem carência, tela da conta mostrava
  formulário mesmo conectado e autocomplete=off impedia o iPhone de
  guardar a senha.
- Cliente: conta conectada não mostra formulário (só conectado+sair),
  login current-password/senha nova new-password p/ Senhas do iPhone,
  loadAccount valida token+e-mail, saveAccount pede armazenamento
  persistente, ajuda explica login memorizado. Senha nunca guardada.
  Cache SW public v2-0-3 / raiz v1-17-7; teste
  test/sessao-persistente.test.js.
- Worker salro-auth: sessão longa revogável (ver repo salro-auth).
  Rollback cliente: reverter merge v1.17.7.

## Manifest 404 (2026-12-31, #34)
- Ícone novo abria 404 igual Meu IR: manifest raiz+public com
  start_url ./index.html, scope ./ e ícones relativos; Vite emite
  manifest em assets/ e iOS resolve dentro de assets/.
- Correção: start_url e scope /salro-manual/, ícones absolutos
  /salro-manual/icon-*, index linka /salro-manual/manifest.webmanifest;
  teste test/manifest-start-url.test.js. Dados/login/preço/checkout
  intactos. Rollback: reverter merge desta correção.

## v1.17.6 (2026-12-31) — senha mascarada com olho
- Auditoria: senha de login e senha nova já eram `type=password`, mas
  sem olho e login com `current-password`; nenhum `console.*` em
  produção (segredo nunca logado). Não há campo de chave/token no
  Manual de produção (src/).
- Correção: `SecretInput` (ui/input.tsx) nasce mascarado,
  `autocomplete off`, olho rotulado Mostrar/Ocultar, remascara ao sair
  do app; usado em `conta-senha` e `conta-senha-nova`. Ajuda no app
  explica o olho. Cache SW public v2-0-2 / raiz v1-17-6; versão 1.17.6
  (package, src/data/manual.ts, app.js legado); teste
  `test/chave-secreta.test.js`. Dados/login/preço/checkout intactos.
  Rollback: reverter o merge da v1.17.6.

## Estado
- Produção: Vite/React em GitHub Pages, URL `regesmassao.github.io/salro-manual/`.
- Manual completo à venda Hotmart/Kiwify R$ 197 (primeiros 100), depois R$ 997.
  **Lojas NÃO atualizar/publicar enquanto houver qualquer falha aberta**
  (critério do Reges, 2026-12-30) e sem OK dele.
- Progresso geral % visível, próximo capítulo, número verde ao ler 100%,
  rodapé corrigido (#19) e login/e-mail família (FAMILY_EMAILS no Worker,
  acesso total uso do dono) já estão no código.
- Correção 2026-12-30: falha ao baixar conteúdo pago agora mostra aviso
  com botão "Tentar de novo" (antes era silenciosa).
- Diagnóstico 2026-12-30 (mecanismo Overwell modelado, nunca copiado;
  exemplo aprovado pelo Reges): resultado ganhou objetivo espelhado,
  reenquadramento sem culpa, barras de prontidão derivadas só das
  respostas (metodologia visível, sem nota oficial/promessa de visto),
  marcos semana 1–4 de preparo e preço/garantia cedo no resultado
  (R$ 197 primeiros 100/depois R$ 997, garantia 7 dias, antes de
  cadastro) só para caminho viável. Sem preço atrás de e-mail, sem
  carregamento teatral, sem prova social sem fonte.

- Ícone v1.17.5 (2026-12-31, desenho aprovado pelo Reges no exemplo dos
  6 ícones escuros papel claro): fundo #090E1C, isotipo papel claro
  #FFF8EC (não bege), faísca Manual Vermelho Japão #E60012, sem a barra
  vermelha antiga. Novos: public/icon-180.png (apple-touch),
  icon-192/512.png (manifest any), icon-maskable-192/512.png,
  favicon-32.png e icon.svg reembutido (raiz = public). Os PNGs NÃO vão
  binários no repo: o conector GitHub só sobe texto UTF-8 (testado
  2026-12-31 na branch: PNG latin-1 corrompeu 1268->1879 bytes e base64
  foi gravado literal; arquivo de teste removido da branch). Eles vivem
  como payload em scripts/icones-base64.json e scripts/gerar-icones.mjs
  os escreve byte a byte no dist/ a cada build (package.json build);
  o site publicado serve PNG de verdade. Não "consertar" subindo PNG
  pelo conector sem conferir o hash do blob. Manifest
  background/theme #090E1C; cache SW public v2-0-1 / raiz v1-17-5;
  versão 1.17.4 -> 1.17.5 (package, src/data/manual.ts, app.js legado).
  Dados/login/preço/checkout intactos; nada apagado.
  Já lido: AGENTS.md + este STATUS + exemplo aprovado antes de alterar.
  Decidido: recolorir o isotipo do icon.svg atual (mesma forma) em vez
  de redesenhar; maskable com respiro (marca ~62% da altura).
  Feito: ícones gerados, referências atualizadas, teste
  test/icones-escuros.test.js. Falta: conferência do Reges no iPhone
  (ícone na tela inicial pode exigir remover e readicionar o atalho) e
  a conferência já listada abaixo. Status não bloqueia publicar
  (regra do Reges, 2026-12-31).

## Aguardando conferência do Reges no iPhone
1. Fechar/reabrir o app (cache) e confirmar: progresso %, próximo capítulo
   realmente avança, número verde após ler, rodapé vertical e horizontal.
2. Login família ao vivo (Manual + um app pago), sem expor e-mail.
3. Só com tudo verde: atualizar Hotmart/Kiwify (descrição/capa/acesso sem
   senha/bumps/suporte), sem mudar preço, garantia ou checkout.

## Erros registrados (não repetir)
- Declarar função ausente sem ler o log recente do repo (progresso/marcar
  lido já existiam quando uma auditoria disse que não).
- Catch comentado não é erro tratado: comprador precisa de aviso + retry.
- Declarar pronto sem teste no aparelho: cache PWA mascara build nova.
- Push do AI Studio pode cair em `producao-nao-usar`: conferir branch
  antes de concluir que uma correção falhou.
