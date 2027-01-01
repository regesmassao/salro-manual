import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ExternalLink,
  FileText,
  Home,
  Info,
  MailCheck,
  Plane,
  Search,
  Settings,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { MANUAL_BUY_URL, ManualPriceSummary } from '@/components/LockedAccessDialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  ABOUT_PARAGRAPHS,
  MOMENTS,
  TERMS_SECTIONS,
  footerText,
  urlSegura,
} from '@/data/manual';
import { cn } from '@/lib/utils';
import type { BookData, BridgeConn, FontSize, UserData, ViewName } from '@/types';

export const FavoritesView: React.FC<{
  book: BookData;
  user: UserData;
  onOpenSection: (chN: number, secId: string) => void;
  onOpenTerm: (name: string) => void;
}> = ({ book, user, onOpenSection, onOpenTerm }) => {
  const ids = Object.keys(user.favs).filter((id) => user.favs[id]?.on);

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-salro-enter">
      <div>
        <h1 className="text-[1.625rem] sm:text-[1.875rem] font-bold tracking-tight text-[#091835]">
          Favoritos
        </h1>
        <p className="mt-1.5 text-[0.9375rem] text-[#2D3C57] leading-relaxed">
          As partes do livro e os termos que você marcou com estrela — seus atalhos pessoais.
        </p>
      </div>

      {ids.length === 0 ? (
        <Card className="p-8 text-center">
          <Star className="mx-auto h-8 w-8 text-[#C9A227] mb-3" />
          <p className="text-[0.9375rem] text-[#2D3C57] leading-relaxed">
            Você ainda não marcou favoritos. Ao ler um capítulo ou consultar o glossário, toque na estrela para guardar aqui.
          </p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {ids.map((id) => {
            if (id.startsWith('sec:')) {
              const secId = id.slice(4);
              const ch = book.chapters.find((c) => c.sections.some((s) => s.id === secId));
              if (!ch) return null;
              const sec = ch.sections.find((s) => s.id === secId);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onOpenSection(ch.n, secId)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#D9E2F0] bg-white p-4 text-left hover:border-[#091835]/35 transition-colors cursor-pointer"
                >
                  <div>
                    <span className="text-sm font-semibold text-[#2D3C57]">
                      Capítulo {ch.n} — {ch.title}
                    </span>
                    <span className="mt-0.5 block text-[0.9375rem] font-semibold text-[#091835]">
                      {sec?.heading || 'Abertura do capítulo'}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#4A5A78] shrink-0" />
                </button>
              );
            }
            if (id.startsWith('term:')) {
              const name = id.slice(5);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onOpenTerm(name)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#D9E2F0] bg-white p-4 text-left hover:border-[#091835]/35 transition-colors cursor-pointer"
                >
                  <div>
                    <span className="text-sm font-semibold text-[#2D3C57]">Glossário</span>
                    <span className="mt-0.5 block text-[0.9375rem] font-semibold text-[#091835]">
                      {name}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#4A5A78] shrink-0" />
                </button>
              );
            }
            return null;
          })}
        </div>
      )}
    </div>
  );
};

