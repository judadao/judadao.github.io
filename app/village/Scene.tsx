'use client';
import { useEffect, useRef } from 'react';
import type { Room } from './models';

export default function Scene({ room }: { room: Room }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let cancelled = false,
      dispose: (() => void) | undefined;
    if (typeof WebGL2RenderingContext !== 'undefined') {
      import('./renderer')
        .then(({ start }) => {
          if (!cancelled) dispose = start(canvas, room);
        })
        .catch((error) => {
          console.warn('3D rendering unavailable', error);
          canvas.hidden = true;
        });
    } else canvas.hidden = true;
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [room]);
  return <canvas className="stage" ref={ref} aria-hidden="true" />;
}
