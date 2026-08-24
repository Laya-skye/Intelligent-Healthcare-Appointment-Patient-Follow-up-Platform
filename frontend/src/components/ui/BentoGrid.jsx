import React from 'react';
import { cn } from './cn';

// Static map, not interpolated, so Tailwind's JIT scanner can see the literal classes.
const COLS = { 4: 'lg:grid-cols-4', 6: 'lg:grid-cols-6' };

export const BentoGrid = ({ cols = 4, className, children }) => (
  <div className={cn('grid grid-cols-2 sm:grid-cols-4 gap-4', COLS[cols], className)}>
    {children}
  </div>
);

export default BentoGrid;
