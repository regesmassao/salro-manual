import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl text-[15px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F9FC] disabled:pointer-events-none disabled:opacity-45 active:scale-[0.985] cursor-pointer select-none',
  {
    variants: {
      variant: {
        default: 'bg-[#091835] text-white hover:bg-[#16305f]',
        accent: 'bg-[#E60012] text-white hover:bg-[#B8000E]',
        outline: 'border border-[#D9E2F0] bg-white text-[#091835] hover:bg-[#F1F5FB] hover:border-[#B9C8DF]',
        secondary: 'bg-[#EEF3FA] text-[#091835] hover:bg-[#E1EAF6]',
        ghost: 'bg-transparent text-[#1B2A4A] hover:bg-[#EEF3FA] hover:text-[#091835]',
        destructive: 'border border-[#F1C4C0] bg-white text-[#B42318] hover:bg-[#FDF2F2]',
        link: 'text-[#091835] underline-offset-4 hover:underline px-0 min-h-0 h-auto font-medium',
      },
      size: {
        default: 'min-h-[44px] px-5 py-2.5',
        sm: 'min-h-[40px] px-3.5 py-2 text-sm rounded-lg',
        lg: 'min-h-[50px] px-6 py-3 text-[15.5px]',
        icon: 'h-11 w-11 min-h-[44px] min-w-[44px] p-0 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = 'Button';
