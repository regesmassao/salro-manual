import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckSquare,
  ChevronRight,
  ExternalLink,
  Lock,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { isChecklistFree, urlSegura } from '@/data/manual';
import { cn } from '@/lib/utils';
import type { BookData, Checklist, UserData } from '@/types';

export const ChecklistsListView: React.FC<{
  book: BookData;
  user: UserData;
  onOpenChecklist: (cl: Checklist) => void;
}> = ({ book, user, onOpenChecklist }) => (
  <div className="space-y-6 animate-salro-enter">
    <div>
      <h1 className="text-[1.625rem] sm:text-[1.875rem] font-bold tracking-tight text-[#091835]">
        Checklists
      </h1>
      <p className="mt-1.5 max-w-2xl text-[0.9375rem] text-[#2D3C57] leading-relaxed">
        As listas oficiais do livro, para conferir item por item. Toque na linha para marcar — fica salvo automaticamente.
      </p>
    </div>

    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {book.checklists.map((cl) => {
        const free = isChecklistFree(cl, user.unlocked);
        const done = cl.items.filter((it) => user.checks[it.id]?.v).length;
        const pct = cl.items.length ? Math.round((done / cl.items.length) * 100) : 0;
        const complete = free && cl.items.length > 0 && done === cl.items.length;

        return (
          <button
            key={cl.id}
            type="button"
            onClick={() => onOpenChecklist(cl)}
            className="group flex min-h-[96px] flex-col justify-between rounded-2xl border border-[#D9E2F0] bg-white p-5 text-left transition-all duration-150 hover:border-[#091835]/35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
          >
            <div className="flex w-full items-start gap-3.5">
              <span
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                  complete
                    ? 'bg-[#E5F4EB] text-[#137333]'
                    : free
                      ? 'bg-[#EEF3FA] text-[#091835]'
                      : 'bg-[#F4F7FB] text-[#2D3C57]'
                )}
              >
                {complete ? <Check className="h-5 w-5" /> : <CheckSquare className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[0.9688rem] font-bold text-[#091835] leading-snug">
                  {cl.title}
                </span>
                <span className="mt-1 block text-sm text-[#2D3C57] tabular-nums">
                  {!free
                    ? 'Conteúdo completo'
                    : `${done} de ${cl.items.length} feitos · ${cl.ref}`}
                </span>
              </div>
              {!free ? (
                <Lock className="h-4 w-4 text-[#2D3C57] shrink-0 mt-1" />
              ) : (
                <ChevronRight className="h-4 w-4 text-[#4A5A78] group-hover:text-[#091835] shrink-0 mt-1" />
              )}
            </div>

            {free && cl.items.length > 0 && (
              <Progress value={pct} slim className="mt-4" label={`Progresso: ${cl.title}`} />
            )}
          </button>
        );
      })}
    </div>
  </div>
);

export const ChecklistDetailView: React.FC<{
  checklist: Checklist;
  user: UserData;
  onBack: () => void;
  onToggleItem: (itemId: string, checked: boolean) => void;
  onResetChecklist: () => void;
}> = ({ checklist, user, onBack, onToggleItem, onResetChecklist }) => {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const done = checklist.items.filter((it) => user.checks[it.id]?.v).length;
  const pct = checklist.items.length
    ? Math.round((done / checklist.items.length) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-5 animate-salro-enter">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 text-[#2D3C57]">
        <ArrowLeft className="h-4 w-4" />
        Voltar para checklists
      </Button>

      <div>
        <h1 className="text-[1.625rem] sm:text-[1.875rem] font-bold tracking-tight text-[#091835] leading-tight">
          {checklist.title}
        </h1>
        {checklist.intro && (
          <p className="mt-2 text-[0.9375rem] text-[#2D3C57] leading-relaxed">{checklist.intro}</p>
        )}
      </div>

      {checklist.id.startsWith('etapa1-') && (
        <div
          role="alert"
          className="flex items-start gap-3.5 rounded-2xl border-2 border-[#B42318]/45 bg-[#FEF2F2] p-5 text-[0.9688rem] text-[#7A271A] leading-relaxed"
        >
          <ShieldAlert className="h-6 w-6 shrink-0 text-[#B42318] mt-0.5" />
          <div className="space-y-1">
            <p className="text-[1rem] font-bold text-[#7A271A]">
              Aviso antifraude — proteja seus documentos
            </p>
            <p>
              Nunca envie foto do <strong>My Number (マイナンバー)</strong>, passaporte, cartão de residência ou identidade por WhatsApp, redes sociais ou e-mail para desconhecidos. A Salro nunca pede documentos nem código de banco.
            </p>
            <p className="text-[0.9063rem]">
              Ao pedir o <strong>jūminhyō</strong> na prefeitura, peça <strong>sem My Number</strong>. Só entregue documentos na prefeitura, consulado ou Agência de Imigração (ISA) oficial.
            </p>
          </div>
        </div>
      )}

      {checklist.warning && (
        <div className="flex items-start gap-3 rounded-xl bg-[#FFF8E1] border border-[#F0DFA0] p-4 text-sm text-[#6B5400] leading-relaxed">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{checklist.warning}</span>
        </div>
      )}

      {checklist.sourceUrl && (
        <a
          href={urlSegura(checklist.sourceUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#091835] hover:text-[#E60012] underline-offset-4 hover:underline"
        >
          <span>{checklist.sourceLabel || 'Fonte oficial'}</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}

      <Card className="p-5 sm:p-6">
        <div className="flex items-center justify-between text-sm font-semibold text-[#091835] tabular-nums mb-2.5">
          <span>
            {done} de {checklist.items.length} feitos
          </span>
          <span>{pct}%</span>
        </div>
        <Progress value={pct} label="Progresso desta checklist" />

        <div className="mt-5 divide-y divide-[#EEF2F7]">
          {checklist.items.map((it) => {
            const on = Boolean(user.checks[it.id]?.v);
            return (
              <label
                key={it.id}
                className="flex min-h-[54px] items-start gap-3.5 py-3.5 cursor-pointer select-none group"
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) => onToggleItem(it.id, e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-all duration-150',
                    on
                      ? 'border-[#E60012] bg-[#E60012] text-white'
                      : 'border-[#B9C8DF] bg-white group-hover:border-[#091835]'
                  )}
                  aria-hidden="true"
                >
                  {on && <Check className="h-4 w-4" strokeWidth={3} />}
                </span>
                <span
                  className={cn(
                    'text-[0.9688rem] leading-relaxed transition-colors',
                    on ? 'text-[#2D3C57] line-through' : 'text-[#1B2A4A]'
                  )}
                >
                  {it.text}
                </span>
              </label>
            );
          })}
        </div>

        <div className="mt-6 pt-5 border-t border-[#EEF2F7]">
          <Button variant="destructive" size="sm" onClick={() => setConfirmOpen(true)}>
            <RotateCcw className="h-4 w-4" />
            Recomeçar esta lista
          </Button>
        </div>
      </Card>

      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Recomeçar esta lista?"
      >
        <p className="text-[0.9375rem] text-[#2D3C57] leading-relaxed">
          Todos os itens marcados em <strong className="text-[#091835]">{checklist.title}</strong> voltam a ficar desmarcados.
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={() => setConfirmOpen(false)}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onResetChecklist();
              setConfirmOpen(false);
            }}
          >
            Recomeçar
          </Button>
        </div>
      </Dialog>
    </div>
  );
};
