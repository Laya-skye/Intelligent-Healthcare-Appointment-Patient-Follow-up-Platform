import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../cn';
import { Spinner } from '../Spinner';

const variantMap = {
  primary: 'bg-teal-600 text-white hover:bg-teal-700 shadow-sm font-bold',
  accent: 'bg-sky-600 text-white hover:bg-sky-700 shadow-sm font-bold',
  admin: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm font-bold',
  ghost: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
  outline: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
  destructive: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm font-bold',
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
