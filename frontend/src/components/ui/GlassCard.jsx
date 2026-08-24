import React from 'react';
import { motion } from 'framer-motion';
import { cn } from './cn';
import { useTiltEffect } from '../../hooks/useTiltEffect';

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const GlassCard = ({
  children,
  className,
  padding = 'md',
  hoverable = false,
  strong = false,
  as: Comp = 'div',
  ...rest
}) => {
  const tilt = useTiltEffect({ max: 6, scale: 1.015 });
  const MotionComp = motion(Comp);

  const base = cn(
    'rounded-2xl border backdrop-blur-xl shadow-glass',
    strong ? 'bg-glass-surfaceStrong' : 'bg-glass-surface',
    'border-glass-border',
    hoverable && 'transition-colors duration-300 hover:border-glass-borderHover hover:bg-glass-surfaceHover cursor-pointer',
    paddingMap[padding],
    className
  );

  if (!hoverable) {
    return (
      <Comp className={base} {...rest}>
        {children}
      </Comp>
    );
  }

  return (
    <MotionComp
      className={base}
      style={{ ...tilt.style, transformPerspective: 800 }}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      whileHover={tilt.whileHover}
      {...rest}
    >
      {children}
    </MotionComp>
  );
};

export default GlassCard;
