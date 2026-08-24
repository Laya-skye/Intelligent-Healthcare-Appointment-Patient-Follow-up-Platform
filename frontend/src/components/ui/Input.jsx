import React from 'react';
import { cn } from './cn';

const fieldClasses =
  'block w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-glass-border bg-white/5 text-ink-primary placeholder:text-ink-disabled focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand transition-colors';

export const Input = ({ label, error, icon: Icon, as = 'input', className, id, ...rest }) => {
  const Comp = as;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-bold text-ink-secondary">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-muted">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <Comp
          id={id}
          className={cn(fieldClasses, Icon && 'pl-10', className)}
          {...rest}
        />
      </div>
      {error && <p className="text-[11px] text-statusDanger font-semibold">{error}</p>}
    </div>
  );
};

export default Input;
