import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

export interface BarsPreviewProps {
  decreaseFromLeft?: boolean;
  className?: string;
  numBars?: number;
}

/** CSS gradients preserve the stepped backdrop without a full-screen WebGL context. */
export function BarsPreview({ decreaseFromLeft = false, className, numBars }: BarsPreviewProps = {}) {
  const count = Math.max(2, Math.min(32, Math.round(numBars ?? 22)));
  return (
    <div
      aria-hidden="true"
      data-motion-scene
      className={cn('hero-bars', !numBars && 'hero-bars-responsive', className)}
      style={{ '--bar-count': count, flexDirection: decreaseFromLeft ? 'row-reverse' : 'row' } as CSSProperties}
    >
      {Array.from({ length: count }, (_, index) => (
        <span key={index} style={{ '--bar-index': index } as CSSProperties} />
      ))}
    </div>
  );
}
