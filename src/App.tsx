import React from 'react';
import { AppFooter, AppHeader, BottomNav } from '@/components/AppChrome';
import { BrandMark } from '@/components/BrandMark';
import { ChaptersView } from '@/components/ChaptersView';
import { ChecklistDetailView, ChecklistsListView } from '@/components/ChecklistsView';
import { DiagnosticoView } from '@/components/DiagnosticoView';
import {
  AccountSheet,
  FeedbackSheet,
  SupportSheet,
} from '@/components/DrawersAndModals';
import { GlossaryView } from '@/components/GlossaryView';
import { HomeView } from '@/components/HomeView';
import { LockedAccessDialog } from '@/components/LockedAccessDialog';
import { ReaderView } from '@/components/ReaderView';
import { SearchView } from '@/components/SearchView';
import {
  AboutView,
  FavoritesView,
  FolhaView,
  MoreView,
  NotFoundView,
  SettingsView,
  TermsView,
} from '@/components/SecondaryViews';
import { Button } from '@/components/ui/button';
import {
  TAB_VIEWS,
  footerText,
  isChapterFree,
  isChecklistFree,
} from '@/data/manual';
import {
  LS_CONTEUDO_PAGO,
  LS_DIRTY,
  LS_LAST_SYNC,
  LS_LEMBRETE_ETAPA1,
  LS_TERMS,
  applyPaidContent,
  bridgeRead,
  bridgeWrite,
  contaApi,
  loadAccount,
  loadConn,
  loadUser,
  mergeUserData,
  salroEvento,
  saveAccount,
  saveConn,
  saveUser,
} from '@/lib/salro';
import { chapterReadProgress, setChapterReadStatus } from '@/lib/reader-progress.mjs';
import { liberadosDaResposta, manualLiberado } from '@/lib/google-login.mjs';
import type {
  AccountSession,
  BookChapter,
  BookData,
  BridgeConn,
  Checklist,
  FontSize,
  ProblemaItem,
  UserData,
  ViewName,
} from '@/types';

