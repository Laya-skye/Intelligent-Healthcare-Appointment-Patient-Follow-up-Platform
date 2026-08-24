import React from 'react';
import { motion } from 'framer-motion';
import { cn } from './cn';

export const EmptyState = ({ icon: Icon, title, description, action, className }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className={cn(
      'text-center py-16 px-8 rounded-2xl border border-glass-border bg-glass-surface backdrop-blur-xl',
      className
    )}
  >
    {Icon && (
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/5 flex items-center justify-center">
        <Icon className="w-7 h-7 text-ink-muted" />
      </div>
    )}
    {title && <h3 className="text-sm font-extrabold text-ink-primary mb-1.5">{title}</h3>}
    {description && <p className="text-xs text-ink-muted max-w-sm mx-auto leading-relaxed">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </motion.div>
);

export default EmptyState;
