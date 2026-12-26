import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const Sheet: React.FC<SheetProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
}) => {
  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:justify-end bg-[#091835]/45 backdrop-blur-[2px] animate-salro-enter"
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={cn(
          'relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white text-[#1B2A4A] shadow-2xl sm:h-full sm:max-h-screen sm:max-w-[460px] sm:rounded-none sm:rounded-l-2xl pb-safe',
          className
        )}
      >
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#D9E2F0] sm:hidden" aria-hidden="true" />
        <div className="flex items-start justify-between gap-4 border-b border-[#E6ECF5] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight text-[#091835] leading-snug">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-[#2D3C57] leading-relaxed">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Fechar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#2D3C57] hover:bg-[#EEF3FA] hover:text-[#091835] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012] cursor-pointer transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
};
