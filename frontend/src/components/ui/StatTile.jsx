import React from 'react';
import { GlassCard } from './GlassCard';
import { cn } from './cn';

const TONE_ICON_CLASSES = {
  brand: 'bg-brand/10 text-brand',
  accent: 'bg-accent/10 text-accent',
  success: 'bg-statusSuccess/10 text-statusSuccess',
  warning: 'bg-statusWarning/10 text-statusWarning',
  danger: 'bg-statusDanger/10 text-statusDanger',
  admin: 'bg-roleAdmin/10 text-roleAdmin',
};

export const StatTile = ({ icon: Icon, label, value, tone = 'brand', hoverable = true, emphasis = false, className }) => (
  <GlassCard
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
      <p className={cn('font-display font-bold text-ink-primary leading-tight', emphasis ? 'text-4xl sm:text-5xl' : 'text-2xl')}>
        {value}
      </p>
      <p className={cn('font-sans font-semibold text-ink-muted leading-snug', emphasis ? 'text-sm mt-1' : 'text-[11px]')}>
        {label}
      </p>
    </div>
  </GlassCard>
);

export default StatTile;
