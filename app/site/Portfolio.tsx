'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Gamepad2, Menu, X } from 'lucide-react';
import { inView, MotionConfig, useReducedMotion } from 'motion/react';
import { BorderBeam } from 'border-beam';
import { useProfile } from '../profile';
import { LanguageSwitch, useLanguage } from '../language';
import { Academy, LatestArticles } from '../village/Academy';
import { articles, collections, collectionName, collectionPath } from '../village/articles';
import Hero, { Contact, Location } from './Hero';
import HomeLoader from './HomeLoader';
import { AnimatedNav, Chapter } from './interactions';
import Expertise from './Expertise';
import Projects from './Projects';

const sections = [
  ['about', '關於我', 'About'],
  ['experience', '學經歷', 'Experience'],
  ['skills', '技術專長', 'Skills'],
  ['projects', '專案作品', 'Projects'],
  ['articles', '文章', 'Articles'],
  ['contact', '聯絡我', 'Contact'],
];

function Header({ reading }: { reading: boolean }) {
  const { t } = useLanguage();
  const [active, setActive] = useState('about');
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (reading) return;
    const nodes = sections.map(([id]) => document.getElementById(id)!);
    function track() {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
      const section = nodes.filter(
        (node) => node.getBoundingClientRect().top <= window.innerHeight * 0.3,
      );
      setActive(atBottom ? 'contact' : (section.at(-1)?.id ?? 'about'));
    }
    track();
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    return () => {
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', track);
    };
  }, [reading]);

  return (
    <header
      className="site-header"
      data-open={open}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false);
          menu.current?.focus();
        }
      }}
    >
      <div className="site-width">
        <Location />
        <button
          ref={menu}
          className="menu-trigger"
          aria-expanded={open}
          aria-label={open ? t('收起導覽', 'Close menu') : t('展開導覽', 'Open menu')}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <AnimatedNav
          links={sections.map(([id, zh, en]) => [id, t(zh, en)])}
          current={reading ? 'articles' : active}
          onSelect={() => setOpen(false)}
        />
        <div className="header-actions">
          <LanguageSwitch />
          <BorderBeam
            className="mode-beam"
            colorVariant="ocean"
            theme="light"
            staticColors
            strength={1}
            duration={3.2}
            active={!mounted || !reduced}
            size="sm"
            borderRadius={32}
          >
            <a
              className="enter-rpg"
              href={t('/rpg', '/rpg?lang=en')}
              title={t('切換至 RPG 模式，探索楓葉鎮', 'Explore Maple Town in RPG mode')}
              aria-label={t('切換至 RPG 模式', 'Switch to RPG mode')}
            >
              <Gamepad2 /> {t('RPG 模式', 'RPG mode')} <ArrowUpRight />
            </a>
          </BorderBeam>
        </div>
      </div>
      <div className="scroll-progress" aria-hidden="true" />
    </header>
  );
}

function Background() {
  const { history } = useProfile();
  return (
    <>
      <section className="site-section split" id="experience">
        <div className="section-intro">
          <Chapter number="01" en="Experience">
            學經歷
          </Chapter>
          <div className="portrait">
            <img
              src="/assets/resume-profile.jpg"
              alt="朱達道 Harry Ju"
              width="100"
              height="100"
              loading="lazy"
            />
            <strong>朱達道 · Harry Ju</strong>
          </div>
        </div>
        <div className="timeline">
          {history.map(({ period, name, role, detail }) => (
            <article key={name}>
              <small>{period}</small>
              <div>
                <h3>{name}</h3>
                <span className="position-title">{role}</span>
                <p>{detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Expertise />
    </>
  );
}

export default function Portfolio() {
  const { t } = useLanguage();
  const [settled, setSettled] = useState(false);
  const onModuleSettled = useCallback(() => setSettled(true), []);
  const [hash, setHash] = useState('');
  const switchingTabs = useRef(false);
  const article = articles.find(({ slug }) => hash === '#articles/' + slug);
  const collection = collections.find((c) =>
    article ? article.collection === c.id : hash === collectionPath(c.id),
  );
  const reading = !!collection;

  // Replay only after scrolling back above an item, never on the way up.
  useEffect(() => {
    if (reading || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return inView(
      '.site-section :is(.chapter, .portrait, .timeline article, .skill-visual, .discipline, .project-tabs, .case, .latest-tools, .latest li), .site .get-in-touch',
      (element) => {
        element.setAttribute('data-entered', '');
        return ({ boundingClientRect }) => {
          if (boundingClientRect.top > 0) element.removeAttribute('data-entered');
        };
      },
    );
  }, [reading]);

  useEffect(() => {
    function sync() {
      setHash(window.location.hash);
    }
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // Hash links also work on a static host. Scroll after React swaps the index and reader.
  useLayoutEffect(() => {
    if (switchingTabs.current) {
      switchingTabs.current = false;
      return;
    }
    if (reading) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById('reader')?.focus({ preventScroll: true });
    } else if (hash) {
      document.getElementById(hash.slice(1).split('/')[0])?.scrollIntoView();
    }
  }, [hash, reading]);

  return (
    <MotionConfig reducedMotion="user">
      <HomeLoader settled={settled} />
      <div className="site">
        <a className="skip" href="#content">
          {t('跳至主要內容', 'Skip to content')}
        </a>
        <Header reading={reading} />
        <main id="content" className="site-width">
          {collection ? (
            <div id="reader" className="reader" tabIndex={-1}>
              {!article && <h1>{collectionName(collection, t)}</h1>}
              <Academy key={collection.id} collection={collection} article={article} />
            </div>
          ) : (
            <>
              <Hero onModuleSettled={onModuleSettled} />
              <Background />
              <Projects
                hash={hash}
                onSelect={(next) => {
                  switchingTabs.current = true;
                  window.history.replaceState(window.history.state, '', next);
                  setHash(next);
                }}
              />
              <section className="site-section" id="articles">
                <Chapter number="04" en="Writing">
                  最新文章
                </Chapter>
                <LatestArticles />
              </section>
              <Contact />
            </>
          )}
        </main>
        <footer className="site-width site-footer">
          <span>© {new Date().getFullYear()} Harry Ju</span>
          <a href="#about">
            {t('回到首頁', 'Back to top')} <ArrowUp />
          </a>
        </footer>
      </div>
    </MotionConfig>
  );
}
