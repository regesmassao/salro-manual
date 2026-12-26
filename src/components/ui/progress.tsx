import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  label?: string;
  slim?: boolean;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  label,
  slim = false,
  className,
  ...props
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn(
        'w-full overflow-hidden rounded-full bg-[#DCE6F2]',
        slim ? 'h-1.5' : 'h-2.5',
        className
      )}
      {...props}
    >
      <div
        className="h-full w-full origin-left rounded-full bg-[#E60012] transition-transform duration-300 ease-out"
        style={{ transform: `scaleX(${clamped / 100})` }}
      />
    </div>
  );
};
