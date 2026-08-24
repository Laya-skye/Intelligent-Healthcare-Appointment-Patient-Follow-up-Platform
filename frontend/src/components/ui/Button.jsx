import React from 'react';
import { motion } from 'framer-motion';
import { cn } from './cn';
import { Spinner } from './Spinner';

const variantMap = {
  primary: 'bg-brand text-base-950 hover:bg-brand-glow shadow-md shadow-glow-primary font-bold',
  accent: 'bg-accent text-base-950 hover:brightness-110 shadow-md shadow-glow-accent font-bold',
  admin: 'bg-roleAdmin text-base-950 hover:brightness-110 shadow-md shadow-glow-admin font-bold',
  ghost: 'bg-white/5 text-ink-primary hover:bg-white/10 border border-glass-border',
  outline: 'bg-transparent text-ink-secondary border border-glass-border hover:bg-white/5 hover:text-ink-primary',
  destructive: 'bg-statusDanger/90 text-white hover:bg-statusDanger shadow-md shadow-statusDanger/20 font-bold',
};

const sizeMap = {
  sm: 'py-2 px-3.5 text-xs rounded-xl gap-1.5',
  md: 'py-2.5 px-4 text-xs sm:text-sm rounded-xl gap-2',
  lg: 'py-3 px-6 text-sm rounded-2xl gap-2',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  type = 'button',
  ...rest
}) => {
  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      whileHover={!disabled && !loading ? { scale: 1.02 } : undefined}
      whileTap={!disabled && !loading ? { scale: 0.98 } : undefined}
      className={cn(
        'inline-flex items-center justify-center transition-all disabled:opacity-50 disabled:pointer-events-none',
        variantMap[variant],
        sizeMap[size],
        className
      )}
      {...rest}
    >
      {loading && <Spinner size="xs" className="mr-1.5" />}
      {children}
    </motion.button>
  );
};

export default Button;
