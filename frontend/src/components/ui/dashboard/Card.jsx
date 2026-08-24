import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../cn';

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

// Light "clinical" card: opaque white surface, hairline border, soft shadow —
// no glassmorphism/blur (see components/ui/GlassCard.jsx for the dark landing/login variant).
export const Card = ({
  children,
  className,
  padding = 'md',
  hoverable = false,
  strong = false,
  as: Comp = 'div',
  ...rest
}) => {
  const base = cn(
    'rounded-2xl border bg-white border-slate-200 shadow-sm',
    strong && 'shadow-md',
    hoverable && 'transition-all duration-200 hover:shadow-md hover:border-slate-300 cursor-pointer',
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

  const MotionComp = motion(Comp);
  return (
    <MotionComp className={base} whileHover={{ y: -2 }} transition={{ duration: 0.15 }} {...rest}>
      {children}
    </MotionComp>
  );
};

export default Card;
