import type { AccountSession, BookData, BridgeConn, UserData } from '@/types';
import { APP_VERSION } from '@/data/manual';

export const LS_USER = 'sm-user';
export const LS_CONN = 'sm-conn';
export const LS_DIRTY = 'sm-dirty';
export const LS_TERMS = 'sm-terms-ack';
export const LS_LAST_SYNC = 'sm-last-sync';
export const LS_CONTA = 'sm-conta';
export const LS_ULTIMO_ACESSO = 'sm-ultimo-acesso';
export const LS_CONTEUDO_PAGO = 'sm-conteudo-pago';
export const LS_LEMBRETE_ETAPA1 = 'sm-lembrete-etapa1';

export const SALRO_CONTADOR = 'https://salro-contador.salro.workers.dev';
export const SALRO_AUTH = 'https://salro-auth.salro.workers.dev';
const ROTAS_AUTH_PUBLICAS = new Set([
  '/conta/criar',
  '/conta/entrar',
  '/conta/google',
  '/conta/google/config',
  '/conta/link-magico/pedir',
  '/conta/link-magico/confirmar',
  '/senha/esqueci',
  '/senha/redefinir',
]);

const CONTADOR_CAMINHOS: Record<string, string> = {
  'etapa1-nisei': 'nisei',
  'etapa1-sansei': 'sansei',
  'etapa1-yonsei': 'yonsei',
  'etapa1-working-holiday': 'working-holiday',
  wh: 'working-holiday',
  sem: 'sem-caminho',
};

const FORM_ABERTO_EM = Date.now();

export function antiBot(armadilha = ''): { armadilha: string; tempoMs: number } {
  return { armadilha, tempoMs: Date.now() - FORM_ABERTO_EM };
}

export function defaultUser(): UserData {
  return {
    v: 1,
    moment: null,
    fontSize: 'normal',
    unlocked: false,
    onboarded: false,
    read: {},
    checks: {},
    favs: {},
    lastRead: null,
    etapaPath: null,
    updatedAt: 0,
  };
}

export function loadUser(): UserData {
  try {
    const raw = localStorage.getItem(LS_USER);
    if (raw) {
      const merged = Object.assign(defaultUser(), JSON.parse(raw));
      if (!['small', 'normal', 'large'].includes(merged.fontSize)) {
        merged.fontSize = 'normal';
      }
      return merged;
    }
  } catch {
    /* dado guardado inválido: segue com o padrão seguro */
  }
  return defaultUser();
}

export function saveUser(user: UserData, touch = true): UserData {
  const next = touch ? { ...user, updatedAt: Date.now() } : user;
  try {
    localStorage.setItem(LS_USER, JSON.stringify(next));
  } catch {
    /* armazenamento indisponível: segue em memória */
  }
  return next;
}

export function loadConn(): BridgeConn {
  try {
    const raw = localStorage.getItem(LS_CONN);
    if (raw) {
      const c = JSON.parse(raw);
      if (c && c.url) return { url: String(c.url), key: String(c.key || '') };
    }
  } catch {
    /* dado guardado inválido: segue vazio */
  }
  return { url: '', key: '' };
}

export function saveConn(conn: BridgeConn): void {
  try {
    localStorage.setItem(LS_CONN, JSON.stringify(conn));
  } catch {
    /* armazenamento indisponível */
  }
}

export function loadAccount(): AccountSession | null {
  try {
    const raw = localStorage.getItem(LS_CONTA);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AccountSession>;
    /* Sessão memorizada neste aparelho (ícone PWA tem armazenamento
       próprio, separado da aba do Safari): só aceita token+e-mail
       válidos; senha nunca é guardada. */
    if (typeof parsed.token === 'string' && parsed.token.length >= 20 &&
        typeof parsed.email === 'string' && parsed.email.includes('@')) {
      return { token: parsed.token, email: parsed.email };
    }
    return null;
  } catch {
    /* sessão local inválida */
    return null;
  }
}

/* Pede ao navegador para não apagar o armazenamento do app instalado
   (iOS pode limpar dados de site pouco usado). Sem promessa: se o
   sistema negar, a sessão segue no localStorage como antes. */
export function pedirArmazenamentoPersistente(): void {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      void navigator.storage.persist().catch(() => {
        /* negado/indisponível: sessão continua salva neste aparelho */
      });
    }
  } catch {
    /* armazenamento persistente indisponível neste navegador */
  }
}

export function saveAccount(session: AccountSession | null): void {
  try {
    if (session) {
      localStorage.setItem(LS_CONTA, JSON.stringify(session));
      localStorage.setItem(LS_ULTIMO_ACESSO, 'email');
      pedirArmazenamentoPersistente();
    } else {
      localStorage.removeItem(LS_CONTA);
    }
  } catch {
    /* armazenamento indisponível */
  }
}

