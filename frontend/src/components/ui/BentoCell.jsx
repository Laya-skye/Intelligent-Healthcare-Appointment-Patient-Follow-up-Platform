import React from 'react';
import { cn } from './cn';

// Grid-placement-only wrapper — no visual styling of its own.
const SPAN = {
  1: 'col-span-2 sm:col-span-1',
  2: 'col-span-2',
  4: 'col-span-2 sm:col-span-4',
};
const ROW_SPAN = { 1: '', 2: 'row-span-2' };

export const BentoCell = ({ span = 1, rowSpan = 1, className, children }) => (
  <div className={cn(SPAN[span], ROW_SPAN[rowSpan], 'h-full', className)}>{children}</div>
);

export default BentoCell;
