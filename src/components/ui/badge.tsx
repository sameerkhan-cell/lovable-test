import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors shadow-xs',
  {
    variants: {
      variant: {
        default: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
        secondary: 'border-slate-800 bg-slate-900/80 text-slate-400',
        success: 'border-emerald-500/30 bg-emerald-950/60 text-emerald-300',
        warning: 'border-amber-500/30 bg-amber-950/60 text-amber-300',
        danger: 'border-rose-500/30 bg-rose-950/60 text-rose-300',
        outline: 'border-slate-700 text-slate-300',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
