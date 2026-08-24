import React from 'react';
import { Card } from './Card';
import { cn } from '../cn';

const TONE_ICON_CLASSES = {
  brand: 'bg-teal-50 text-teal-600',
  accent: 'bg-sky-50 text-sky-600',
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  danger: 'bg-rose-50 text-rose-600',
  admin: 'bg-indigo-50 text-indigo-600',
};

export const StatTile = ({ icon: Icon, label, value, tone = 'brand', hoverable = true, emphasis = false, className }) => (
  <Card
    hoverable={hoverable}
    padding="md"
    className={cn(
      'h-full flex items-center gap-4',
      emphasis && 'flex-col items-start justify-between',
      className
    )}
  >
    {Icon && (
      <div
        className={cn(
          'rounded-2xl flex items-center justify-center shrink-0',
          TONE_ICON_CLASSES[tone],
          emphasis ? 'w-14 h-14' : 'w-11 h-11'
        )}
      >
        <Icon className={emphasis ? 'w-6 h-6' : 'w-5 h-5'} />
      </div>
    )}
    <div className="min-w-0">
      <p className={cn('font-display font-bold text-slate-900 leading-tight', emphasis ? 'text-4xl sm:text-5xl' : 'text-2xl')}>
        {value}
      </p>
      <p className={cn('font-sans font-semibold text-slate-500 leading-snug', emphasis ? 'text-sm mt-1' : 'text-[11px]')}>
        {label}
      </p>
    </div>
  </Card>
);

export default StatTile;