export const FolhaView: React.FC<{
  book: BookData;
  onBack: () => void;
}> = ({ book, onBack }) => (
  <div className="mx-auto max-w-2xl space-y-6 animate-salro-enter">
    <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 text-[#2D3C57]">
      <ArrowLeft className="h-4 w-4" />
      Voltar
    </Button>
    <Card className="p-8 sm:p-12 text-center bg-white border-[#D9E2F0]">
      <div className="flex justify-center mb-6">
        <BrandMark tone="navy" size="md" />
      </div>
      <p className="font-serif italic text-lg text-[#2D3C57] leading-relaxed mb-8">
        {book.folha.intro}
      </p>
      <div className="space-y-4 font-serif text-xl sm:text-2xl text-[#091835] leading-relaxed">
        {book.folha.lines.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </Card>
  </div>
);

export const AboutView: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div className="mx-auto max-w-3xl space-y-5 animate-salro-enter">
    <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 text-[#2D3C57]">
      <ArrowLeft className="h-4 w-4" />
      Voltar
    </Button>
    <h1 className="text-[1.625rem] sm:text-[1.875rem] font-bold tracking-tight text-[#091835]">
      Quem fez este manual
    </h1>
    <Card className="p-6 sm:p-8 space-y-4 font-serif text-[1.0625rem] leading-relaxed text-[#1B2A4A]">
      {ABOUT_PARAGRAPHS.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </Card>
  </div>
);

export const TermsView: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div className="mx-auto max-w-3xl space-y-5 animate-salro-enter">
    <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 text-[#2D3C57]">
      <ArrowLeft className="h-4 w-4" />
      Voltar
    </Button>
    <h1 className="text-[1.625rem] sm:text-[1.875rem] font-bold tracking-tight text-[#091835]">
      Termos de uso
    </h1>
    <Card className="p-6 sm:p-8 space-y-5 text-[0.9688rem] leading-relaxed text-[#1B2A4A]">
      {TERMS_SECTIONS.map((s, i) => (
        <div key={i}>
          {s.heading && (
            <h2 className="text-base font-bold text-[#091835] mb-1.5">{s.heading}</h2>
          )}
          <p>{s.body}</p>
        </div>
      ))}
    </Card>
  </div>
);

export const SettingsView: React.FC<{
  book: BookData;
  user: UserData;
  conn: BridgeConn;
  syncStatusMsg: string;
  onBack: () => void;
  onSetMoment: (id: string) => void;
  onSetFontSize: (size: FontSize) => void;
  onSaveConn: (conn: BridgeConn) => void;
  onPushConn: () => void;
  onPullConn: () => void;
  onNavigate: (view: ViewName) => void;
  onOpenAccount: () => void;
}> = ({
  book,
  user,
  syncStatusMsg,
  onBack,
  onSetMoment,
  onSetFontSize,
  onNavigate,
  onOpenAccount,
}) => {
  const [unlockHint, setUnlockHint] = React.useState('');

  return (
    <div className="mx-auto max-w-3xl space-y-5 animate-salro-enter">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 text-[#2D3C57]">
        <ArrowLeft className="h-4 w-4" />
        Voltar
      </Button>
      <h1 className="text-[1.625rem] sm:text-[1.875rem] font-bold tracking-tight text-[#091835]">
        Ajustes
      </h1>

      <Card className="p-6">
        <h2 className="text-sm font-bold text-[#091835] mb-3">Seu momento na jornada</h2>
        <div className="space-y-2">
          {MOMENTS.map((m) => {
            const sel = user.moment === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSetMoment(m.id)}
                className={cn(
                  'flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer',
                  sel
                    ? 'border-[#091835] bg-[#091835] text-white'
                    : 'border-[#D9E2F0] bg-[#F7F9FC] text-[#1B2A4A] hover:bg-white'
                )}
              >
                <span
                  className={cn(
                    'h-3.5 w-3.5 rounded-full border-2 shrink-0',
                    sel ? 'border-[#C9A227] bg-[#C9A227]' : 'border-[#4A5A78]'
                  )}
                  aria-hidden="true"
                />
                <span>{m.name}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="text-base font-bold text-[#091835]">Tamanho da letra</h2>
        <div
          className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#EEF3FA] p-1"
          role="group"
          aria-label="Escolha o tamanho da letra"
        >
          {(
            [
              { id: 'small', label: 'Pequena' },
              { id: 'normal', label: 'Normal' },
              { id: 'large', label: 'Grande' },
            ] as const
          ).map((opt) => {
            const active = user.fontSize === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSetFontSize(opt.id)}
                className={cn(
                  'min-h-[48px] rounded-lg text-sm font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]',
                  active
                    ? 'bg-[#091835] text-white shadow-sm'
                    : 'text-[#2D3C57] hover:text-[#091835] hover:bg-white/60'
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <div className="rounded-xl border border-[#D9E2F0] bg-[#F7F9FC] p-4">
          <p className="text-sm font-semibold text-[#2D3C57] mb-1.5">
            Exemplo de como fica a leitura:
          </p>
          <p
            className={cn(
              'reader-prose',
              user.fontSize === 'small'
                ? 'reader-prose-small'
                : user.fontSize === 'large'
                  ? 'reader-prose-large'
                  : ''
            )}
          >
            O caminho de quem já viveu a mudança, escrito em português simples para você ler com calma.
          </p>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="text-base font-bold text-[#091835]">Conteúdo completo</h2>
        {user.unlocked ? (
          <p className="text-[0.9375rem] font-semibold text-[#137333]">
            Conteúdo completo liberado neste aparelho. Boa leitura!
          </p>
        ) : (
          <>
            <p className="text-[0.9375rem] text-[#2D3C57] leading-relaxed">
              Você está vendo a amostra grátis: diagnóstico “Descubra seu caminho”, Etapa 1 de documentos, Capítulo 1, checklist “Antes de embarcar” e parte do glossário.
            </p>
            <div className="space-y-4 pt-1">
              <Button
                size="lg"
                className="w-full min-h-[54px] text-[1rem] font-bold bg-[#091835] hover:bg-[#16305f] text-white sm:w-auto"
                onClick={onOpenAccount}
              >
                <MailCheck className="h-5 w-5 text-[#C9A227]" />
                <span>Já comprei — entrar sem senha</span>
              </Button>
              <ManualPriceSummary compact />
              <a
                href={urlSegura(MANUAL_BUY_URL)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#091835] bg-white px-5 py-2.5 text-[0.9688rem] font-bold text-[#091835] hover:bg-[#EEF3FA] transition-colors sm:w-auto sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
              >
                <span>Comprar o Manual completo</span>
                <ExternalLink className="h-4 w-4 shrink-0" />
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  setUnlockHint(
                    'Acesso simples: digite o e-mail da compra em “Entrar sem senha”. Você recebe um link e um toque abre o Manual completo — sem código e sem senha. Se aparecer “Entrar com Google”, é opção extra: use o mesmo e-mail da compra, senão o acesso pago não abre.'
                  )
                }
                className="text-sm font-semibold text-[#091835] underline underline-offset-4 hover:text-[#E60012] cursor-pointer"
              >
                Como funciona o acesso simples?
              </button>
            </div>
            {unlockHint && (
              <p className="rounded-xl bg-[#F4F7FB] border border-[#D9E2F0] p-3.5 text-sm text-[#1B2A4A] leading-relaxed">
                {unlockHint}
              </p>
            )}
          </>
        )}
      </Card>

      <Card className="p-6 space-y-3.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#091835]" />
          <h2 className="text-base font-bold text-[#091835]">Guardar seu progresso</h2>
        </div>
        <p className="text-[0.9375rem] text-[#2D3C57] leading-relaxed">
          Sem conta, tudo fica salvo só neste celular. Quando você entra com seu e-mail, suas leituras, checklists e favoritos ficam guardados para voltar se você trocar de celular. Se entrar com senha, ela nasce mascarada (bolinhas), com botão Mostrar/Ocultar ao lado do campo — toque só para conferir. Depois de entrar uma vez neste aparelho, o login fica memorizado: abrir pelo ícone não pede senha de novo, até você tocar em sair na sua conta. A senha nunca fica guardada no app. Na tela da conta, o caminho principal é o link no e-mail da compra; se o botão “Entrar com Google” aparecer, ele é só uma opção extra — use o mesmo e-mail da compra, porque com um e-mail diferente o acesso pago não abre. No Início, a pergunta grande “Como faço sem errar?” abre pela Etapa 1 (documentos primeiro) e os atalhos grandes levam em um toque ao diagnóstico, capítulos, busca pelo problema e glossário; momentos e problemas comuns ficam em dobras — toque no título para abrir. No rodapé, o símbolo da árvore assina sozinho, com a frase “Valorizando cada momento.” — é a marca oficial, a mesma do ícone do app. Precisou de ajuda? Toque em “Falar com o suporte” no rodapé: abre a mesma janela de suporte do app, sem sair da tela. Se o app travar, aparece uma tela simples para abrir de novo; quando o monitoramento de erros estiver ligado, só o erro técnico e a versão são enviados para corrigirmos a falha, sem nome, e-mail, senha, progresso ou valores. Quando sair uma versão nova do Manual, um aviso aparece no topo da tela: atualizar é grátis, seus dados continuam salvos neste aparelho e você decide — toque em “Atualizar agora” ou em “Agora não” (o aviso volta só depois de 3 dias, e nada muda se esperar).
        </p>
        <div className="pt-1">
          <Button variant="outline" size="lg" className="min-h-[48px]" onClick={onOpenAccount}>
            Entrar sem senha ou ver minha conta
          </Button>
        </div>
        {syncStatusMsg && (
          <p className="text-sm font-medium text-[#2D3C57]">{syncStatusMsg}</p>
        )}
      </Card>

      <Card className="p-6 space-y-2.5">
        <h2 className="text-sm font-bold text-[#091835] mb-2">Sobre</h2>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" onClick={() => onNavigate('about')}>
            Quem fez este manual
          </Button>
          <Button variant="outline" onClick={() => onNavigate('terms')}>
            Termos de uso
          </Button>
        </div>
        <p className="pt-2 text-sm text-[#2D3C57] tabular-nums">{footerText(book)}</p>
      </Card>
    </div>
  );
};

export const MoreView: React.FC<{
  onNavigate: (view: ViewName) => void;
  onOpenFolha: () => void;
}> = ({ onNavigate, onOpenFolha }) => {
  const items: { label: string; sub: string; icon: React.ComponentType<{ className?: string }>; action: () => void }[] = [
    { label: 'Buscar no livro', sub: 'Problemas, capítulos e termos', icon: Search, action: () => onNavigate('search') },
    { label: 'Favoritos', sub: 'Partes e termos salvos', icon: Star, action: () => onNavigate('favorites') },
    { label: 'A folha do avião', sub: 'Última página do livro', icon: Plane, action: onOpenFolha },
    { label: 'Quem fez este manual', sub: 'Experiência real no Japão', icon: Info, action: () => onNavigate('about') },
    { label: 'Termos de uso', sub: 'Acesso, reembolso e privacidade', icon: FileText, action: () => onNavigate('terms') },
    { label: 'Ajustes', sub: 'Momento, tamanho da letra e conta', icon: Settings, action: () => onNavigate('settings') },
    { label: 'Capítulos', sub: 'Sumário completo do livro', icon: BookOpen, action: () => onNavigate('chapters') },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-5 animate-salro-enter">
      <h1 className="text-[1.625rem] font-bold tracking-tight text-[#091835]">Mais</h1>
      <div className="divide-y divide-[#E6ECF5] rounded-2xl border border-[#D9E2F0] bg-white overflow-hidden">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <button
              key={it.label}
              type="button"
              onClick={it.action}
              className="flex min-h-[68px] w-full items-center gap-3.5 px-5 py-3.5 text-left hover:bg-[#F7F9FC] transition-colors cursor-pointer"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FA] text-[#091835]">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[1rem] font-semibold text-[#091835]">{it.label}</span>
                <span className="block text-sm text-[#2D3C57]">{it.sub}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-[#4A5A78] shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const NotFoundView: React.FC<{
  onGoHome: () => void;
  onOpenChapters: () => void;
}> = ({ onGoHome, onOpenChapters }) => (
  <div className="mx-auto max-w-xl py-8 sm:py-12 animate-salro-enter">
    <Card className="p-7 sm:p-10 text-center space-y-5 border-[#D9E2F0]">
      <div className="flex justify-center">
        <BrandMark tone="navy" size="md" />
      </div>
      <div>
        <p className="text-4xl sm:text-5xl font-bold tracking-tight text-[#E60012] tabular-nums">
          404
        </p>
        <h1 className="mt-2 text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#091835]">
          Página não encontrada
        </h1>
        <p className="mt-3 text-[1rem] text-[#2D3C57] leading-relaxed">
          O endereço que você tentou abrir não existe ou foi mudado. Nada se perdeu: seus dados e leituras continuam salvos neste aparelho.
        </p>
      </div>
      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
        <Button
          size="lg"
          className="min-h-[54px] px-7 text-[1rem] font-bold bg-[#091835] hover:bg-[#16305f] text-white"
          onClick={onGoHome}
        >
          <Home className="h-5 w-5 text-[#C9A227]" />
          Voltar para o início
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="min-h-[54px] px-6 text-[1rem] font-semibold"
          onClick={onOpenChapters}
        >
          <BookOpen className="h-5 w-5" />
          Ver capítulos
        </Button>
      </div>
    </Card>
  </div>
);
