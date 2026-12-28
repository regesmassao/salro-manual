# Estado rápido — projecto Salro

**Actualizado:** 2026-12-29
**Uso:** ponto de partida para novas tarefas; confirmar no GitHub o estado vivo antes de agir. Este ficheiro resume contexto, não substitui issues, PRs ou documentação técnica.

## Repositórios e estado

### `salro-manual`
- **Publicado:** PR [#19](https://github.com/regesmassao/salro-manual/pull/19), commit `027dff4`, corrigiu o rodapé móvel: separador solto removido e disposição adequada na vertical/horizontal. Pages run [52323868232](https://github.com/regesmassao/salro-manual/actions/runs/52323868232) passou; URL pública respondeu HTTP 200.
- **Concluído anteriormente:** PRs #5 (seguir para o próximo capítulo), #8 (marcar leitura/progresso), #10 (tema e progresso global), #13 (rodapé do diagnóstico), #15 (busca por “avalista”) e #17 (Actions Node.js 24); todos integrados.
- **Issues abertas mas aparentemente resolvidas:** [#14](https://github.com/regesmassao/salro-manual/issues/14) pelo PR #15 e [#16](https://github.com/regesmassao/salro-manual/issues/16) pelo PR #17. Falta apenas fechar/limpar o tracker.
- [Issue #2](https://github.com/regesmassao/salro-manual/issues/2) sobre auditoria de autenticação está fechada.

### `salro-site`
- PR [#10](https://github.com/regesmassao/salro-site/pull/10) integrou as melhorias visuais/textuais da página inicial; a imagem principal e a separação de Valores/Visão foram aprovadas pelo utilizador.
- **Pendências abertas:** [#1](https://github.com/regesmassao/salro-site/issues/1) teste pós-Natal da compra combo de R$5 nas duas plataformas (validar webhook e acesso aos quatro produtos; ofertas de teste desactivadas); [#2](https://github.com/regesmassao/salro-site/issues/2) links de checkout avulsos para Salário/Recibos/Meu IR; [#3](https://github.com/regesmassao/salro-site/issues/3) gates pagos e código atrás do Worker; [#4](https://github.com/regesmassao/salro-site/issues/4) skeleton/lazy loading e `prefers-reduced-motion`.

### `salro-auth`
- PR [#2](https://github.com/regesmassao/salro-auth/pull/2) integrado: Worker versionado e sessão exige e-mail verificado. Na última consulta não havia issues abertas.

## Próximas acções sugeridas

1. Fechar as issues já resolvidas #14 e #16 do Manual.
2. Preparar o teste ponta a ponta da issue #1 do site; obter autorização específica antes de compras ou alterações nas plataformas.
3. Definir em conjunto o escopo e a ordem das issues #2 e #3 do site.
4. Tratar a issue #4 como polimento de UX.

## Regras e decisões duradouras

- Alterações em repositórios seguem **issue → branch → PR**.
- Não fazer merge nem publicar sem pedido explícito para a alteração concreta.
- Não alterar configurações de Hotmart/Kiwify nem realizar compras/testes pagos sem aprovação específica.
- Antes de publicar o Manual, executar `npm test`, `npm run lint`, `npm run build` e `node --test test/untangle-minimo.test.js`.
- Actualizar este resumo após mudanças relevantes; ao iniciar uma tarefa, ler primeiro este ficheiro e confirmar apenas os estados necessários no GitHub.
