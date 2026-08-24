import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from './cn';

const VARIANT_MAP = {
  success: { icon: CheckCircle2, classes: 'bg-statusSuccess/10 text-statusSuccess border-statusSuccess/30' },
  error: { icon: AlertCircle, classes: 'bg-statusDanger/10 text-statusDanger border-statusDanger/30' },
  info: { icon: Info, classes: 'bg-statusInfo/10 text-statusInfo border-statusInfo/30' },
};

// message: string | null/undefined — banner only renders when message is truthy.
// autoDismissMs: replicate the original call site's exact timeout, don't normalize across sites.
export const Banner = ({ variant = 'info', message, onDismiss, autoDismissMs, className }) => {
  useEffect(() => {
    if (!message || !autoDismissMs) return;
    const timer = setTimeout(() => onDismiss?.(), autoDismissMs);
    return () => clearTimeout(timer);
  }, [message, autoDismissMs, onDismiss]);

  const { icon: Icon, classes } = VARIANT_MAP[variant] || VARIANT_MAP.info;

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, height: 0, marginBottom: 0 }}
          animate={{ opacity: 1, height: 'auto', marginBottom: 12 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div
            className={cn(
              'p-3.5 rounded-2xl border text-xs flex items-center gap-2',
              classes,
              className
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="flex-1">{message}</span>
            {onDismiss && (
              <button onClick={onDismiss} className="opacity-70 hover:opacity-100 transition-opacity">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Banner;
