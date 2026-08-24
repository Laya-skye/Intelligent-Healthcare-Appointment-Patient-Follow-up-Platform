import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from './cn';

const sizeMap = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-10 h-10',
};

export const Spinner = ({ size = 'md', className }) => (
  <Loader2 className={cn(sizeMap[size], 'animate-spin', className)} />
);

export default Spinner;
