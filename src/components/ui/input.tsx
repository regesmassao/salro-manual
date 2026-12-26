import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = 'text', ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      'flex min-h-[48px] w-full rounded-xl border border-[#CFD9E8] bg-white px-4 py-2.5 text-[16px] text-[#091835] placeholder:text-[#7E8CA6] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[#E60012] focus-visible:ring-2 focus-visible:ring-[#E60012]/20 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[104px] w-full rounded-xl border border-[#CFD9E8] bg-white px-4 py-3 text-[15.5px] leading-relaxed text-[#091835] placeholder:text-[#7E8CA6] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[#E60012] focus-visible:ring-2 focus-visible:ring-[#E60012]/20 disabled:cursor-not-allowed disabled:opacity-50 resize-y',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'flex min-h-[48px] w-full rounded-xl border border-[#CFD9E8] bg-white px-4 py-2.5 text-[15.5px] text-[#091835] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[#E60012] focus-visible:ring-2 focus-visible:ring-[#E60012]/20 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';
