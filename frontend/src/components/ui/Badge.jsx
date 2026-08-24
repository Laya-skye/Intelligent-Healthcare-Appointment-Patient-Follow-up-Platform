import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { cn } from './cn';

const sizeClasses = {
  sm: 'px-2 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
  lg: 'px-3 py-1.5 text-sm gap-1.5',
};

const iconSizes = {
  sm: 'w-3 h-3',
  md: 'w-3.5 h-3.5',
  lg: 'w-4 h-4',
};

const URGENCY_MAP = {
  high: { label: 'High Urgency', icon: AlertCircle, tone: 'statusDanger', pulse: true },
  medium: { label: 'Medium Urgency', icon: AlertTriangle, tone: 'statusWarning' },
  low: { label: 'Low Urgency', icon: CheckCircle2, tone: 'statusSuccess' },
  unknown: { label: 'Standard', icon: HelpCircle, tone: 'ink-muted' },
};

const STATUS_MAP = {
  booked: { label: 'Confirmed', icon: CheckCircle2, tone: 'statusSuccess' },
  completed: { label: 'Completed', icon: CheckCircle2, tone: 'statusInfo' },
  cancelled: { label: 'Cancelled', icon: XCircle, tone: 'statusDanger' },
};

// Written as full static class strings (not template-interpolated) so Tailwind's
// JIT content scanner can detect and generate them.
const TONE_CLASSES = {
  statusDanger: 'bg-statusDanger/10 text-statusDanger border-statusDanger/30',
  statusWarning: 'bg-statusWarning/10 text-statusWarning border-statusWarning/30',
  statusSuccess: 'bg-statusSuccess/10 text-statusSuccess border-statusSuccess/30',
  statusInfo: 'bg-statusInfo/10 text-statusInfo border-statusInfo/30',
  'ink-muted': 'bg-white/5 text-ink-muted border-glass-border',
};

const toneClasses = (tone) => TONE_CLASSES[tone] || TONE_CLASSES['ink-muted'];

export const Badge = ({ type = 'status', value, showIcon = true, size = 'md', className }) => {
  const map = type === 'urgency' ? URGENCY_MAP : STATUS_MAP;
  const key = (value || (type === 'urgency' ? 'unknown' : 'booked')).toLowerCase();
  const entry = map[key] || (type === 'urgency' ? URGENCY_MAP.unknown : STATUS_MAP.booked);
  const Icon = entry.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-bold',
        sizeClasses[size],
        toneClasses(entry.tone),
        className
      )}
    >
      {showIcon && <Icon className={cn(iconSizes[size], entry.pulse && 'animate-pulse')} />}
      <span>{entry.label}</span>
    </span>
  );
};

export default Badge;
