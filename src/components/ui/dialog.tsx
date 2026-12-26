import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  showClose?: boolean;
  className?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onOpenChange,
  title,
  children,
  showClose = true,
  className,
}) => {
  React.useEffect(() => {
    if (!open || !onOpenChange) return;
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#091835]/55 backdrop-blur-[2px] animate-salro-enter"
      onClick={(e) => {
        if (onOpenChange && e.target === e.currentTarget) onOpenChange(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Diálogo'}
    >
      <div
        className={cn(
          'relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#D9E2F0] bg-white p-6 text-[#1B2A4A] shadow-2xl sm:p-7',
          className
        )}
      >
        {showClose && onOpenChange && (
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Fechar"
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-xl text-[#2D3C57] hover:bg-[#EEF3FA] hover:text-[#091835] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012] cursor-pointer transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        {title && (
          <h2 className="pr-10 text-xl font-bold tracking-tight text-[#091835] mb-3">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
};