export function salroEvento(evento: string, caminho = ''): void {
  try {
    fetch(`${SALRO_CONTADOR}/evento`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evento,
        caminho: CONTADOR_CAMINHOS[caminho] || caminho || '',
        versao: APP_VERSION,
      }),
      keepalive: true,
    }).catch(() => {
      /* contador anônimo é opcional: falha não trava o app */
    });
  } catch {
    /* contador anônimo é opcional */
  }
}

export async function salroFeedback(texto: string): Promise<void> {
  const r = await fetch(`${SALRO_CONTADOR}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texto, versao: APP_VERSION }),
  });
  if (!r.ok) throw new Error('Não foi possível enviar agora.');
}

export async function contaApi(
  rota: string,
  metodo: string,
  corpo?: unknown,
  onRotated?: (next: AccountSession) => void
): Promise<Record<string, unknown>> {
  const c = loadAccount();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (c?.token && !ROTAS_AUTH_PUBLICAS.has(rota)) {
    headers.Authorization = `Bearer ${c.token}`;
  }
  const r = await fetch(`${SALRO_AUTH}${rota}`, {
    method: metodo,
    headers,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const d = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok) {
    const erro = new Error(String(d.erro || 'Não deu agora. Tente de novo daqui a pouco.')) as Error & { status?: number };
    erro.status = r.status;
    throw erro;
  }
  if (typeof d.tokenNovo === 'string' && c?.email) {
    const updated = { token: d.tokenNovo, email: c.email };
    saveAccount(updated);
    if (onRotated) onRotated(updated);
  }
  return d;
}

function mergeMap<T extends { ts: number }>(
  a: Record<string, T> | undefined,
  b: Record<string, T> | undefined
): Record<string, T> {
  const merged: Record<string, T> = {};
  const mapA = a || {};
  const mapB = b || {};
  const keys = new Set([...Object.keys(mapA), ...Object.keys(mapB)]);
  keys.forEach((x) => {
    const ea = mapA[x];
    const eb = mapB[x];
    if (ea && eb) merged[x] = (eb.ts || 0) > (ea.ts || 0) ? eb : ea;
    else if (ea || eb) merged[x] = ea || eb;
  });
  return merged;
}

export function mergeUserData(a: UserData, b: UserData | null): UserData {
  if (!b) return a;
  const out: UserData = { ...defaultUser(), ...a };
  out.read = mergeMap(a.read, b.read);
  out.checks = mergeMap(a.checks, b.checks);
  out.favs = mergeMap(a.favs, b.favs);
  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);
  if (bNewer) {
    if (b.moment) out.moment = b.moment;
    if (b.fontSize) out.fontSize = b.fontSize;
  }
  out.unlocked = Boolean(a.unlocked);
  out.onboarded = Boolean(a.onboarded || b.onboarded);
  const la = a.lastRead;
  const lb = b.lastRead;
  out.lastRead = lb && (!la || (lb.ts || 0) > (la.ts || 0)) ? lb : la;
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}

export function applyPaidContent(book: BookData, paid: Partial<BookData> | null): BookData {
  if (!paid) return book;
  return {
    ...book,
    chapters: book.chapters.map((ch) => {
      const pc = (paid.chapters || []).find((x) => x.id === ch.id);
      return pc ? { ...ch, sections: pc.sections } : ch;
    }),
    glossary: book.glossary.map((g) => {
      const pg = (paid.glossary || []).find((x) => x.name === g.name);
      return pg ? { ...g, desc: pg.desc } : g;
    }),
    checklists: book.checklists.map((cl) => {
      const pc = (paid.checklists || []).find((x) => x.id === cl.id);
      return pc ? { ...cl, items: pc.items } : cl;
    }),
    folha: paid.folha || book.folha,
  };
}

export async function bridgeRead(conn: BridgeConn): Promise<{ ok: boolean; exists: boolean; updatedAt?: number; data?: UserData }> {
  const sep = conn.url.includes('?') ? '&' : '?';
  const url = `${conn.url}${sep}key=${encodeURIComponent(conn.key)}&action=read`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data || data.ok !== true) throw new Error('Falha ao atualizar o progresso');
  return data;
}

export async function bridgeWrite(conn: BridgeConn, user: UserData): Promise<void> {
  const sep = conn.url.includes('?') ? '&' : '?';
  const url = `${conn.url}${sep}key=${encodeURIComponent(conn.key)}&action=write`;
  const payload = JSON.parse(JSON.stringify(user));
  delete payload.unlocked;
  const res = await fetch(url, { method: 'POST', body: JSON.stringify(payload) });
  const data = await res.json().catch(() => null);
  if (data && data.ok !== true) throw new Error('Falha ao guardar o progresso');
}
