import React from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookText,
  Check,
  CheckSquare,
  Copy,
  MoreHorizontal,
  Plane,
  Search,
  Star,
  HelpCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  STORYBOARDS,
  highlightQueryInHtml,
  momentTagForChapter,
} from '@/data/manual';
import { cn } from '@/lib/utils';
import type { BookChapter, FontSize, UserData, ViewName } from '@/types';
import { readerFooterAction } from '@/lib/reader-navigation.mjs';
import { chapterReadProgress } from '@/lib/reader-progress.mjs';

interface ReaderViewProps {
  chapter: BookChapter;
  user: UserData;
  totalProgressPct: number;
  fromSearch?: boolean;
  highlightSecId?: string | null;
  highlightQuery?: string;
  nextChapter: BookChapter | null;
  onBack: () => void;
  onToggleStep: (secId: string, on: boolean) => void;
  onToggleChapterRead: (on: boolean) => void;
  onToggleFav: (id: string) => void;
  onOpenNextChapter: () => void;
  onNavigate: (view: ViewName) => void;
  onOpenFolha: () => void;
  onCopyLink: () => void;
  onOpenSupport: () => void;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  chapter,
  user,
  totalProgressPct,
  fromSearch,
  highlightSecId,
  highlightQuery,
  nextChapter,
  onBack,
  onToggleStep,
  onToggleChapterRead,
  onToggleFav,
  onOpenNextChapter,
  onNavigate,
  onOpenFolha,
  onCopyLink,
  onOpenSupport,
}) => {
  const [moreOpen, setMoreOpen] = React.useState(false);
  const readProgress = chapterReadProgress(user.read, chapter.sections.map((section) => section.id));
  const doneCount = readProgress.done;
  const pct = readProgress.percent;
  const chapterFullyRead = readProgress.total > 0 && doneCount === readProgress.total;
  const momentTag = momentTagForChapter(chapter.n);
  const chapterHeadingRef = React.useRef<HTMLHeadingElement>(null);
  const pendingSection = chapter.sections.find((s) => !user.read[s.id]?.on) || null;
  const footerAction = readerFooterAction({
    hasNextChapter: Boolean(nextChapter),
    hasPendingSection: Boolean(pendingSection),
  });

  const proseSizeClass: Record<FontSize, string> = {
    small: 'reader-prose-small',
    normal: '',
    large: 'reader-prose-large',
  };

  React.useEffect(() => {
    if (!highlightSecId) return;
    const el = document.getElementById(`sec-${highlightSecId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [highlightSecId, chapter.id]);

  React.useEffect(() => {
    if (highlightSecId) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    chapterHeadingRef.current?.scrollIntoView({ behavior, block: 'start' });
  }, [chapter.id, highlightSecId]);

  const handlePendingSection = () => {
    if (pendingSection) {
      const el = document.getElementById(`sec-${pendingSection.id}`);
      if (el) {
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        el.scrollIntoView({ behavior, block: 'start' });
      }
    }
  };

  const handlePrimaryNavigation = () => {
    if (footerAction.primary === 'next-chapter') {
      onOpenNextChapter();
      return;
    }
    onNavigate('home');
  };

  return (
    <div className="mx-auto max-w-5xl pb-20 animate-salro-enter">
      <div className="mb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 text-[#2D3C57]">
          <ArrowLeft className="h-4 w-4" />
          {fromSearch ? 'Voltar à busca' : 'Voltar'}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Desktop quiet chapter index rail */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          <p className="text-sm font-semibold text-[#2D3C57] mb-3">
            Passos do capítulo {chapter.n}
          </p>
          <nav className="space-y-1 border-l border-[#DCE6F2] pl-3" aria-label="Passos deste capítulo">
            {chapter.sections.map((sec, idx) => {
              const read = Boolean(user.read[sec.id]?.on);
              return (
                <a
                  key={sec.id}
                  href={`#sec-${sec.id}`}
                  className="flex items-start gap-2 rounded-lg py-1.5 px-2 text-sm leading-snug text-[#2D3C57] hover:bg-[#EEF3FA] hover:text-[#091835] transition-colors"
                >
                  <span
                    className={cn(
                      'shrink-0 tabular-nums font-semibold mt-0.5',
                      read ? 'text-[#137333]' : 'text-[#4A5A78]'
                    )}
                  >
                    {read ? '✓' : `${idx + 1}.`}
                  </span>
                  <span className="line-clamp-2">{sec.heading || 'Abertura do capítulo'}</span>
                </a>
              );
            })}
          </nav>
        </aside>

        {/* Main reading column */}
        <div className="lg:col-span-9 max-w-[740px]">
          <header className="mb-5">
            {momentTag && (
              <p className="text-sm font-semibold text-[#2D3C57] mb-1.5">{momentTag}</p>
            )}
            <h1
              ref={chapterHeadingRef}
              id="reader-chapter-start"
              tabIndex={-1}
              className="scroll-mt-24 text-[1.625rem] sm:text-[2rem] font-bold tracking-tight text-[#091835] leading-tight [text-wrap:balance]"
            >
              Capítulo {chapter.n} — {chapter.title}
            </h1>
          </header>

          {/* Sticky reading progress */}
          <div className="sticky top-[56px] md:top-[64px] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-[#F7F9FC] border-b-2 border-[#D9E2F0] mb-6">
            <Progress value={pct} slim label="Progresso deste capítulo" />
            <div className="mt-2 flex flex-col gap-2 text-sm font-semibold text-[#091835] tabular-nums sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center justify-between gap-3">
                <span>
                  {doneCount} de {readProgress.total} passos lidos
                </span>
                <span>{pct}%</span>
              </div>
              {readProgress.total > 0 && (
                <Button
                  variant={chapterFullyRead ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => onToggleChapterRead(!chapterFullyRead)}
                  aria-pressed={chapterFullyRead}
                  className="min-h-10 self-start"
                >
                  <CheckSquare className="h-4 w-4" />
                  {chapterFullyRead ? 'Desmarcar capítulo' : 'Marcar capítulo como lido'}
                </Button>
              )}
            </div>
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#2D3C57] tabular-nums">
                <span>Progresso no livro</span>
                <span>{totalProgressPct}%</span>
              </div>
              <Progress value={totalProgressPct} slim label="Progresso no livro" />
            </div>
          </div>

          <div className="space-y-5">
            {chapter.sections.map((sec, idx) => {
              const read = Boolean(user.read[sec.id]?.on);
              const favOn = Boolean(user.favs[`sec:${sec.id}`]?.on);
              const title = sec.heading || 'Abertura do capítulo';
              const sb = STORYBOARDS[sec.id];
              const html = highlightQueryInHtml(
                sec.html,
                highlightSecId === sec.id ? highlightQuery : undefined
              );

              return (
                <article
                  key={sec.id}
                  id={`sec-${sec.id}`}
                  className={cn(
                    'scroll-mt-32 rounded-2xl border bg-white p-5 sm:p-7 transition-colors duration-200',
                    highlightSecId === sec.id
                      ? 'border-[#E60012] ring-1 ring-[#E60012]/30'
                      : read
                        ? 'border-[#C9E2D2]'
                        : 'border-[#D9E2F0]'
                  )}
                >
                  <div className="flex items-start justify-between gap-3 mb-5 pb-4 border-b border-[#EEF2F7]">
                    <label className="flex flex-1 items-start gap-3.5 cursor-pointer select-none min-h-[44px]">
                      <input
                        type="checkbox"
                        checked={read}
                        onChange={(e) => onToggleStep(sec.id, e.target.checked)}
                        className="sr-only"
                        aria-label={`Marcar o passo ${idx + 1} como lido: ${title}`}
                      />
                      <span
                        className={cn(
                          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums transition-all duration-150',
                          read
                            ? 'bg-[#137333] text-white'
                            : 'bg-[#E60012] text-white hover:bg-[#B8000E]'
                        )}
                      >
                        {read ? <Check className="h-4 w-4" strokeWidth={3} /> : idx + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold text-[#2D3C57] tabular-nums">
                          Passo {idx + 1} de {chapter.sections.length}
                          {read ? ' · lido' : ''}
                        </span>
                        <h2 className="mt-0.5 text-[1.1875rem] font-bold tracking-tight text-[#091835] leading-snug">
                          {title}
                        </h2>
                      </div>
                    </label>

                    <button
                      type="button"
                      onClick={() => onToggleFav(`sec:${sec.id}`)}
                      aria-label={favOn ? 'Remover dos favoritos' : 'Favoritar esta parte'}
                      aria-pressed={favOn}
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]',
                        favOn
                          ? 'bg-[#FFF8E1] text-[#C9A227]'
                          : 'text-[#4A5A78] hover:bg-[#EEF3FA] hover:text-[#091835]'
                      )}
                    >
                      <Star className={cn('h-5 w-5', favOn && 'fill-[#C9A227]')} />
                    </button>
                  </div>

                  {sb && (
                    <div className="mb-6 rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] p-4 sm:p-5">
                      <p className="text-sm font-bold text-[#091835]">{sb.title}</p>
                      <p className="mt-1 text-sm text-[#2D3C57] leading-relaxed">{sb.intro}</p>
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {sb.frames.map((f, fi) => (
                          <div key={fi} className="rounded-xl bg-white border border-[#E6ECF5] p-3.5">
                            <p className="text-sm font-bold text-[#E60012] mb-2 tabular-nums">
                              Quadro {fi + 1}
                            </p>
                            <dl className="space-y-1.5 text-sm leading-relaxed">
                              <div>
                                <dt className="font-semibold text-[#091835] inline">Tela: </dt>
                                <dd className="text-[#2D3C57] inline">{f.tela}</dd>
                              </div>
                              <div>
                                <dt className="font-semibold text-[#091835] inline">Toque: </dt>
                                <dd className="text-[#1B2A4A] font-medium inline">{f.toque}</dd>
                              </div>
                              <div>
                                <dt className="font-semibold text-[#091835] inline">Resultado: </dt>
                                <dd className="text-[#2D3C57] inline">{f.resultado}</dd>
                              </div>
                            </dl>
                          </div>
                        ))}
                      </div>
                      {sb.pending && (
                        <p className="mt-3.5 flex items-start gap-2 text-sm text-[#6B5400] bg-[#FFF8E1] rounded-lg p-3 leading-relaxed">
                          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                          <span>{sb.pending}</span>
                        </p>
                      )}
                    </div>
                  )}

                  <div
                    className={cn('reader-prose', proseSizeClass[user.fontSize])}
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                </article>
              );
            })}
          </div>

          {/* Extra chapter actions */}
          <div className="mt-6 space-y-4">
            <Button
              variant="outline"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
            >
              <MoreHorizontal className="h-4 w-4" />
              {moreOpen ? 'Fechar ações' : 'Mais ações deste capítulo'}
            </Button>

            {moreOpen && (
              <div className="flex flex-wrap gap-2.5 animate-salro-enter">
                <Button variant="secondary" size="sm" onClick={onCopyLink}>
                  <Copy className="h-4 w-4" />
                  Copiar link do Manual
                </Button>
                <Button variant="secondary" size="sm" onClick={() => onNavigate('search')}>
                  <Search className="h-4 w-4" />
                  Buscar um problema
                </Button>
                <Button variant="secondary" size="sm" onClick={onOpenSupport}>
                  <HelpCircle className="h-4 w-4" />
                  Falar com o suporte
                </Button>
              </div>
            )}

            {chapter.n === 12 && (
              <div className="flex flex-wrap gap-2.5 pt-2">
                <Button variant="outline" onClick={() => onNavigate('glossary')}>
                  <BookText className="h-4 w-4" />
                  Abrir o glossário
                </Button>
                <Button variant="outline" onClick={() => onNavigate('checklists')}>
                  <CheckSquare className="h-4 w-4" />
                  Abrir os checklists
                </Button>
                <Button variant="outline" onClick={onOpenFolha}>
                  <Plane className="h-4 w-4" />
                  Ler a folha do avião
                </Button>
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-4 sm:flex-row sm:items-center">
              <Button size="lg" onClick={handlePrimaryNavigation} className="w-full sm:w-auto">
                {footerAction.primary === 'next-chapter' ? (
                  <>
                    <span>Próximo capítulo</span>
                    <ArrowRight className="h-4 w-4 text-[#C9A227]" />
                  </>
                ) : (
                  <>
                    <span>Voltar ao Início</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
              {footerAction.showPendingLink && (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handlePendingSection}
                  className="w-full sm:w-auto"
                >
                  <ArrowDown className="h-4 w-4" />
                  Ir à próxima secção por ler
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