function formatSyncTime(ts?: number): string {
  const d = ts ? new Date(ts) : new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const KNOWN_PATH_VIEWS: Record<string, ViewName> = {
  '': 'home',
  '/': 'home',
  '/index.html': 'home',
  '/inicio': 'home',
  '/diagnostico': 'diagnostico',
  '/capitulos': 'chapters',
  '/checklists': 'checklists',
  '/glossario': 'glossary',
  '/buscar': 'search',
  '/favoritos': 'favorites',
  '/sobre': 'about',
  '/termos': 'terms',
  '/ajustes': 'settings',
  '/mais': 'more',
};

function resolveViewFromLocation(): ViewName {
  if (typeof window === 'undefined') return 'home';
  const rawHash = window.location.hash || '';
  if (rawHash && !rawHash.startsWith('#acesso=') && rawHash !== '#main-content') {
    const cleanHash = rawHash.replace(/^#\/?/, '/').replace(/\/+$/, '').toLowerCase();
    return KNOWN_PATH_VIEWS[cleanHash] || 'notfound';
  }
  const cleanPath = (window.location.pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  // Permite abrir normalmente quando hospedado em subpasta do GitHub Pages
  if (cleanPath === '/salro-manual' || cleanPath === '/salro-manual/index.html') return 'home';
  const normalized = cleanPath.startsWith('/salro-manual/')
    ? cleanPath.slice('/salro-manual'.length)
    : cleanPath;
  return KNOWN_PATH_VIEWS[normalized] || 'notfound';
}

export default function App() {
  const [rawBook, setRawBook] = React.useState<BookData | null>(null);
  const [paidPatch, setPaidPatch] = React.useState<Partial<BookData> | null>(() => {
    try {
      const cached = localStorage.getItem(LS_CONTEUDO_PAGO);
      return cached ? (JSON.parse(cached) as Partial<BookData>) : null;
    } catch {
      /* cache pago inválido: ignora e segue com conteúdo grátis */
      return null;
    }
  });
  const [problemas, setProblemas] = React.useState<ProblemaItem[]>([]);
  const [loadError, setLoadError] = React.useState<string>('');
  const [paidContentError, setPaidContentError] = React.useState<string>('');
  const [paidContentRetrying, setPaidContentRetrying] = React.useState(false);

  const [user, setUser] = React.useState<UserData>(() => loadUser());
  const [conn, setConn] = React.useState<BridgeConn>(() => loadConn());
  const [account, setAccount] = React.useState<AccountSession | null>(() => loadAccount());

  const [termsAcked, setTermsAcked] = React.useState<boolean>(() => {
    try {
      return localStorage.getItem(LS_TERMS) === '1';
    } catch {
      /* armazenamento indisponível */
      return false;
    }
  });

  const [reminderAt, setReminderAt] = React.useState<number>(() => {
    try {
      return Number(localStorage.getItem(LS_LEMBRETE_ETAPA1) || 0);
    } catch {
      /* armazenamento indisponível */
      return 0;
    }
  });

  const [view, setView] = React.useState<ViewName>(() => resolveViewFromLocation());
  const [viewStack, setViewStack] = React.useState<ViewName[]>([]);
  const [activeChapterN, setActiveChapterN] = React.useState<number | null>(null);
  const [activeChecklistId, setActiveChecklistId] = React.useState<string | null>(null);
  const [readerCtx, setReaderCtx] = React.useState<{
    fromSearch: boolean;
    secId: string | null;
    query: string;
  }>({ fromSearch: false, secId: null, query: '' });

  const [searchQuery, setSearchQuery] = React.useState('');
  const [glossaryQuery, setGlossaryQuery] = React.useState('');

  // Diagnóstico permanece somente em memória (nunca salvo em localStorage ou enviado para a internet)
  const [diagAnswers, setDiagAnswers] = React.useState<Record<string, string>>({});
  const [diagStep, setDiagStep] = React.useState(0);

  const [accountOpen, setAccountOpen] = React.useState(false);
  const [feedbackOpen, setFeedbackOpen] = React.useState(false);
  const [supportOpen, setSupportOpen] = React.useState(false);
  const [lockedModalItem, setLockedModalItem] = React.useState<string | null>(null);

  const [toast, setToast] = React.useState<string | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  const [syncTone, setSyncTone] = React.useState<'off' | 'busy' | 'warn' | 'ok'>('off');
  const [syncLabel, setSyncLabel] = React.useState('Só neste aparelho');
  const [syncStatusMsg, setSyncStatusMsg] = React.useState('');

  const userRef = React.useRef(user);
  const connRef = React.useRef(conn);
  const accountRef = React.useRef(account);
  const pushTimerRef = React.useRef<number | null>(null);
  const accountSyncTimerRef = React.useRef<number | null>(null);
  const retryTimerRef = React.useRef<number | null>(null);
  const syncInFlightRef = React.useRef(false);
  const touchStartRef = React.useRef<{ x: number; y: number; t: number } | null>(null);

  userRef.current = user;
  connRef.current = conn;
  accountRef.current = account;

  React.useEffect(() => {
    const validSize: FontSize =
      user.fontSize === 'small' || user.fontSize === 'large'
        ? user.fontSize
        : 'normal';
    document.documentElement.dataset.fontSize = validSize;
  }, [user.fontSize]);

  const showToast = React.useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const book = React.useMemo<BookData | null>(() => {
    if (!rawBook) return null;
    if (user.unlocked && paidPatch) return applyPaidContent(rawBook, paidPatch);
    return rawBook;
  }, [rawBook, user.unlocked, paidPatch]);

  const setDirty = React.useCallback((dirty: boolean) => {
    try {
      if (dirty) localStorage.setItem(LS_DIRTY, '1');
      else localStorage.removeItem(LS_DIRTY);
    } catch {
      /* armazenamento indisponível */
    }
  }, []);

  const isDirty = React.useCallback((): boolean => {
    try {
      return localStorage.getItem(LS_DIRTY) === '1';
    } catch {
      /* armazenamento indisponível */
      return false;
    }
  }, []);

  const markSynced = React.useCallback((labelPrefix: string) => {
    const now = Date.now();
    try {
      localStorage.setItem(LS_LAST_SYNC, String(now));
    } catch {
      /* armazenamento indisponível */
    }
    const label = `${labelPrefix} ${formatSyncTime(now)}`;
    setSyncTone('ok');
    setSyncLabel(label);
    setSyncStatusMsg(label);
  }, []);

  const commitUser = React.useCallback(
    (updater: (prev: UserData) => UserData, opts?: { touch?: boolean; sync?: boolean }) => {
      const touch = opts?.touch !== false;
      const shouldSync = opts?.sync !== false;
      const next = saveUser(updater(userRef.current), touch);
      userRef.current = next;
      setUser(next);

      if (shouldSync) {
        if (connRef.current.url) {
          setDirty(true);
          if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
          pushTimerRef.current = window.setTimeout(() => {
            void pushBridgeRef.current();
          }, 1500);
        }
        if (accountRef.current?.token) {
          if (accountSyncTimerRef.current) window.clearTimeout(accountSyncTimerRef.current);
          accountSyncTimerRef.current = window.setTimeout(() => {
            void pushAccountSyncRef.current();
          }, 3000);
        }
      }
      return next;
    },
    [setDirty]
  );

  const pushBridge = React.useCallback(async () => {
    const c = connRef.current;
    if (!c.url) return;
    if (syncInFlightRef.current) return;
    syncInFlightRef.current = true;
    setSyncTone('busy');
    setSyncLabel('Salvando…');
    try {
      await bridgeWrite(c, userRef.current);
      setDirty(false);
      markSynced('Progresso salvo às');
    } catch {
      /* sem conexão agora: mantém pendente para tentar depois */
      setSyncTone('warn');
      setSyncLabel('Pendente de envio');
      setSyncStatusMsg('Não foi possível salvar agora — vamos tentar de novo.');
      if (!retryTimerRef.current) {
        retryTimerRef.current = window.setTimeout(() => {
          retryTimerRef.current = null;
          if (isDirty()) void pushBridgeRef.current();
        }, 30000);
      }
    } finally {
      syncInFlightRef.current = false;
    }
  }, [isDirty, markSynced, setDirty]);

  const pullBridge = React.useCallback(
    async (manual = false) => {
      const c = connRef.current;
      if (!c.url) {
        if (manual) showToast('Entre com sua conta para guardar seu progresso.');
        return;
      }
      setSyncTone('busy');
      setSyncLabel('Atualizando…');
      try {
        const res = await bridgeRead(c);
        if (res.exists && res.data) {
          const merged = mergeUserData(userRef.current, res.data);
          commitUser(() => merged, { touch: false, sync: false });
          if ((merged.updatedAt || 0) > (res.data.updatedAt || 0)) {
            await bridgeWrite(c, merged);
          }
        } else if (manual) {
          await bridgeWrite(c, userRef.current);
        }
        setDirty(false);
        markSynced('Atualizado às');
        if (manual) showToast('Progresso atualizado.');
      } catch {
        /* erro de rede ao atualizar */
        setSyncTone('warn');
        setSyncLabel('Sem conexão');
        setSyncStatusMsg('Sem conexão agora. Tudo segue salvo neste celular.');
        if (manual) showToast('Não deu para atualizar agora.');
      }
    },
    [commitUser, markSynced, setDirty, showToast]
  );

  const pushAccountSync = React.useCallback(async () => {
    if (!accountRef.current?.token) return;
    try {
      const payload = JSON.parse(JSON.stringify(userRef.current)) as Partial<UserData>;
      delete payload.unlocked;
      await contaApi(
        '/sync/manual',
        'PUT',
        { dados: payload },
        (rotated) => setAccount(rotated)
      );
      markSynced('Conta salva às');
    } catch {
      /* erro silencioso no sync da conta; dados continuam salvos localmente */
    }
  }, [markSynced]);

  const pullAccountSync = React.useCallback(async () => {
    if (!accountRef.current?.token) return;
    try {
      const res = await contaApi('/sync/manual', 'GET', undefined, (rotated) =>
        setAccount(rotated)
      );
      if (res.dados && typeof res.dados === 'object') {
        const merged = mergeUserData(userRef.current, res.dados as UserData);
        commitUser(() => merged, { touch: false, sync: false });
      }
      markSynced('Sincronizado às');
    } catch {
      /* se não houver progresso salvo na conta ou estiver offline, segue com local */
    }
  }, [commitUser, markSynced]);

  const pushBridgeRef = React.useRef(pushBridge);
  const pushAccountSyncRef = React.useRef(pushAccountSync);
  pushBridgeRef.current = pushBridge;
  pushAccountSyncRef.current = pushAccountSync;

  const hydrateAccountAndContent = React.useCallback(
    async (notifyIfUnlocked = false) => {
      if (!accountRef.current?.token) return;
      try {
        const eu = await contaApi('/conta/eu', 'GET', undefined, (rotated) =>
          setAccount(rotated)
        );
        const liberados = liberadosDaResposta(eu);
        const hasManual = Boolean(eu.manual) || manualLiberado(liberados);
        if (hasManual) {
          const prevUnlocked = userRef.current.unlocked;
          if (!prevUnlocked) {
            commitUser((u) => ({ ...u, unlocked: true }), { touch: true, sync: false });
          }
          try {
            const content = await contaApi('/conteudo/manual', 'GET', undefined, (rotated) =>
              setAccount(rotated)
            );
            const patch = (content.conteudo || content) as Partial<BookData>;
            if (patch && (patch.chapters || patch.glossary || patch.checklists)) {
              setPaidPatch(patch);
              setPaidContentError('');
              try {
                localStorage.setItem(LS_CONTEUDO_PAGO, JSON.stringify(patch));
              } catch {
                /* cache cheio ou indisponível */
              }
            }
            if (notifyIfUnlocked && !prevUnlocked) {
              showToast('Manual completo liberado na sua conta.');
            }
          } catch {
            /* falha ao baixar conteúdo completo: mantém cache se existir, mas avisa
               o comprador com botão de tentar de novo — nunca capítulo vazio em silêncio */
            setPaidContentError(
              'Não deu para baixar o conteúdo completo do Manual agora. Confira sua conexão e toque em Tentar de novo. Se já tinha aberto antes, o que estava salvo neste aparelho continua aqui.'
            );
          }
        } else {
          if (userRef.current.unlocked) {
            commitUser((u) => ({ ...u, unlocked: false }), { touch: true, sync: false });
          }
          setPaidPatch(null);
          setPaidContentError('');
          try {
            localStorage.removeItem(LS_CONTEUDO_PAGO);
          } catch {
            /* armazenamento indisponível; a sessão continua sem conteúdo pago em memória */
          }
        }
      } catch {
        /* token expirado ou offline: quem já tinha o Manual liberado precisa
           saber por que o conteúdo completo pode não aparecer, com retry */
        if (userRef.current.unlocked) {
          setPaidContentError(
            'Não deu para confirmar sua conta agora. Confira sua conexão e toque em Tentar de novo. Se o problema continuar, entre de novo em Minha conta.'
          );
        }
      }
    },
    [commitUser, showToast]
  );

  // Carregamento inicial de conteúdo público
  const loadContent = React.useCallback(async () => {
    setLoadError('');
    try {
      const [bookRes, probRes] = await Promise.all([
        fetch('./content/book.json'),
        fetch('./content/problemas.json').catch(() => null),
      ]);
      if (!bookRes.ok) throw new Error('Falha ao carregar o manual.');
      const bookJson = (await bookRes.json()) as BookData;
      setRawBook(bookJson);
      if (probRes && probRes.ok) {
        const probJson = (await probRes.json()) as { problemas?: ProblemaItem[] };
        setProblemas(Array.isArray(probJson.problemas) ? probJson.problemas : []);
      }
    } catch {
      /* erro ao buscar JSON local/offline */
      setLoadError('Não foi possível abrir o conteúdo agora. Confira sua conexão e tente novamente.');
    }
  }, []);

  React.useEffect(() => {
    void loadContent();
    salroEvento('abriu');
  }, [loadContent]);

  // Link mágico no hash (#acesso=...)
  React.useEffect(() => {
    const match = window.location.hash.match(/acesso=([A-Za-z0-9_-]{20,128})/);
    if (!match) return;
    const tokenLink = match[1];
    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search
    );
    (async () => {
      try {
        const res = await contaApi('/conta/link-magico', 'POST', { token: tokenLink });
        if (typeof res.token === 'string' && typeof res.email === 'string') {
          const session: AccountSession = { token: res.token, email: res.email };
          saveAccount(session);
          setAccount(session);
          accountRef.current = session;
          showToast(`Você entrou como ${res.email}.`);
          await pullAccountSync();
          await hydrateAccountAndContent(true);
        }
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : 'Este link expirou ou já foi usado. Peça um novo em Minha conta.'
        );
      }
    })();
  }, [hydrateAccountAndContent, pullAccountSync, showToast]);

  // Sincronização inicial ao abrir / voltar para a aba / reconectar
  React.useEffect(() => {
    if (account?.token) {
      void pullAccountSync().then(() => hydrateAccountAndContent(false));
    } else if (conn.url) {
      void pullBridge(false);
    } else {
      try {
        const last = Number(localStorage.getItem(LS_LAST_SYNC) || 0);
        if (last) {
          setSyncLabel(`Último envio às ${formatSyncTime(last)}`);
        }
      } catch {
        /* armazenamento indisponível */
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden' && connRef.current.url && isDirty()) {
        void pushBridgeRef.current();
      } else if (document.visibilityState === 'visible') {
        if (accountRef.current?.token) void pullAccountSync();
        else if (connRef.current.url) void pullBridge(false);
      }
    };
    const onOnline = () => {
      if (connRef.current.url && isDirty()) void pushBridgeRef.current();
      if (accountRef.current?.token) void pushAccountSyncRef.current();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    window.addEventListener('focus', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('focus', onOnline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Registro do Service Worker (PWA)
  React.useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const onLoad = () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        /* falha no SW não impede uso do app */
      });
    };
    const onPopOrHash = () => {
      const rawHash = window.location.hash || '';
      if (rawHash.startsWith('#acesso=') || rawHash === '#main-content') return;
      setView(resolveViewFromLocation());
    };
    window.addEventListener('popstate', onPopOrHash);
    window.addEventListener('hashchange', onPopOrHash);
    if (document.readyState === 'complete') onLoad();
    else {
      window.addEventListener('load', onLoad, { once: true });
      return () => {
        window.removeEventListener('load', onLoad);
        window.removeEventListener('popstate', onPopOrHash);
        window.removeEventListener('hashchange', onPopOrHash);
      };
    }
    return () => {
      window.removeEventListener('popstate', onPopOrHash);
      window.removeEventListener('hashchange', onPopOrHash);
    };
  }, []);

  // Lembrete Etapa 1
  const reminderInfo = React.useMemo(() => {
    if (!reminderAt) return { active: false, message: '' };
    const due = Date.now() >= reminderAt;
    if (due) {
      return {
        active: true,
        message: 'Lembrete de ontem: retome seu caminho na Etapa 1.',
      };
    }
    const d = new Date(reminderAt);
    const label = `${String(d.getDate()).padStart(2, '0')}/${String(
      d.getMonth() + 1
    ).padStart(2, '0')} às ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
    return {
      active: true,
      message: `Lembrete marcado para ${label}.`,
    };
  }, [reminderAt]);

  const handleSetReminder = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    const ts = tomorrow.getTime();
    setReminderAt(ts);
    try {
      localStorage.setItem(LS_LEMBRETE_ETAPA1, String(ts));
    } catch {
      /* armazenamento indisponível */
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {
        /* permissão opcional */
      });
    }
    salroEvento('lembrete_etapa1');
    showToast('Lembrete marcado para amanhã às 9:00.');
  };

  // Navegação
  const navigate = React.useCallback((nextView: ViewName, pushHistory = true) => {
    if (nextView === 'home' && typeof window !== 'undefined') {
      const currPath = window.location.pathname || '/';
      if (currPath !== '/' && !currPath.endsWith('/index.html') && !currPath.startsWith('/salro-manual')) {
        window.history.replaceState(null, '', '/');
      } else if (window.location.hash && !window.location.hash.startsWith('#acesso=')) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }
    setView((curr) => {
      if (pushHistory && curr !== nextView) {
        setViewStack((prev) => [...prev.slice(-14), curr]);
      }
      return nextView;
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const goBack = React.useCallback(
    (fallback: ViewName = 'home') => {
      setViewStack((prev) => {
        if (prev.length === 0) {
          setView(fallback);
          window.scrollTo({ top: 0, behavior: 'auto' });
          return prev;
        }
        const copy = [...prev];
        const target = copy.pop() || fallback;
        setView(target);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return copy;
      });
    },
    []
  );

  const openChapter = React.useCallback(
    (
      n: number,
      opts?: { secId?: string | null; query?: string; fromSearch?: boolean }
    ) => {
      if (!book) return;
      const ch = book.chapters.find((c) => c.n === n);
      if (!ch) return;
      if (!isChapterFree(ch, userRef.current.unlocked)) {
        setLockedModalItem(`Capítulo ${ch.n} — ${ch.title}`);
        return;
      }
      setActiveChapterN(ch.n);
      setReaderCtx({
        fromSearch: Boolean(opts?.fromSearch),
        secId: opts?.secId || null,
        query: opts?.query || '',
      });
      commitUser((u) => ({
        ...u,
        lastRead: { ch: ch.id, sec: opts?.secId || null, ts: Date.now() },
      }));
      navigate('reader');
    },
    [book, commitUser, navigate]
  );

  const openChecklist = React.useCallback(
    (cl: Checklist) => {
      if (!isChecklistFree(cl, userRef.current.unlocked)) {
        setLockedModalItem(cl.title);
        return;
      }
      setActiveChecklistId(cl.id);
      navigate('checklist');
    },
    [navigate]
  );

  const openChecklistById = React.useCallback(
    (id: string) => {
      if (!book) return;
      const cl = book.checklists.find((x) => x.id === id);
      if (cl) openChecklist(cl);
    },
    [book, openChecklist]
  );

  const openFolha = React.useCallback(() => {
    if (!userRef.current.unlocked) {
      setLockedModalItem('A folha do avião');
      return;
    }
    navigate('folha');
  }, [navigate]);

  const openProblema = React.useCallback(
    (p: ProblemaItem) => {
      salroEvento('problema', p.id);
      if (p.destino.view === 'glossary') {
        navigate('glossary');
        return;
      }
      if (p.destino.view === 'checklists') {
        navigate('checklists');
        return;
      }
      openChapter(p.destino.capitulo, {
        secId: p.destino.secao || null,
        fromSearch: true,
      });
    },
    [navigate, openChapter]
  );

  // Cálculo de progresso
  const chapterProgress = React.useCallback(
    (ch: BookChapter): number => {
      return chapterReadProgress(
        user.read,
        ch.sections.map((section) => section.id),
      ).percent;
    },
    [user.read]
  );

  const totalProgressPct = React.useMemo(() => {
    if (!book) return 0;
    const freeSectionIds = book.chapters
      .filter((ch) => isChapterFree(ch, user.unlocked))
      .flatMap((ch) => ch.sections.map((section) => section.id));
    return chapterReadProgress(user.read, freeSectionIds).percent;
  }, [book, user.unlocked, user.read]);

  const copyAppLink = React.useCallback(() => {
    const url = window.location.href;
    const done = () => showToast('Link copiado.');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(done)
        .catch(() => {
          fallbackCopy(url, done);
        });
    } else {
      fallbackCopy(url, done);
    }
  }, [showToast]);

  // Swipe horizontal entre abas principais ou capítulos no leitor
  const handleTouchStart = (e: React.TouchEvent) => {
    if (accountOpen || feedbackOpen || supportOpen) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('input, textarea, select, [role="dialog"]')) return;
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY, t: Date.now() };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const dt = Date.now() - start.t;
    if (dt > 500 || Math.abs(dx) < 72 || Math.abs(dx) < Math.abs(dy) * 1.6) return;

    if (view === 'reader' && book && activeChapterN !== null) {
      const targetN = dx < 0 ? activeChapterN + 1 : activeChapterN - 1;
      const targetCh = book.chapters.find((c) => c.n === targetN);
      if (targetCh && isChapterFree(targetCh, user.unlocked)) {
        openChapter(targetN);
      }
      return;
    }

    const tabIdx = TAB_VIEWS.indexOf(view);
    if (tabIdx === -1) return;
    const nextIdx = dx < 0 ? tabIdx + 1 : tabIdx - 1;
    if (nextIdx >= 0 && nextIdx < TAB_VIEWS.length) {
      navigate(TAB_VIEWS[nextIdx], false);
    }
  };

  const activeChapter =
    book && activeChapterN !== null
      ? book.chapters.find((c) => c.n === activeChapterN) || null
      : null;

  const nextChapter =
    book && activeChapter
      ? book.chapters.find((c) => c.n === activeChapter.n + 1) || null
      : null;

  const activeChecklist =
    book && activeChecklistId
      ? book.checklists.find((c) => c.id === activeChecklistId) || null
      : null;

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFFCF5] px-6 text-center">
        <BrandMark tone="navy" size="md" />
        <h1 className="mt-5 text-xl font-bold text-[#091835]">
          Não deu para abrir o manual
        </h1>
        <p className="mt-2 max-w-sm text-sm text-[#2D3C57] leading-relaxed">
          {loadError}
        </p>
        <Button onClick={() => void loadContent()} className="mt-6">
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFFCF5] px-6 text-center">
        <BrandMark tone="navy" size="md" />
        <p className="mt-4 text-sm font-medium text-[#2D3C57]">Abrindo o manual…</p>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen flex-col bg-[#FFFCF5] text-[#1B2A4A]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#091835] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Ir para o conteúdo
      </a>

      <AppHeader
        currentView={view}
        onNavigate={(v) => navigate(v)}
        onOpenAccount={() => setAccountOpen(true)}
        accountEmail={account?.email || null}
        syncLabel={syncLabel}
        syncTone={syncTone}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-14 md:pt-8"
      >
        {paidContentError && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-[#B45309]/40 bg-[#FFFCF5] p-4 text-[#5C3A08]"
          >
            <p className="text-sm font-bold">Conteúdo completo não carregou</p>
            <p className="mt-1 text-sm leading-relaxed">{paidContentError}</p>
            <Button
              className="mt-3 min-h-11"
              disabled={paidContentRetrying}
              onClick={() => {
                setPaidContentRetrying(true);
                void hydrateAccountAndContent(true).finally(() =>
                  setPaidContentRetrying(false)
                );
              }}
            >
              {paidContentRetrying ? 'Tentando…' : 'Tentar de novo'}
            </Button>
          </div>
        )}
        {view === 'home' && (
          <HomeView
            book={book}
            problemas={problemas}
            user={user}
            accountEmail={account?.email || null}
            totalProgressPct={totalProgressPct}
            chapterProgress={chapterProgress}
            termsAcked={termsAcked}
            reminderActive={reminderInfo.active}
            reminderMessage={reminderInfo.message}
            onStartDiag={() => {
              salroEvento('diag_inicio');
              setDiagAnswers({});
              setDiagStep(0);
              navigate('diagnostico');
            }}
            onSelectEtapaPath={(id) => {
              commitUser((u) => ({ ...u, etapaPath: id }));
              salroEvento('etapa1_caminho', id);
            }}
            onOpenEtapaList={() => {
              if (user.etapaPath) openChecklistById(user.etapaPath);
            }}
            onSetReminder={handleSetReminder}
            onSearchSubmit={(q) => {
              setSearchQuery(q);
              navigate('search');
            }}
            onOpenChapter={openChapter}
            onOpenProblema={openProblema}
            onNavigate={(v) => navigate(v)}
            onOpenAccount={() => setAccountOpen(true)}
            onOpenFeedback={() => setFeedbackOpen(true)}
            onOpenSupport={() => setSupportOpen(true)}
            onAckTerms={() => {
              setTermsAcked(true);
              try {
                localStorage.setItem(LS_TERMS, '1');
              } catch {
                /* armazenamento indisponível */
              }
            }}
            onSelectMoment={(id) => {
              commitUser((u) => ({ ...u, moment: id }));
              showToast('Momento atualizado.');
            }}
            onFinishOnboarding={() => commitUser((u) => ({ ...u, onboarded: true }))}
          />
        )}

        {view === 'diagnostico' && (
          <DiagnosticoView
            answers={diagAnswers}
            step={diagStep}
            onUpdateAnswer={(key, value) =>
              setDiagAnswers((prev) => ({ ...prev, [key]: value }))
            }
            onStepChange={setDiagStep}
            onReset={() => {
              setDiagAnswers({});
              setDiagStep(0);
            }}
            onFinishResult={(cat) => {
              salroEvento('diag_fim', cat);
            }}
            onOpenChecklist={openChecklistById}
            onGoHome={() => navigate('home')}
          />
        )}

        {view === 'chapters' && (
          <ChaptersView
            book={book}
            unlocked={user.unlocked}
            chapterProgress={chapterProgress}
            onOpenChapter={(n) => openChapter(n)}
            onOpenFolha={openFolha}
          />
        )}

        {view === 'reader' && activeChapter && (
          <ReaderView
            chapter={activeChapter}
            user={user}
            totalProgressPct={totalProgressPct}
            fromSearch={readerCtx.fromSearch}
            highlightSecId={readerCtx.secId}
            highlightQuery={readerCtx.query}
            nextChapter={nextChapter}
            onBack={() => goBack('chapters')}
            onToggleStep={(secId, on) =>
              commitUser((u) => ({
                ...u,
                read: { ...u.read, [secId]: { on, ts: Date.now() } },
              }))
            }
            onToggleChapterRead={(on) =>
              commitUser((u) => ({
                ...u,
                read: setChapterReadStatus(
                  u.read,
                  activeChapter.sections.map((section) => section.id),
                  on,
                ),
              }))
            }
            onToggleFav={(id) =>
              commitUser((u) => {
                const nextOn = !u.favs[id]?.on;
                showToast(nextOn ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
                return {
                  ...u,
                  favs: { ...u.favs, [id]: { on: nextOn, ts: Date.now() } },
                };
              })
            }
            onOpenNextChapter={() => {
              if (nextChapter) openChapter(nextChapter.n);
            }}
            onNavigate={(v) => navigate(v)}
            onOpenFolha={openFolha}
            onCopyLink={copyAppLink}
            onOpenSupport={() => setSupportOpen(true)}
          />
        )}

        {view === 'checklists' && (
          <ChecklistsListView
            book={book}
            user={user}
            onOpenChecklist={openChecklist}
          />
        )}

        {view === 'checklist' && activeChecklist && (
          <ChecklistDetailView
            checklist={activeChecklist}
            user={user}
            onBack={() => goBack('checklists')}
            onToggleItem={(itemId, checked) =>
              commitUser((u) => ({
                ...u,
                checks: { ...u.checks, [itemId]: { v: checked, ts: Date.now() } },
              }))
            }
            onResetChecklist={() => {
              commitUser((u) => {
                const nextChecks = { ...u.checks };
                activeChecklist.items.forEach((it) => {
                  nextChecks[it.id] = { v: false, ts: Date.now() };
                });
                return { ...u, checks: nextChecks };
              });
              showToast('Lista limpa.');
            }}
          />
        )}

        {view === 'glossary' && (
          <GlossaryView
            book={book}
            user={user}
            query={glossaryQuery}
            onQueryChange={setGlossaryQuery}
            onToggleFav={(id) =>
              commitUser((u) => {
                const nextOn = !u.favs[id]?.on;
                showToast(nextOn ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
                return {
                  ...u,
                  favs: { ...u.favs, [id]: { on: nextOn, ts: Date.now() } },
                };
              })
            }
          />
        )}

        {view === 'search' && (
          <SearchView
            book={book}
            problemas={problemas}
            user={user}
            query={searchQuery}
            onQueryChange={setSearchQuery}
            onOpenProblema={openProblema}
            onOpenChapter={openChapter}
            onOpenGlossaryTerm={(name) => {
              setGlossaryQuery(name);
              navigate('glossary');
            }}
            onNavigate={(v) => navigate(v)}
          />
        )}

        {view === 'favorites' && (
          <FavoritesView
            book={book}
            user={user}
            onOpenSection={(chN, secId) =>
              openChapter(chN, { secId, fromSearch: false })
            }
            onOpenTerm={(name) => {
              setGlossaryQuery(name);
              navigate('glossary');
            }}
          />
        )}

        {view === 'folha' && (
          <FolhaView book={book} onBack={() => goBack('chapters')} />
        )}

        {view === 'about' && <AboutView onBack={() => goBack('more')} />}

        {view === 'terms' && <TermsView onBack={() => goBack('more')} />}

        {view === 'settings' && (
          <SettingsView
            book={book}
            user={user}
            conn={conn}
            syncStatusMsg={syncStatusMsg}
            onBack={() => goBack('more')}
            onSetMoment={(id) => {
              commitUser((u) => ({ ...u, moment: id }));
              showToast('Momento atualizado.');
            }}
            onSetFontSize={(size: FontSize) => {
              document.documentElement.dataset.fontSize = size;
              commitUser((u) => ({ ...u, fontSize: size }));
              const label =
                size === 'small'
                  ? 'Letra pequena ativada.'
                  : size === 'large'
                    ? 'Letra grande ativada.'
                    : 'Letra normal ativada.';
              showToast(label);
            }}
            onSaveConn={(nextConn) => {
              saveConn(nextConn);
              setConn(nextConn);
              connRef.current = nextConn;
              if (nextConn.url) {
                showToast('Ponte salva neste aparelho.');
                void pullBridge(true);
              } else {
                setSyncTone('off');
                setSyncLabel('Só neste aparelho');
                setSyncStatusMsg('Ponte desconectada.');
                showToast('Ponte desconectada.');
              }
            }}
            onPushConn={() => {
              void pushBridge().then(() => showToast('Progresso enviado.'));
            }}
            onPullConn={() => {
              void pullBridge(true);
            }}
            onNavigate={(v) => navigate(v)}
            onOpenAccount={() => setAccountOpen(true)}
          />
        )}

        {view === 'more' && (
          <MoreView onNavigate={(v) => navigate(v)} onOpenFolha={openFolha} />
        )}

        {view === 'notfound' && (
          <NotFoundView
            onGoHome={() => navigate('home', false)}
            onOpenChapters={() => navigate('chapters')}
          />
        )}

        <AppFooter
          versionText={footerText(book)}
          onOpenTerms={() => navigate('terms')}
          onOpenSupport={() => setSupportOpen(true)}
        />
      </main>

      <BottomNav currentView={view} onNavigate={(v) => navigate(v)} />

      {/* Sheets & Modals (só abrem quando o usuário toca) */}
      <LockedAccessDialog
        open={Boolean(lockedModalItem)}
        onOpenChange={(open) => {
          if (!open) setLockedModalItem(null);
        }}
        itemTitle={lockedModalItem || 'Conteúdo completo'}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <AccountSheet
        open={accountOpen}
        onOpenChange={setAccountOpen}
        account={account}
        unlocked={user.unlocked}
        onLoggedIn={(session, msg, liberados) => {
          /* Mesma sessão de sempre (sm-conta), venha do link, da senha
             ou do Google. Se a resposta já trouxer os liberados com o
             Manual, abre na hora; a conferência completa segue abaixo. */
          saveAccount(session);
          setAccount(session);
          accountRef.current = session;
          if (manualLiberado(liberados)) {
            commitUser((u) => ({ ...u, unlocked: true }), { touch: true, sync: false });
          }
          showToast(msg);
          void pullAccountSync().then(() => hydrateAccountAndContent(true));
        }}
        onLoggedOut={() => {
          void contaApi('/conta/sair', 'POST').catch(() => {
            /* logout local continua disponível mesmo offline ou com sessão expirada */
          });
          saveAccount(null);
          setAccount(null);
          accountRef.current = null;
          setPaidPatch(null);
          setPaidContentError('');
          try {
            localStorage.removeItem(LS_CONTEUDO_PAGO);
          } catch {
            /* armazenamento indisponível */
          }
          commitUser((u) => ({ ...u, unlocked: false }), { touch: true, sync: false });
          setSyncTone(conn.url ? 'ok' : 'off');
          setSyncLabel(conn.url ? 'Atualizando automaticamente' : 'Só neste aparelho');
          showToast('Você saiu da sua conta.');
        }}
      />

      <FeedbackSheet open={feedbackOpen} onOpenChange={setFeedbackOpen} />

      <SupportSheet
        open={supportOpen}
        onOpenChange={setSupportOpen}
        defaultEmail={account?.email || ''}
      />

      {/* Toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none fixed left-1/2 z-40 -translate-x-1/2 rounded-xl bg-[#091835] px-4 py-2.5 text-sm font-semibold text-white shadow-lg md:bottom-6 animate-salro-enter max-w-[calc(100vw-2rem)] text-center ${
            view === 'diagnostico' ? 'bottom-40' : 'bottom-20'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function fallbackCopy(text: string, onSuccess: () => void) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    onSuccess();
  } catch {
    /* área de transferência indisponível */
  }
}
