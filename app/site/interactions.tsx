'use client';

import { useLanguage } from '../language';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';

// Local, CSS-based adaptations of the four registry components listed in THIRD_PARTY.md.
export function BlurText({ text }: { text: string }) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <span aria-label={text}>
      {text.split(' ').map((word, i) => (
        <motion.span
          key={word}
          aria-hidden="true"
          className="word"
          initial={false}
          animate={
            mounted && reduced
              ? {}
              : {
                  filter: ['blur(5px)', 'blur(1px)', 'blur(0px)'],
                  opacity: [0.45, 0.9, 1],
                  y: [10, -1, 0],
                }
          }
          transition={{ duration: 0.42, delay: i * 0.07, ease: [0.33, 1, 0.68, 1] }}
        >
          {i > 0 && ' '}
          {word}
        </motion.span>
      ))}
    </span>
  );
}

// Motion Primitives' Animated Background, with keyboard and scroll tracking.
export function AnimatedNav({
  links,
  current,
  onSelect,
}: {
  links: string[][];
  current: string;
  onSelect: () => void;
}) {
  const { t } = useLanguage();
  const id = useId();
  const [hover, setHover] = useState('');
  return (
    <nav
      aria-label={t('主要導覽', 'Main navigation')}
      onMouseLeave={() => setHover('')}
      onBlur={() => setHover('')}
    >
      {links.map(([section, name]) => (
        <a
          key={section}
          href={'#' + section}
          aria-current={section === current ? 'location' : undefined}
          onClick={onSelect}
          onMouseEnter={() => setHover(section)}
          onFocus={() => setHover(section)}
        >
          {name}
          {(hover || current) === section && (
            <motion.span
              className="nav-indicator"
              layoutId={id}
              transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
            />
          )}
        </a>
      ))}
    </nav>
  );
}

// Aceternity Card Spotlight. The mask follows the pointer without a WebGL canvas.
export function CardSpotlight({
  children,
  cover,
  preview,
  fromRight,
  order,
}: {
  children: ReactNode;
  cover: string;
  preview: string;
  fromRight: boolean;
  order: number;
}) {
  const reduced = useReducedMotion();
  const card = useRef<HTMLSpanElement>(null);
  // Start the lead cover earlier, then load each smaller card as it approaches.
  const near = useInView(card, {
    once: true,
    margin: order === 0 ? '1200px 0px' : '750px 0px',
  });
  const transition = {
    duration: reduced ? 0 : 0.56,
    delay: reduced ? 0 : order * 0.065,
    ease: [0.22, 0.78, 0.18, 1] as const,
  };
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const maskImage = useMotionTemplate`radial-gradient(220px circle at ${x}px ${y}px, white, transparent 85%)`;
  return (
    <span
      ref={card}
      className="card-spotlight"
      aria-hidden="true"
      onPointerMove={(e) => {
        if (reduced || e.pointerType === 'touch') return;
        const bounds = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - bounds.left);
        y.set(e.clientY - bounds.top);
      }}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={cover}
          className="case-media"
          initial={{ clipPath: fromRight ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          exit={{ opacity: 0.45 }}
          transition={transition}
        >
          <span className="case-art" style={{ backgroundImage: `url(${preview})` }}>
            {near && children}
          </span>
        </motion.span>
      </AnimatePresence>
      <motion.span className="shine" style={{ maskImage }} />
    </span>
  );
}

// Cult UI Direction Aware Tabs. Keep the category and content in the same history entry.
export function DirectionAwareTabs({
  labels,
  selected,
  onSelect,
  children,
}: {
  labels: string[];
  selected: number;
  onSelect: (index: number) => void;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const id = useId();
  return (
    <>
      <div role="group" className="project-tabs" aria-label={t('專案分類', 'Project categories')}>
        {labels.map((label, index) => (
          <button
            key={label}
            aria-pressed={index === selected}
            onClick={() => {
              if (index === selected) return;
              onSelect(index);
            }}
          >
            {index === selected && (
              <motion.span
                layoutId={id}
                transition={{ type: 'spring', bounce: 0.19, duration: 0.4 }}
              />
            )}
            {label}
          </button>
        ))}
      </div>
      <div className="project-deck">
        <div className="project-grid">{children}</div>
      </div>
    </>
  );
}

export function Chapter({
  number,
  en,
  children,
}: {
  number: string;
  en: string;
  children: ReactNode;
}) {
  const { t, en: isEnglish } = useLanguage();
  return (
    <h2 className="chapter">
      <small lang="en">
        <span aria-hidden="true">{number}</span> {t(en, '')}
      </small>
      <span className="chapter-title">
        {isEnglish ? (en === 'Writing' ? 'Latest articles' : en) : children}
      </span>
    </h2>
  );
}
