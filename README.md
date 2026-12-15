# Salro Manual — Brasileiro no Japão

O app do **Manual do Brasileiro no Japão**: o livro em formato de PWA —
leitura organizada por momentos da jornada, checklists marcáveis,
glossário pesquisável, busca no livro inteiro e a folha do avião como
página especial.

**No ar:** https://regesmassao.github.io/salro-manual/

## Versões

- App: **v1.0.6** (rodapé da tela inicial mostra app + conteúdo)
- Conteúdo do livro: **v1.3** (`content/book.json`, gerado dos capítulos
  aprovados do livro — a fonte da verdade é o livro, nunca o app)

## Como o conteúdo é gerado

`build-content.py` lê a montagem aprovada do livro
(`manual-completo-revisado.md`, fora deste repositório) e gera
`content/book.json` (capítulos em seções, glossário de 52 termos, as 4
checklists oficiais e a folha do avião). Atualização de capítulo =
nova versão de conteúdo, sem versão nova do app.

## Estrutura

- `index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`
- `content/book.json` — o livro (versionado)
- `icon-180.png`, `icon-192.png`, `icon-512.png`

## Nuvem (ponte Salro)

Os dados do usuário (progresso, checklists, favoritos) sincronizam por
uma ponte Apps Script/Drive no padrão Salro. O destrave do conteúdo
completo é local por aparelho e nunca viaja pela nuvem. O script da ponte e o guia
de ativação ficam **fora** deste repositório (`ponte-manual.gs` e
`nuvem-manual-script-e-guia.md`, na pasta de trabalho) — a chave da ponte
nunca entra no código público; ela é colada nos Ajustes de cada aparelho.
