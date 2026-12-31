import React from 'react';
import { BookOpen, CheckSquare, Cloud, Home, Search, User, BookText, Menu } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { cn } from '@/lib/utils';
import type { ViewName } from '@/types';

interface AppChromeProps {
  currentView: ViewName;
  onNavigate: (view: ViewName) => void;
  onOpenAccount: () => void;
  accountEmail: string | null;
  syncLabel: string;
  syncTone: 'off' | 'busy' | 'warn' | 'ok';
}

const DESKTOP_NAV: { id: ViewName; label: string }[] = [
  { id: 'home', label: 'Início' },
  { id: 'chapters', label: 'Capítulos' },
  { id: 'checklists', label: 'Checklists' },
  { id: 'glossary', label: 'Glossário' },
  { id: 'search', label: 'Buscar' },
];

const MOBILE_TABS: { id: ViewName; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'chapters', label: 'Capítulos', icon: BookOpen },
  { id: 'checklists', label: 'Checklists', icon: CheckSquare },
  { id: 'glossary', label: 'Glossário', icon: BookText },
  { id: 'more', label: 'Mais', icon: Menu },
];

function isNavActive(tabId: ViewName, currentView: ViewName): boolean {
  if (tabId === currentView) return true;
  if (tabId === 'home' && currentView === 'diagnostico') return true;
  if (tabId === 'chapters' && currentView === 'reader') return true;
  if (tabId === 'checklists' && currentView === 'checklist') return true;
  if (
    tabId === 'more' &&
    ['search', 'favorites', 'folha', 'about', 'terms', 'settings'].includes(currentView)
  ) {
    return true;
  }
  return false;
}

export const AppHeader: React.FC<AppChromeProps> = ({
  currentView,
  onNavigate,
  onOpenAccount,
  accountEmail,
  syncLabel,
  syncTone,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#091835] text-white border-b-[3px] border-[#C9A227] pt-safe">
      <div className="mx-auto flex h-[56px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 md:h-[64px] md:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012] rounded-lg py-1"
          aria-label="Ir para o início — Salro Manual"
        >
          <BrandMark tone="light" size="xs" />
          <span className="text-[17px] font-bold tracking-tight text-white">Salro Manual</span>
        </button>

        {/* Zone 2: Desktop single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navegação principal">
          {DESKTOP_NAV.map((item) => {
            const active = isNavActive(item.id, currentView);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={cn(
                  'relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012] rounded',
                  active ? 'text-white font-semibold' : 'text-[#E2E8F5] hover:text-white'
                )}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-[2px] h-[2px] rounded-full bg-[#E60012]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (Account / Cloud status) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('search')}
            aria-label="Buscar no livro"
            className="flex md:hidden h-11 w-11 items-center justify-center rounded-lg text-[#E2E8F5] hover:bg-white/10 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
          >
            <Search className="h-[19px] w-[19px]" />
          </button>
          <button
            type="button"
            onClick={onOpenAccount}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-white/10 px-3.5 py-1.5 text-[13.5px] font-semibold text-white hover:bg-white/18 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
            title={syncLabel}
          >
            {accountEmail ? (
              <User className="h-4 w-4 text-[#C9A227]" />
            ) : (
              <Cloud
                className={cn(
                  'h-4 w-4',
                  syncTone === 'ok'
                    ? 'text-[#4ADE80]'
                    : syncTone === 'warn'
                      ? 'text-[#FCD34D]'
                      : 'text-[#E2E8F5]'
                )}
              />
            )}
            <span className="hidden sm:inline">{accountEmail ? 'Minha conta' : 'Entrar'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export const BottomNav: React.FC<{
  currentView: ViewName;
  onNavigate: (view: ViewName) => void;
}> = ({ currentView, onNavigate }) => (
  <nav
    aria-label="Navegação inferior"
    className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#C5D2E6] bg-white shadow-[0_-4px_16px_rgba(9,24,53,0.10)] md:hidden pb-safe"
  >
    <div className="grid h-[72px] grid-cols-5 items-center bg-white">
      {MOBILE_TABS.map((tab) => {
        const active = isNavActive(tab.id, currentView);
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'relative flex h-full min-h-[64px] flex-col items-center justify-center gap-1 bg-white text-[13px] font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E60012]',
              active ? 'text-[#091835]' : 'text-[#2D3C57]'
            )}
          >
            {active && (
              <span
                className="absolute top-0 inset-x-3 h-[3px] rounded-b-full bg-[#E60012]"
                aria-hidden="true"
              />
            )}
            <Icon className={cn('h-6 w-6', active ? 'text-[#E60012]' : 'text-[#2D3C57]')} />
            <span className="whitespace-nowrap">{tab.label}</span>
          </button>
        );
      })}
    </div>
  </nav>
);

export const AppFooter: React.FC<{
  versionText: string;
  onOpenTerms?: () => void;
  onOpenSupport?: () => void;
}> = ({ versionText, onOpenTerms, onOpenSupport }) => (
  <footer className="mt-12 rounded-2xl bg-[#091835] border-t-[3px] border-[#C9A227] px-6 py-8 text-center text-white">
    <div className="flex flex-col items-center gap-3">
      <BrandMark tone="light" size="md" />
      <p className="text-[15.5px] font-semibold tracking-tight text-white">
        Valorizando cada momento.
      </p>
      <div className="flex w-full flex-col items-center gap-y-2 text-sm text-[#E2E8F5] tabular-nums lg:flex-row lg:flex-wrap lg:justify-center lg:gap-x-4 lg:gap-y-1">
        <span className="max-w-full leading-relaxed">{versionText}</span>
        {onOpenSupport && (
          <button
            type="button"
            onClick={onOpenSupport}
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-2 font-semibold text-white underline underline-offset-4 hover:bg-white/10 active:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
          >
            Falar com o suporte
          </button>
        )}
        {onOpenTerms && (
          <button
            type="button"
            onClick={onOpenTerms}
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-2 underline-offset-4 hover:underline hover:text-white active:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
          >
            Termos e privacidade
          </button>
        )}
      </div>
    </div>
  </footer>
);
