export type ViewName =
  | 'home'
  | 'diagnostico'
  | 'chapters'
  | 'reader'
  | 'checklists'
  | 'checklist'
  | 'glossary'
  | 'search'
  | 'favorites'
  | 'folha'
  | 'about'
  | 'terms'
  | 'settings'
  | 'more'
  | 'notfound';

export type FontSize = 'small' | 'normal' | 'large';

export interface BookSection {
  id: string;
  heading?: string;
  html: string;
}

export interface BookChapter {
  n: number;
  id: string;
  title: string;
  free: boolean;
  moments?: string[];
  sections: BookSection[];
}

export interface GlossaryTerm {
  name: string;
  reading: string;
  desc: string;
  family?: string;
  cap1?: boolean;
}

export interface ChecklistItem {
  id: string;
  text: string;
}

export interface Checklist {
  id: string;
  title: string;
  ref: string;
  intro?: string;
  warning?: string;
  sourceUrl?: string;
  sourceLabel?: string;
  items: ChecklistItem[];
}

export interface FolhaData {
  intro: string;
  lines: string[];
}

export interface BookData {
  contentVersion: string;
  updatedAt: string;
  chapters: BookChapter[];
  glossary: GlossaryTerm[];
  checklists: Checklist[];
  folha: FolhaData;
}

export interface ProblemaItem {
  id: string;
  problema: string;
  resumo: string;
  momento: string;
  sinonimos?: string[];
  destino: {
    capitulo: number;
    secao?: string;
    view?: ViewName;
  };
}

export interface UserData {
  v: number;
  moment: string | null;
  fontSize: FontSize;
  unlocked: boolean;
  onboarded: boolean;
  read: Record<string, { on: boolean; ts: number }>;
  checks: Record<string, { v: boolean; ts: number }>;
  favs: Record<string, { on: boolean; ts: number }>;
  lastRead: { ch: string; sec: string | null; ts: number } | null;
  etapaPath: string | null;
  updatedAt: number;
}

export interface BridgeConn {
  url: string;
  key: string;
}

export interface AccountSession {
  token: string;
  email: string;
}
