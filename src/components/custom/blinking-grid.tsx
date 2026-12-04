import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

export interface BlinkingGridProps {
  className?: string;
  cellSize?: number;
  seed?: number;
  variant?: 'neutral' | 'blue' | 'emerald';
  maskClassName?: string;
}

// A painted grid plus a small, staggered set of opacity-only pixels.
const PATTERN_SETS = [
  [[2, 1], [8, 2], [15, 1], [20, 3], [4, 4], [11, 5], [18, 6], [1, 7], [7, 8], [14, 9], [21, 7], [5, 11], [12, 12], [19, 11]],
  [[3, 2], [10, 1], [17, 2], [6, 3], [13, 4], [21, 4], [2, 6], [9, 7], [16, 7], [4, 9], [12, 10], [18, 11], [7, 13], [15, 13]],
  [[1, 1], [6, 2], [12, 1], [19, 2], [4, 3], [15, 4], [22, 5], [8, 6], [2, 8], [14, 7], [20, 9], [5, 10], [11, 12], [17, 12]],
  [[2, 0], [8, 1], [16, 2], [5, 3], [12, 4], [21, 3], [1, 5], [9, 6], [17, 6], [4, 8], [14, 9], [20, 10], [7, 12], [13, 13]],
];

export default function BlinkingGrid({ className, cellSize = 14, seed = 0, variant = 'neutral', maskClassName }: BlinkingGridProps) {
  const squares = PATTERN_SETS[Math.abs(seed) % PATTERN_SETS.length];
  const colors = {
    neutral: '[--grid-line:color-mix(in_srgb,var(--foreground)_4%,transparent)] [--grid-cell:color-mix(in_srgb,var(--foreground)_20%,transparent)]',
    blue: '[--grid-line:color-mix(in_srgb,#60a5fa_12%,transparent)] [--grid-cell:color-mix(in_srgb,#60a5fa_40%,transparent)]',
    emerald: '[--grid-line:color-mix(in_srgb,#34d399_12%,transparent)] [--grid-cell:color-mix(in_srgb,#34d399_35%,transparent)]',
  }[variant];
  return <div aria-hidden="true" data-motion-scene className={cn('pixel-grid pointer-events-none absolute inset-0 overflow-hidden', colors, className)}>
    <div className={cn('absolute inset-0', maskClassName || '[mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_50%,transparent_100%)]')}
      style={{ backgroundImage: 'linear-gradient(to right,var(--grid-line) 1px,transparent 1px),linear-gradient(to bottom,var(--grid-line) 1px,transparent 1px)', backgroundSize: `${cellSize}px ${cellSize}px` }}>
      {squares.slice(0, 10).map(([x, y], index) => <span key={index} className="pricing-pixel absolute" style={{
        left: x * cellSize + 1, top: y * cellSize + 1, width: cellSize - 1, height: cellSize - 1,
        backgroundColor: 'var(--grid-cell)', animationDelay: `${index * -.65 - seed}s`,
      } as CSSProperties} />)}
    </div>
    <div className="absolute inset-0 noise opacity-18 pointer-events-none" />
  </div>;
}
