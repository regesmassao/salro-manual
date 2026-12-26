import React from 'react';
import { ArrowRight, BookText, CheckSquare, Lock, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  MOMENTS,
  isChapterFree,
  isTermFree,
  norm,
  scoreProblema,
  searchTokens,
  stripHtml,
} from '@/data/manual';
import type { BookData, ProblemaItem, UserData, ViewName } from '@/types';

interface SearchViewProps {
  book: BookData;
  problemas: ProblemaItem[];
  user: UserData;
  query: string;
  onQueryChange: (q: string) => void;
  onOpenProblema: (p: ProblemaItem) => void;
  onOpenChapter: (n: number, opts?: { secId?: string | null; query?: string; fromSearch?: boolean }) => void;
  onOpenGlossaryTerm: (name: string) => void;
  onNavigate: (view: ViewName) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  book,
  problemas,
  user,
  query,
  onQueryChange,
  onOpenProblema,
  onOpenChapter,
  onOpenGlossaryTerm,
  onNavigate,
}) => {
  const qRaw = query.trim();
  const q = norm(qRaw);

  const searchIndex = React.useMemo(() => {
    const idx: Array<
      | { kind: 'sec'; chN: number; chTitle: string; secId: string; heading?: string; text: string }
      | { kind: 'term'; name: string; text: string }
    > = [];
    book.chapters.forEach((ch) => {
      if (!isChapterFree(ch, user.unlocked)) return;
      ch.sections.forEach((sec) => {
        idx.push({
          kind: 'sec',
          chN: ch.n,
          chTitle: ch.title,
          secId: sec.id,
          heading: sec.heading,
          text: stripHtml(sec.html),
        });
      });
    });
    book.glossary.forEach((t) => {
      if (isTermFree(t, user.unlocked)) {
        idx.push({
          kind: 'term',
          name: t.name,
          text: `${t.name} ${t.reading} ${t.desc}`,
        });
      }
    });
    return idx;
  }, [book, user.unlocked]);

  const destinoLabel = (p: ProblemaItem) => {
    const ch = book.chapters.find((c) => c.n === p.destino.capitulo);
    if (!ch) return '';
    const sec = ch.sections.find((s) => s.id === p.destino.secao);
    return `Capítulo ${ch.n} — ${ch.title}${sec?.heading ? ` · ${sec.heading}` : ''}`;
  };

  const renderProblemaRow = (p: ProblemaItem) => {
    const ch = book.chapters.find((c) => c.n === p.destino.capitulo);
    const locked = ch && !isChapterFree(ch, user.unlocked) && !p.destino.view;
    return (
      <button
        key={p.id}
        type="button"
        onClick={() => onOpenProblema(p)}
        className="group flex w-full flex-col items-start rounded-2xl border border-[#D9E2F0] bg-white p-4 sm:p-5 text-left transition-colors hover:border-[#091835]/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
      >
        <div className="flex w-full items-start justify-between gap-3">
          <span className="text-[0.9688rem] font-bold text-[#091835] leading-snug">
            {p.problema}
          </span>
          {locked ? (
            <Lock className="h-4 w-4 text-[#2D3C57] shrink-0 mt-0.5" />
          ) : (
            <ArrowRight className="h-4 w-4 text-[#4A5A78] group-hover:text-[#E60012] shrink-0 mt-0.5" />
          )}
        </div>
        <span className="mt-1.5 text-sm text-[#2D3C57] leading-relaxed">{p.resumo}</span>
        <span className="mt-2.5 text-sm font-medium text-[#1B2A4A]">
          Vai para: {destinoLabel(p)}
          {locked ? ' · conteúdo completo' : ''}
        </span>
      </button>
    );
  };

  const capMatch = q.match(/^(?:capitulo|cap\.?)\s*(\d{1,2})$/);
  const capCh = capMatch ? book.chapters.find((c) => c.n === Number(capMatch[1])) || null : null;

  const tokens = q.length >= 2 ? searchTokens(qRaw) : [];
  const scoredProblemas =
    q.length >= 2
      ? problemas
          .map((p) => ({ p, score: scoreProblema(p, qRaw, tokens) }))
          .filter((x) => x.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 5)
      : [];

  const textHits = React.useMemo(() => {
    if (q.length < 2) return [];
    const termHits: { key: string; where: string; snippet: string; onClick: () => void }[] = [];
    const secHits: { key: string; where: string; snippet: string; onClick: () => void }[] = [];
    searchIndex.forEach((e, i) => {
      const idx = norm(e.text).indexOf(q);
      if (idx < 0) return;
      const start = Math.max(0, idx - 55);
      const snippet = `${start > 0 ? '…' : ''}${e.text.slice(start, idx + qRaw.length + 75).trim()}…`;
      if (e.kind === 'term') {
        termHits.push({
          key: `t-${i}`,
          where: 'Glossário',
          snippet,
          onClick: () => onOpenGlossaryTerm(e.name),
        });
      } else {
        secHits.push({
          key: `s-${i}`,
          where: `Capítulo ${e.chN} — ${e.chTitle}${e.heading ? ` · ${e.heading}` : ''}`,
          snippet,
          onClick: () => onOpenChapter(e.chN, { secId: e.secId, query: qRaw, fromSearch: true }),
        });
      }
    });
    return termHits.slice(0, 4).concat(secHits.slice(0, 12));
  }, [q, qRaw, searchIndex, onOpenChapter, onOpenGlossaryTerm]);

  const hasAny = Boolean(capCh) || scoredProblemas.length > 0 || textHits.length > 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-salro-enter">
      <div>
        <h1 className="text-[1.625rem] sm:text-[1.875rem] font-bold tracking-tight text-[#091835]">
          Qual é o problema?
        </h1>
        <p className="mt-1.5 text-[0.9375rem] text-[#2D3C57] leading-relaxed">
          Escreva o problema com as suas palavras, uma palavra japonesa ou o número do capítulo. A busca funciona offline e nada sai do aparelho.
        </p>
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#2D3C57]" />
          <Input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Ex.: chegou uma carta da prefeitura"
            aria-label="Qual é o problema?"
            className="pl-11 h-[52px]"
          />
        </div>
        {query && (
          <Button variant="outline" className="h-[52px]" onClick={() => onQueryChange('')}>
            Limpar
          </Button>
        )}
      </form>

      {!user.unlocked && (
        <p className="text-sm text-[#2D3C57] leading-relaxed">
          Na amostra grátis, o Capítulo 1 abre inteiro. Problemas de capítulos do conteúdo completo aparecem com o mapa do que resolvem — sem esconder que existem.
        </p>
      )}

      {!q ? (
        <div className="space-y-8">
          {MOMENTS.map((m) => {
            const list = problemas.filter((p) => p.momento === m.id);
            if (!list.length) return null;
            return (
              <section key={m.id}>
                <h2 className="text-base font-bold text-[#091835] mb-3 pb-2 border-b border-[#DCE6F2]">
                  {m.name}
                </h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {list.map(renderProblemaRow)}
                </div>
              </section>
            );
          })}
        </div>
      ) : q.length < 2 ? (
        <p className="text-sm text-[#2D3C57]">Digite pelo menos 2 letras.</p>
      ) : !hasAny ? (
        <div className="space-y-4">
          <p className="text-sm text-[#2D3C57]">
            Não achei isso no Manual ainda. Talvez um destes problemas seja o seu:
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {problemas.slice(0, 4).map(renderProblemaRow)}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="outline" onClick={() => onNavigate('glossary')}>
              <BookText className="h-4 w-4" />
              Abrir o glossário
            </Button>
            <Button variant="outline" onClick={() => onNavigate('checklists')}>
              <CheckSquare className="h-4 w-4" />
              Abrir os checklists
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {capCh && (
            <button
              type="button"
              onClick={() => onOpenChapter(capCh.n, { fromSearch: true })}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#091835] bg-[#091835] p-5 text-left text-white cursor-pointer"
            >
              <div>
                <span className="text-sm font-semibold text-[#C9A227]">Ir direto ao capítulo</span>
                <span className="mt-0.5 block text-base font-bold">
                  Capítulo {capCh.n} — {capCh.title}
                </span>
              </div>
              {isChapterFree(capCh, user.unlocked) ? (
                <ArrowRight className="h-5 w-5 text-[#C9A227] shrink-0" />
              ) : (
                <Lock className="h-5 w-5 text-[#E2E8F5] shrink-0" />
              )}
            </button>
          )}

          {scoredProblemas.map((x) => renderProblemaRow(x.p))}

          {textHits.map((hit) => (
            <button
              key={hit.key}
              type="button"
              onClick={hit.onClick}
              className="flex w-full flex-col items-start rounded-2xl border border-[#D9E2F0] bg-white p-4 text-left hover:border-[#091835]/35 transition-colors cursor-pointer"
            >
              <span className="text-sm font-semibold text-[#2D3C57]">{hit.where}</span>
              <span className="mt-1 text-sm text-[#1B2A4A] leading-relaxed">{hit.snippet}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
