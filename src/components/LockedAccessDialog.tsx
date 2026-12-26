import React from 'react';
import { ArrowLeft, ExternalLink, Lock, MailCheck, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { urlSegura } from '@/data/manual';

export const MANUAL_BUY_URL = 'https://salro.com.br';

export const ManualPriceSummary: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    className={`rounded-2xl border-2 border-[#C9A227] bg-[#FFFBEB] ${
      compact ? 'p-4' : 'p-5'
    } space-y-2 text-[#091835]`}
  >
    <p className="text-sm font-bold uppercase tracking-wide text-[#7A5B00]">
      Manual completo — valor claro
    </p>
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
      <span className="text-2xl font-bold text-[#091835]">R$ 197,00</span>
      <span className="text-sm font-semibold text-[#2D3C57]">
        para os primeiros 100
      </span>
    </div>
    <p className="text-sm font-medium text-[#1B2A4A] leading-snug tabular-nums">
      Depois dos 100 primeiros: <strong className="text-[#091835]">R$ 997,00</strong>.
    </p>
    <p className="flex items-start gap-2 pt-1 text-sm font-semibold text-[#137333] leading-snug">
      <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" />
      <span>Garantia de 7 dias. Conta clara, sem surpresa e sem letra miúda.</span>
    </p>
  </div>
);

interface LockedAccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemTitle: string;
  onOpenAccount: () => void;
}

export const LockedAccessDialog: React.FC<LockedAccessDialogProps> = ({
  open,
  onOpenChange,
  itemTitle,
  onOpenAccount,
}) => {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Conteúdo do Manual completo"
      className="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3.5 rounded-2xl border border-[#C5D2E6] bg-[#F7F9FC] p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#091835] text-white">
            <Lock className="h-5 w-5 text-[#C9A227]" />
          </span>
          <div className="min-w-0">
            <p className="text-[1rem] font-bold text-[#091835] leading-snug">
              {itemTitle}
            </p>
            <p className="mt-1 text-[0.9375rem] text-[#2D3C57] leading-relaxed">
              Esta parte faz parte do Manual completo. Entre sem senha ou confira o valor logo abaixo antes de comprar.
            </p>
          </div>
        </div>

        {/* Acesso simples primeiro e em destaque */}
        <div className="space-y-2.5">
          <Button
            size="lg"
            className="w-full min-h-[56px] text-[1.0625rem] font-bold bg-[#091835] hover:bg-[#16305f] text-white"
            onClick={() => {
              onOpenChange(false);
              onOpenAccount();
            }}
          >
            <MailCheck className="h-5 w-5 text-[#C9A227]" />
            <span>Já comprei — entrar sem senha</span>
          </Button>
          <p className="text-center text-sm text-[#2D3C57] leading-relaxed">
            Acesso simples: você recebe um link no e-mail da compra e um toque abre o Manual completo.
          </p>
        </div>

        {/* Preço visível ANTES do botão de compra */}
        <div className="space-y-2.5 border-t border-[#D9E2F0] pt-4">
          <ManualPriceSummary compact />
          <a
            href={urlSegura(MANUAL_BUY_URL)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#091835] bg-white px-5 py-3 text-[1rem] font-bold text-[#091835] hover:bg-[#EEF3FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
          >
            <span>Quero comprar o Manual completo</span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </a>
          <p className="text-center text-sm text-[#2D3C57] leading-relaxed">
            Compra segura na página oficial da Salro (Kiwify ou Hotmart).
          </p>
        </div>

        <Button
          variant="ghost"
          size="lg"
          className="w-full min-h-[48px] text-[0.9375rem] font-semibold text-[#1B2A4A]"
          onClick={() => onOpenChange(false)}
        >
          <ArrowLeft className="h-4 w-4" />
          Continuar no conteúdo grátis
        </Button>
      </div>
    </Dialog>
  );
};
