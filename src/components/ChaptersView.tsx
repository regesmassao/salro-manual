import React from 'react';
import { Check, ChevronRight, Lock, Plane } from 'lucide-react';
import { MOMENTS, isChapterFree } from '@/data/manual';
import { cn } from '@/lib/utils';
import type { BookChapter, BookData } from '@/types';

interface ChaptersViewProps {
  book: BookData;
  unlocked: boolean;
  chapterProgress: (ch: BookChapter) => number;
  onOpenChapter: (n: number) => void;
  onOpenFolha: () => void;
}

const ChapterRow: React.FC<{
  ch: BookChapter;
  free: boolean;
  pct: number;
  onClick: () => void;
}> = ({ ch, free, pct, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group flex min-h-[68px] w-full items-center gap-3.5 rounded-2xl border border-[#D9E2F0] bg-white p-4 text-left transition-all duration-150 hover:border-[#091835]/35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
  >
    <span
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums',
        free
          ? pct === 100
            ? 'bg-[#137333] text-white'
            : 'bg-[#E60012] text-white'
          : 'bg-[#DCE6F2] text-[#091835]'
      )}
    >
      {ch.n}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-[0.9375rem] font-semibold text-[#091835] leading-snug">
        {ch.title}
      </span>
      <span className="mt-0.5 block text-sm text-[#2D3C57] tabular-nums">
        {!free
          ? 'Manual completo — toque para ver como abrir'
          : pct > 0
            ? `${pct}% lido`
            : 'Não iniciado'}
      </span>
    </span>
    {!free ? (
      <Lock className="h-4 w-4 text-[#2D3C57] shrink-0" aria-label="Conteúdo completo" />
    ) : pct === 100 ? (
      <Check className="h-5 w-5 text-[#137333] shrink-0" aria-label="Capítulo lido" />
    ) : (
      <ChevronRight className="h-4 w-4 text-[#4A5A78] group-hover:text-[#091835] shrink-0" />
    )}
  </button>
);

export const ChaptersView: React.FC<ChaptersViewProps> = ({
  book,
  unlocked,
  chapterProgress,
  onOpenChapter,
  onOpenFolha,
}) => {
  const byN = (n: number) => book.chapters.find((c) => c.n === n) || null;
  const ch12 = byN(12);

  return (
    <div className="space-y-10 animate-salro-enter">
      <section>
        <h1 className="text-[1.625rem] sm:text-[1.875rem] font-bold tracking-tight text-[#091835]">
          Ler por momentos
        </h1>
        <p className="mt-1.5 max-w-2xl text-[0.9375rem] text-[#2D3C57] leading-relaxed">
          O livro inteiro, organizado pela jornada. Quem procura pelo número do capítulo encontra no sumário completo, no fim desta tela.
        </p>

        <div className="mt-7 space-y-8">
          {MOMENTS.map((m) => (
            <div key={m.id}>
              <h2 className="text-base font-bold text-[#091835] mb-3 pb-2 border-b border-[#DCE6F2]">
                {m.name}
              </h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {m.chapters.map((n) => {
                  const ch = byN(n);
                  if (!ch) return null;
                  return (
                    <ChapterRow
                      key={`${m.id}-${ch.id}`}
                      ch={ch}
                      free={isChapterFree(ch, unlocked)}
                      pct={chapterProgress(ch)}
                      onClick={() => onOpenChapter(ch.n)}
                    />
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <h2 className="text-base font-bold text-[#091835] mb-3 pb-2 border-b border-[#DCE6F2]">
              Sempre à mão — referência
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {ch12 && (
                <ChapterRow
                  ch={ch12}
                  free={isChapterFree(ch12, unlocked)}
                  pct={chapterProgress(ch12)}
                  onClick={() => onOpenChapter(ch12.n)}
                />
              )}
              <button
                type="button"
                onClick={onOpenFolha}
                className="group flex min-h-[68px] w-full items-center gap-3.5 rounded-2xl border border-[#D9E2F0] bg-white p-4 text-left transition-all duration-150 hover:border-[#091835]/35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF3FA] text-[#091835]">
                  <Plane className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9375rem] font-semibold text-[#091835]">
                    A folha do avião
                  </span>
                  <span className="mt-0.5 block text-sm text-[#2D3C57]">
                    {unlocked ? 'A última página do livro' : 'Conteúdo completo'}
                  </span>
                </span>
                {unlocked ? (
                  <ChevronRight className="h-4 w-4 text-[#4A5A78] group-hover:text-[#091835] shrink-0" />
                ) : (
                  <Lock className="h-4 w-4 text-[#2D3C57] shrink-0" />
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-[1.375rem] font-bold tracking-tight text-[#091835] mb-4">
          O livro — sumário completo
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {book.chapters.map((ch) => (
            <ChapterRow
              key={ch.id}
              ch={ch}
              free={isChapterFree(ch, unlocked)}
              pct={chapterProgress(ch)}
              onClick={() => onOpenChapter(ch.n)}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
