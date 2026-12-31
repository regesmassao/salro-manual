import React from 'react';
import { MARK_LIGHT, MARK_NAVY } from '@/lib/brand-mark';
import { cn } from '@/lib/utils';

interface BrandMarkProps {
  tone?: 'navy' | 'light';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: 'h-7 w-auto',
  sm: 'h-9 w-auto',
  md: 'h-14 w-auto',
  lg: 'h-20 w-auto',
};

export const BrandMark: React.FC<BrandMarkProps> = ({
  tone = 'navy',
  size = 'sm',
  className,
}) => (
  <img
    src={tone === 'light' ? MARK_LIGHT : MARK_NAVY}
    alt="Salro"
    className={cn(SIZE_MAP[size], 'select-none object-contain shrink-0', className)}
    draggable={false}
  />
);
