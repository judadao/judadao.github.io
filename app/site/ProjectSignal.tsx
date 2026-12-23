import { useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

// Paths follow the contacts and wires in each original cover's pixel coordinates.
const covers = {
  chip: {
    viewBox: '0 0 1216 768',
    paths: [
      'M276 246 L539 473 Q553 484 574 478 L1008 321',
      'M1010 308 L709 117 Q696 109 678 115 L289 232',
      'M234 318 L198 331 L198 356 L130 378',
      'M282 370 L241 383 L241 414 L162 436',
      'M484 526 L434 545 L434 576 L351 601',
      'M701 525 L748 556 L748 586 L796 626',
      'M855 462 L898 491 L898 522 L953 558',
      'M1002 405 L1046 432 L1046 463 L1118 507',
    ],
  },
  network: {
    viewBox: '0 0 1280 800',
    paths: [
      'M388 247 L541 341',
      'M752 413 L949 432',
      'M996 481 L795 615',
      'M615 642 L348 547',
      'M295 431 L321 267',
      'M430 200 L706 171',
      'M857 215 L992 373',
      'M778 206 L705 310',
      'M523 441 L384 486',
      'M662 493 L681 572',
    ],
  },
};

export default function ProjectSignal({ type }: { type: keyof typeof covers }) {
  const ref = useRef<SVGSVGElement>(null);
  const visible = useInView(ref);
  const reduced = useReducedMotion();
  const { viewBox, paths } = covers[type];
  return (
    <svg
      ref={ref}
      className="project-signal"
      data-type={type}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      strokeLinecap="round"
    >
      {visible &&
        !reduced &&
        paths.map((d, i) => (
          <g key={d} style={{ animationDelay: (i - paths.length) * 0.65 + 's' }}>
            <path d={d} pathLength="100" className="pulse-trail" />
            <path d={d} pathLength="100" className="pulse-tip" />
          </g>
        ))}
    </svg>
  );
}
