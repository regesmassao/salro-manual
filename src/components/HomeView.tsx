import React from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  BookText,
  Briefcase,
  Check,
  CheckSquare,
  ChevronRight,
  Cloud,
  ExternalLink,
  FileText,
  HelpCircle,
  Home as HomeIcon,
  Lock,
  MailCheck,
  MessageSquarePlus,
  PlaneLanding,
  Search,
  ShieldAlert,
  Wallet,
} from 'lucide-react';
import heroTokyo from '@/assets/images/hero_tokyo_dusk_1798305477720.jpg';
import asakusaTwilight from '@/assets/images/asakusa_skytree_twilight_1798305479171.jpg';
import { MANUAL_BUY_URL, ManualPriceSummary } from '@/components/LockedAccessDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  ETAPA1_PATHS,
  HOME_WINDOWS,
  MOMENTS,
  isChapterFree,
  urlSegura,
} from '@/data/manual';
import { cn } from '@/lib/utils';
import type {
  BookChapter,
  BookData,
  ProblemaItem,
  UserData,
  ViewName,
} from '@/types';

const WINDOW_ICONS = {
  arrived: PlaneLanding,
  job: Briefcase,
  home: HomeIcon,
  money: Wallet,
  documents: FileText,
};

interface HomeViewProps {
  book: BookData;
  problemas: ProblemaItem[];
  user: UserData;
  accountEmail: string | null;
  totalProgressPct: number;
  chapterProgress: (ch: BookChapter) => number;
  termsAcked: boolean;
  reminderActive: boolean;
  reminderMessage: string;
  onStartDiag: () => void;
  onSelectEtapaPath: (id: string) => void;
  onOpenEtapaList: () => void;
  onSetReminder: () => void;
  onSearchSubmit: (q: string) => void;
  onOpenChapter: (n: number, opts?: { secId?: string | null }) => void;
  onOpenProblema: (p: ProblemaItem) => void;
  onNavigate: (view: ViewName) => void;
  onOpenAccount: () => void;
  onOpenFeedback: () => void;
  onOpenSupport: () => void;
  onAckTerms: () => void;
  onSelectMoment: (id: string) => void;
  onFinishOnboarding: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  book,
  problemas,
  user,
  accountEmail,
  totalProgressPct,
  chapterProgress,
  termsAcked,
  reminderActive,
  reminderMessage,
  onStartDiag,
  onSelectEtapaPath,
  onOpenEtapaList,
  onSetReminder,
  onSearchSubmit,
  onOpenChapter,
  onOpenProblema,
  onNavigate,
  onOpenAccount,
  onOpenFeedback,
  onOpenSupport,
  onAckTerms,
  onSelectMoment,
  onFinishOnboarding,
}) => {
  const [searchInput, setSearchInput] = React.useState('');
  const [openWindowId, setOpenWindowId] = React.useState<string | null>(null);

  const chapterByN = (n: number) => book.chapters.find((c) => c.n === n) || null;
  const lastReadChapter = user.lastRead
    ? book.chapters.find((c) => c.id === user.lastRead?.ch) || null
    : null;

  const etapaChecklist = user.etapaPath
    ? book.checklists.find((c) => c.id === user.etapaPath) || null
    : null;
  const etapaDoneCount = etapaChecklist
    ? etapaChecklist.items.filter((it) => user.checks[it.id]?.v).length
    : 0;
  const etapaPct =
    etapaChecklist && etapaChecklist.items.length
      ? Math.round((etapaDoneCount / etapaChecklist.items.length) * 100)
      : 0;
  const etapaNextItem = etapaChecklist
    ? etapaChecklist.items.find((it) => !user.checks[it.id]?.v) || null
    : null;

  const mineProblemas = problemas.filter((p) => p.momento === user.moment);
  const featuredProblemas = (
    mineProblemas.length >= 4
      ? mineProblemas
      : problemas.filter((p) => ['cheguei', 'emprego', 'vida'].includes(p.momento))
  ).slice(0, 6);

  const activeWindow = HOME_WINDOWS.find((w) => w.id === openWindowId) || null;

  return (
    <div className="space-y-6 sm:space-y-8 animate-salro-enter">
      {/* ===== Hero Split (Desktop 12-col / Mobile stacked) ===== */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl border-2 border-[#091835] bg-[#FFFDF7] p-6 sm:p-8 lg:p-10">
          <div>
            <p className="flex items-center gap-2 text-base font-bold tracking-wide text-[#091835]">
              <span className="h-3 w-3 rounded-full bg-[#E60012]" aria-hidden="true" />
              Etapa 1 <span aria-hidden="true">·</span> Comece aqui <span aria-hidden="true">·</span> Grátis
            </p>
            <h1 className="mt-3 text-[2.625rem] sm:text-[3.25rem] lg:text-[3.75rem] font-bold tracking-tight text-[#091835] leading-[1.04] [text-wrap:balance]">
              Como faço sem errar?
            </h1>
            <p className="mt-3 text-xl sm:text-2xl font-bold text-[#091835] leading-snug">
              Comece pela Etapa 1: quais documentos eu junto primeiro?
            </p>
            <p className="mt-3 max-w-xl text-lg text-[#2D3C57] leading-relaxed">
              16 perguntas curtas, uma por tela. No fim: seu caminho provável, onde pode travar e o próximo passo — sem custo e sem promessa de visto.
            </p>

            <div className="mt-6">
              <Button size="lg" onClick={onStartDiag} className="w-full sm:w-auto min-h-[60px] px-7 text-lg font-bold bg-[#091835] hover:bg-[#16305f] text-white">
                <span>Descubra seu caminho</span>
                <ArrowRight className="h-4 w-4 text-[#C9A227]" />
              </Button>
              <p className="mt-2.5 text-sm text-[#2D3C57]">
                Experiência real de quase 5 anos no Japão <span aria-hidden="true">·</span> Sem cadastro para começar
              </p>
            </div>
          </div>

          <div className="mt-7 border-t border-[#E6ECF5] pt-5">
            <p className="text-sm font-semibold text-[#2D3C57] mb-3">
              Já sabe o seu caso? Toque direto:
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="group" aria-label="Etapa 1: documentos pelo seu caso">
              {ETAPA1_PATHS.map((p) => {
                const selected = user.etapaPath === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectEtapaPath(p.id)}
                    aria-pressed={selected}
                    className={cn(
                      'group relative flex min-h-[80px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]',
                      selected
                        ? 'border-[#091835] bg-[#091835] text-white'
                        : 'border-[#D9E2F0] bg-[#F7F9FC] text-[#091835] hover:border-[#091835]/40 hover:bg-white'
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="text-base font-bold leading-tight">{p.name}</span>
                      {selected && <Check className="h-4 w-4 text-[#C9A227] shrink-0" />}
                    </div>
                    <span
                      className={cn(
                        'mt-1 text-sm leading-snug',
                        selected ? 'text-[#E2E8F5]' : 'text-[#2D3C57]'
                      )}
                    >
                      {p.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right visual anchor card */}
        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full overflow-hidden rounded-2xl bg-[#091835] border border-[#091835]">
          <img
            src={heroTokyo}
            alt="Rua tranquila em Tóquio ao entardecer com lanternas acesas"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#091835]/92 via-[#091835]/38 to-[#091835]/15"
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium tracking-wide text-[#E5ECF7]">
                Manual do Brasileiro no Japão
              </span>
              <span className="text-sm font-semibold tabular-nums text-[#FCD34D]">
                {book.chapters.length} capítulos
              </span>
            </div>

            <div className="mt-auto space-y-4">
              {lastReadChapter ? (
                <div>
                  <p className="text-sm font-medium text-[#E2E8F5]">Continue de onde parou</p>
                  <p className="mt-1 text-lg font-bold leading-snug text-white">
                    Capítulo {lastReadChapter.n} — {lastReadChapter.title}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenChapter(lastReadChapter.n, { secId: user.lastRead?.sec })
                    }
                    className="mt-3 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#091835] hover:bg-[#EEF3FA] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
                  >
                    Continuar lendo
                    <ArrowRight className="h-4 w-4 text-[#E60012]" />
                  </button>
                </div>
              ) : (
                <div>
                  <p className="font-serif text-[1.375rem] sm:text-[1.5rem] leading-snug text-white">
                    O caminho de quem já viveu a mudança, organizado para consultar na hora.
                  </p>
                  <p className="mt-2 text-sm text-[#D6DFEF]">
                    Checklists marcáveis, glossário japonês-português e busca pelo problema que funciona até offline.
                  </p>
                </div>
              )}

              <div className="border-t border-white/20 pt-3.5">
                <div className="flex items-center justify-between text-sm text-[#DCE6F5] mb-2">
                  <span>Progresso no livro</span>
                  <span className="text-2xl font-bold tabular-nums text-white">{totalProgressPct}% lido</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full w-full origin-left rounded-full bg-[#E60012] transition-transform duration-300 ease-out"
                    style={{ transform: `scaleX(${totalProgressPct / 100})` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Atalhos grandes (OJO): Início curto, um toque por caminho ===== */}
      <nav aria-label="Atalhos do Manual" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'Etapa 1 — documentos', sub: 'Sua lista primeiro', icon: FileText, action: onOpenEtapaList },
          { label: 'Diagnóstico', sub: '16 perguntas grátis', icon: Search, action: onStartDiag },
          { label: 'Capítulos', sub: '12 capítulos · cap. 1 grátis', icon: BookOpen, action: () => onNavigate('chapters') },
          { label: 'Busca pelo problema', sub: 'Com suas palavras', icon: HelpCircle, action: () => onNavigate('search') },
          { label: 'Glossário', sub: 'Japonês → português', icon: BookText, action: () => onNavigate('glossary') },
        ].map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={a.action}
            className="flex min-h-[92px] flex-col items-start justify-between rounded-2xl border-2 border-[#D9E2F0] bg-[#FFFDF7] p-4 text-left transition-colors hover:border-[#091835] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
          >
            <a.icon className="h-7 w-7 text-[#091835]" aria-hidden="true" />
            <span>
              <span className="block text-base font-bold leading-snug text-[#091835]">{a.label}</span>
              <span className="mt-0.5 block text-sm text-[#2D3C57]">{a.sub}</span>
            </span>
          </button>
        ))}
      </nav>

      {/* ===== Inline First-Steps Card (never blocks header or bottom menu) ===== */}
      {!user.onboarded && (
        <section
          aria-label="Primeiros passos no Salro Manual"
          className="rounded-2xl border border-[#D9E2F0] bg-white p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#E60012]">Primeira vez aqui? Sem pressa</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[#091835]">
                Seu perfil e como usar o Manual
              </h2>
              <p className="mt-1 text-[0.9375rem] text-[#2D3C57] leading-relaxed">
                Tudo fica visível aqui sem cobrir o menu. Escolha seu momento quando quiser:
              </p>
            </div>
            <Button
              variant="outline"
              size="lg"
              className="min-h-[48px] shrink-0 text-[0.9375rem]"
              onClick={onFinishOnboarding}
            >
              Entendi, esconder este guia
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {MOMENTS.map((m) => {
              const sel = user.moment === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMoment(m.id)}
                  aria-pressed={sel}
                  className={cn(
                    'flex min-h-[50px] items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[0.9063rem] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]',
                    sel
                      ? 'border-[#091835] bg-[#091835] text-white'
                      : 'border-[#D9E2F0] bg-[#F7F9FC] text-[#091835] hover:bg-white'
                  )}
                >
                  <span
                    className={cn(
                      'h-3 w-3 rounded-full border-2 shrink-0',
                      sel ? 'border-[#C9A227] bg-[#C9A227]' : 'border-[#4A5A78]'
                    )}
                    aria-hidden="true"
                  />
                  <span>{m.name}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 border-t border-[#E6ECF5] pt-4">
            <div className="flex items-start gap-3">
              <BookOpen className="h-5 w-5 text-[#091835] shrink-0 mt-0.5" />
              <p className="text-sm text-[#2D3C57] leading-relaxed">
                <strong className="text-[#091835]">Leia por momentos:</strong> cada fase mostra os capítulos certos.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <CheckSquare className="h-5 w-5 text-[#E60012] shrink-0 mt-0.5" />
              <p className="text-sm text-[#2D3C57] leading-relaxed">
                <strong className="text-[#091835]">Marque checklists:</strong> toque para marcar — fica salvo sozinho.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Search className="h-5 w-5 text-[#091835] shrink-0 mt-0.5" />
              <p className="text-sm text-[#2D3C57] leading-relaxed">
                <strong className="text-[#091835]">Busque pelo problema:</strong> escreva com suas palavras logo abaixo.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ===== Search Strip ===== */}
      <section aria-label="Busca por problema">
        <Card className="p-5 sm:p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit(searchInput);
            }}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 min-w-0">
              <label htmlFor="home-problem-input" className="block text-base font-bold text-[#091835]">
                Qual é o problema?
              </label>
              <p className="mt-0.5 mb-2.5 text-sm text-[#2D3C57]">
                Escreva com as suas palavras ou um termo em japonês. O Manual leva direto à parte que resolve.
              </p>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#2D3C57]"
                  aria-hidden="true"
                />
                <Input
                  id="home-problem-input"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Ex.: chegou uma carta da prefeitura"
                  className="pl-11 h-[52px]"
                  autoComplete="off"
                />
              </div>
            </div>
            <Button type="submit" size="lg" className="h-[52px] sm:px-7">
              <Search className="h-4 w-4" />
              Buscar
            </Button>
          </form>
        </Card>
      </section>

      {/* ===== Moment Windows (dobra) ===== */}
      <details className="rounded-3xl border border-[#D9E2F0] bg-[#FFFDF7] p-5 sm:p-6">
        <summary className="flex min-h-[56px] cursor-pointer items-center text-xl font-bold text-[#091835]">Momentos da jornada — toque para abrir</summary>
      <section className="mt-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between mb-4">
          <div>
            <h2 className="text-[1.375rem] font-bold tracking-tight text-[#091835]">
              Por onde você quer começar?
            </h2>
            <p className="mt-1 text-sm text-[#2D3C57]">
              Toque em um momento para abrir os capítulos correspondentes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('chapters')}
            className="text-sm font-semibold text-[#091835] hover:text-[#E60012] transition-colors inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            Ver sumário completo
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {HOME_WINDOWS.map((w, idx) => {
            const Icon = WINDOW_ICONS[w.icon];
            const isOpen = openWindowId === w.id;
            return (
              <button
                key={w.id}
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenWindowId(isOpen ? null : w.id)}
                className={cn(
                  'group flex min-h-[118px] flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]',
                  idx === HOME_WINDOWS.length - 1 ? 'col-span-2 sm:col-span-1' : '',
                  isOpen
                    ? 'border-[#E60012] bg-white ring-1 ring-[#E60012]'
                    : 'border-[#D9E2F0] bg-white hover:border-[#091835]/35 hover:bg-[#FCFDFE]'
                )}
              >
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
                    isOpen ? 'bg-[#E60012] text-white' : 'bg-[#EEF3FA] text-[#091835] group-hover:bg-[#091835] group-hover:text-white'
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-3">
                  <span className="block text-[0.9375rem] font-bold text-[#091835] leading-snug">
                    {w.name}
                  </span>
                  <span className="mt-0.5 block text-sm text-[#2D3C57] tabular-nums">
                    Cap. {w.chapters.join(' · ')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {activeWindow && (
          <div className="mt-4 rounded-2xl border border-[#D9E2F0] bg-white p-5 sm:p-6 animate-salro-enter">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-bold text-[#091835]">
                {activeWindow.name} <span className="font-normal text-[#2D3C57]">— {activeWindow.subtitle}</span>
              </h3>
              <button
                type="button"
                onClick={() => setOpenWindowId(null)}
                className="text-sm font-semibold text-[#2D3C57] hover:text-[#091835] cursor-pointer whitespace-nowrap px-2 py-1"
              >
                Fechar
              </button>
            </div>
            <div className="divide-y divide-[#EEF2F7]">
              {activeWindow.chapters.map((n) => {
                const ch = chapterByN(n);
                if (!ch) return null;
                const free = isChapterFree(ch, user.unlocked);
                const pct = chapterProgress(ch);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onOpenChapter(ch.n)}
                    className="flex min-h-[58px] w-full items-center gap-3.5 py-3 text-left transition-colors hover:bg-[#F7F9FC] -mx-2 px-2 rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E60012] text-sm font-bold text-white tabular-nums">
                      {ch.n}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[0.9375rem] font-semibold text-[#091835] truncate">
                        {ch.title}
                      </span>
                      <span className="block text-sm text-[#2D3C57] tabular-nums">
                        {!free
                          ? 'Manual completo — toque para ver como abrir'
                          : pct > 0
                            ? `${pct}% lido`
                            : 'Não iniciado'}
                      </span>
                    </div>
                    {!free ? (
                      <Lock className="h-4 w-4 text-[#2D3C57] shrink-0" />
                    ) : pct === 100 ? (
                      <Check className="h-4 w-4 text-[#137333] shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-[#4A5A78] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      </details>

      {/* ===== Common Problems (dobra) ===== */}
      <details className="rounded-3xl border border-[#D9E2F0] bg-[#FFFDF7] p-5 sm:p-6">
        <summary className="flex min-h-[56px] cursor-pointer items-center text-xl font-bold text-[#091835]">Problemas comuns — toque para abrir</summary>
      <section className="mt-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between mb-4">
          <h2 className="text-[1.375rem] font-bold tracking-tight text-[#091835]">
            Problemas comuns
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="text-sm font-semibold text-[#091835] hover:text-[#E60012] transition-colors inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            Ver todos os problemas
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProblemas.map((p) => {
            const ch = chapterByN(p.destino.capitulo);
            const locked = ch && !isChapterFree(ch, user.unlocked) && !p.destino.view;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onOpenProblema(p)}
                className="group flex min-h-[88px] flex-col items-start justify-between rounded-2xl border border-[#D9E2F0] bg-white p-4 text-left transition-all duration-150 hover:border-[#091835]/35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
              >
                <span className="text-[0.9375rem] font-semibold text-[#091835] leading-snug">
                  {p.problema}
                </span>
                <div className="mt-2.5 flex w-full items-center justify-between text-sm text-[#2D3C57]">
                  <span className="tabular-nums inline-flex items-center gap-1.5">
                    Capítulo {p.destino.capitulo}
                    {locked && <Lock className="h-3.5 w-3.5" />}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#4A5A78] transition-transform group-hover:translate-x-0.5 group-hover:text-[#E60012]" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      </details>

      {/* ===== Progress & Account Companion Grid ===== */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        {/* Etapa 1 Progress + Support Links */}
        <Card className="lg:col-span-6 flex flex-col justify-between p-6">
          <div>
            <p className="text-sm font-semibold text-[#2D3C57]">Seu progresso na Etapa 1</p>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <p className="text-2xl font-bold tracking-tight text-[#091835] tabular-nums">
                {etapaChecklist ? `${etapaPct}%` : '—'}
              </p>
              <span className="text-sm text-[#2D3C57] tabular-nums">
                {etapaChecklist
                  ? `${etapaDoneCount} de ${etapaChecklist.items.length} documentos`
                  : 'Escolha seu caminho acima'}
              </span>
            </div>
            <Progress value={etapaPct} label="Progresso da Etapa 1" className="mt-3" />
            <p className="mt-3 text-sm text-[#2D3C57] leading-relaxed">
              {etapaChecklist
                ? etapaNextItem
                  ? `Próximo documento: ${etapaNextItem.text}`
                  : 'Etapa 1 completa. Parabéns!'
                : 'Toque em Nisei, Sansei, Yonsei ou Working Holiday no topo para acompanhar seus documentos.'}
            </p>
            {reminderMessage && (
              <p className="mt-2 text-sm font-medium text-[#137333] inline-flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5" />
                {reminderMessage}
              </p>
            )}
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border-2 border-[#B42318]/35 bg-[#FEF2F2] p-3.5 text-sm text-[#7A271A] leading-relaxed">
              <ShieldAlert className="h-5 w-5 shrink-0 text-[#B42318] mt-0.5" />
              <p>
                <strong className="font-bold text-[#7A271A]">Aviso antifraude:</strong> nunca mande foto do My Number, passaporte ou identidade para desconhecidos. A Salro nunca pede seus documentos.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button size="lg" className="min-h-[50px]" onClick={onOpenEtapaList}>Abrir minha lista</Button>
              <Button variant="outline" size="lg" className="min-h-[50px]" onClick={onSetReminder}>
                <Bell className="h-4 w-4" />
                {reminderActive ? 'Lembrete marcado' : 'Lembrar amanhã'}
              </Button>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-2 border-t border-[#E6ECF5] pt-5 sm:grid-cols-2">
            <button
              type="button"
              onClick={onOpenFeedback}
              className="flex min-h-[48px] items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#091835] hover:bg-[#F1F5FB] transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="h-4 w-4 text-[#E60012] shrink-0" />
              <span>O que faltou no Manual?</span>
            </button>
            <button
              type="button"
              onClick={onOpenSupport}
              className="flex min-h-[48px] items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#091835] hover:bg-[#F1F5FB] transition-colors cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-[#091835] shrink-0" />
              <span>Falar com o suporte</span>
            </button>
          </div>
        </Card>

        {/* Account Card with Asakusa Twilight photo */}
        <Card className="lg:col-span-6 overflow-hidden flex flex-col">
          <div className="relative h-44 sm:h-48 w-full bg-[#091835]">
            <img
              src={asakusaTwilight}
              alt="Templo Senso-ji em Asakusa, Tóquio, ao entardecer com a Tokyo Skytree ao fundo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#091835]/85 via-[#091835]/20 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-sm font-medium text-[#DCE6F5]">Asakusa, Tóquio</p>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight">Sua conta Salro</h2>
            </div>
          </div>
          <CardContent className="flex flex-1 flex-col justify-between p-6 space-y-4">
            <div className="space-y-4">
              <p className="text-[0.9375rem] text-[#2D3C57] leading-relaxed">
                {accountEmail
                  ? `Você está na conta ${accountEmail}. ${user.unlocked ? 'Manual completo liberado pela sua compra.' : 'Seu progresso é guardado automaticamente.'}`
                  : 'Sem conta, o Manual funciona normal neste celular. Com acesso simples (sem senha), um toque abre e seu progresso fica guardado.'}
              </p>

              <Button
                size="lg"
                className="w-full min-h-[54px] text-[1rem] font-bold bg-[#091835] hover:bg-[#16305f] text-white"
                onClick={onOpenAccount}
              >
                {accountEmail ? <Cloud className="h-5 w-5 text-[#C9A227]" /> : <MailCheck className="h-5 w-5 text-[#C9A227]" />}
                {accountEmail ? 'Gerenciar minha conta' : 'Já comprei — entrar sem senha'}
              </Button>

              {!user.unlocked && (
                <div className="space-y-3 border-t border-[#D9E2F0] pt-4">
                  <ManualPriceSummary compact />
                  <a
                    href={urlSegura(MANUAL_BUY_URL)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#091835] bg-white px-5 py-2.5 text-[0.9688rem] font-bold text-[#091835] hover:bg-[#EEF3FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
                  >
                    <span>Quero comprar o Manual completo</span>
                    <ExternalLink className="h-4 w-4 shrink-0" />
                  </a>
                </div>
              )}
            </div>
            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="text-sm font-semibold text-[#2D3C57] hover:text-[#091835] underline underline-offset-4 cursor-pointer"
              >
                Termos · Privacidade
              </button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* ===== Terms Notice ===== */}
      {!termsAcked && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#D9E2F0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#1B2A4A] leading-relaxed">
            Bem-vindo ao Salro Manual. Ao usar o app, você concorda com os{' '}
            <strong className="font-semibold text-[#091835]">Termos de Uso</strong>.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={() => onNavigate('terms')}>
              Ler os Termos
            </Button>
            <Button size="sm" onClick={onAckTerms}>
              Entendi
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
