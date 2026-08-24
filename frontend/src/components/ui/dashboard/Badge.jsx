import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { cn } from '../cn';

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
  high: { label: 'High Urgency', icon: AlertCircle, tone: 'danger', pulse: true },
  medium: { label: 'Medium Urgency', icon: AlertTriangle, tone: 'warning' },
  low: { label: 'Low Urgency', icon: CheckCircle2, tone: 'success' },
  unknown: { label: 'Standard', icon: HelpCircle, tone: 'muted' },
};

const STATUS_MAP = {
  booked: { label: 'Confirmed', icon: CheckCircle2, tone: 'success' },
  completed: { label: 'Completed', icon: CheckCircle2, tone: 'info' },
  cancelled: { label: 'Cancelled', icon: XCircle, tone: 'danger' },
};

// Written as full static class strings (not template-interpolated) so Tailwind's
// JIT content scanner can detect and generate them.
const TONE_CLASSES = {
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
  muted: 'bg-slate-100 text-slate-500 border-slate-200',
};

const toneClasses = (tone) => TONE_CLASSES[tone] || TONE_CLASSES.muted;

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
