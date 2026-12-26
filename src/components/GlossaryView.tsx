import React from 'react';
import { ChevronDown, Lock, Search, Star } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { isTermFree, norm, termShortGloss } from '@/data/manual';
import { cn } from '@/lib/utils';
import type { BookData, GlossaryTerm, UserData } from '@/types';

interface GlossaryViewProps {
  book: BookData;
  user: UserData;
  query: string;
  onQueryChange: (q: string) => void;
  onToggleFav: (id: string) => void;
}

const TermRow: React.FC<{
  term: GlossaryTerm;
  free: boolean;
  favOn: boolean;
  onToggleFav: () => void;
}> = ({ term, free, favOn, onToggleFav }) => {
  const [open, setOpen] = React.useState(false);
  const short = free ? termShortGloss(term) : 'conteúdo completo';

  return (
    <div
      className={cn(
        'rounded-xl border border-[#D9E2F0] bg-white transition-colors',
        open && 'border-[#091835]/40'
      )}
    >
      <div className="flex items-center gap-1 pr-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-[58px] flex-1 items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E60012] rounded-xl"
        >
          <span className="min-w-0">
            <span className="inline-flex flex-wrap items-baseline gap-x-2">
              {term.reading && (
                <span className="text-[0.9688rem] font-bold text-[#091835]">{term.reading}</span>
              )}
              <span className="text-[0.9375rem] font-semibold text-[#1B2A4A]">{term.name}</span>
            </span>
            <span className="mt-0.5 block text-sm text-[#2D3C57] truncate">{short}</span>
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-[#4A5A78] transition-transform duration-150',
              open && 'rotate-180 text-[#091835]'
            )}
          />
        </button>

        {free ? (
          <button
            type="button"
            onClick={onToggleFav}
            aria-label={favOn ? 'Remover favorito' : 'Favoritar este termo'}
            aria-pressed={favOn}
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer',
              favOn ? 'text-[#C9A227] bg-[#FFF8E1]' : 'text-[#4A5A78] hover:bg-[#EEF3FA]'
            )}
          >
            <Star className={cn('h-4 w-4', favOn && 'fill-[#C9A227]')} />
          </button>
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center text-[#2D3C57]">
            <Lock className="h-4 w-4" />
          </span>
        )}
      </div>

      {open && (
        <div className="border-t border-[#EEF2F7] px-4 py-3.5 text-sm leading-relaxed text-[#1B2A4A] animate-salro-enter">
          {free ? term.desc || 'Explicação disponível no livro completo.' : 'Parte do conteúdo completo.'}
        </div>
      )}
    </div>
  );
};

export const GlossaryView: React.FC<GlossaryViewProps> = ({
  book,
  user,
  query,
  onQueryChange,
  onToggleFav,
}) => {
  const q = norm(query);
  const seguros = book.glossary.filter((t) => t.family === 'seguros');
  const filtered = book.glossary.filter((t) => {
    if (!q) return t.family !== 'seguros';
    return (
      norm(t.name).includes(q) ||
      norm(t.reading).includes(q) ||
      norm(t.desc).includes(q)
    );
  });

  const grouped = React.useMemo(() => {
    const sorted = [...filtered].sort((a, b) => norm(a.name).localeCompare(norm(b.name)));
    const map = new Map<string, GlossaryTerm[]>();
    sorted.forEach((t) => {
      const letter = norm(t.name).charAt(0).toUpperCase() || '#';
      const arr = map.get(letter) || [];
      arr.push(t);
      map.set(letter, arr);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-salro-enter">
      <div>
        <h1 className="text-[1.625rem] sm:text-[1.875rem] font-bold tracking-tight text-[#091835]">
          Glossário
        </h1>
        <p className="mt-1.5 text-[0.9375rem] text-[#2D3C57] leading-relaxed">
          As palavras do livro, explicadas em português simples. Busque pelo termo, pela leitura japonesa ou pela palavra em português.
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#2D3C57]" />
        <Input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Ex.: juminzei, 保険, imposto…"
          aria-label="Buscar no glossário"
          className="pl-11 h-[52px]"
        />
      </div>

      {!q && seguros.length > 0 && (
        <section className="space-y-3">
          <Card className="p-5 bg-[#091835] text-white border-[#091835]">
            <p className="text-sm font-semibold text-[#C9A227]">A família dos seguros</p>
            <p className="mt-1.5 text-sm text-[#DCE6F5] leading-relaxed">
              Tudo termina em <strong className="text-white">hoken</strong> (seguro) — o começo da palavra diz seguro de quê. É a maior confusão de quem chega; aqui ela fica resolvida de uma vez.
            </p>
          </Card>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {seguros.map((t) => (
              <TermRow
                key={t.name}
                term={t}
                free={isTermFree(t, user.unlocked)}
                favOn={Boolean(user.favs[`term:${t.name}`]?.on)}
                onToggleFav={() => onToggleFav(`term:${t.name}`)}
              />
            ))}
          </div>
        </section>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-[#D9E2F0] bg-white p-6 text-sm text-[#2D3C57]">
          Nenhum termo encontrado. Tente outra grafia — ou busque a palavra em português.
        </p>
      ) : q ? (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {filtered.map((t) => (
            <TermRow
              key={t.name}
              term={t}
              free={isTermFree(t, user.unlocked)}
              favOn={Boolean(user.favs[`term:${t.name}`]?.on)}
              onToggleFav={() => onToggleFav(`term:${t.name}`)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([letter, items]) => (
            <section key={letter}>
              <h2 className="text-sm font-bold text-[#E60012] mb-2.5 pb-1.5 border-b border-[#DCE6F2]">
                {letter}
              </h2>
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                {items.map((t) => (
                  <TermRow
                    key={t.name}
                    term={t}
                    free={isTermFree(t, user.unlocked)}
                    favOn={Boolean(user.favs[`term:${t.name}`]?.on)}
                    onToggleFav={() => onToggleFav(`term:${t.name}`)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
