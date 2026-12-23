'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Backpack,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  Castle,
  Swords,
  X,
} from 'lucide-react';
import {
  Armor,
  Coding,
  Heart,
  Learning,
  Mail,
  Mana,
  Movie,
  School,
  Code,
  Memory,
  Network,
  Tools,
} from './PixelIcons';
import Town from './Town';
import { useBuilding } from './Profile';
import { ExitVillage } from './Adventure';
import { useLanguage, LanguageSwitch } from '../language';
import { resumeFiles, useResumeDialog } from '../ResumeDialog';
import { useProfile, moxaTenureAt } from '../profile';
import { buildTools, platforms, protocols } from '../technologies';

function useAbilities() {
  const { t } = useLanguage();
  return [
    { title: t('程式語言', 'Languages'), icon: Code, tools: ['C', 'C++', 'Python'] },
    { title: t('通訊協定', 'Protocols'), icon: Network, tools: protocols },
    { title: t('嵌入式', 'Embedded'), icon: Memory, tools: [...platforms, 'ARM'] },
    { title: t('開發工具', 'Tools'), icon: Tools, tools: [...buildTools, 'PyTorch'] },
  ];
}

function MoxaTenure({ open }: { open: boolean }) {
  const { en } = useLanguage();
  const { moxaPeriod } = useProfile();
  const [tenure, setTenure] = useState(moxaPeriod);
  useEffect(() => {
    if (open) setTenure(moxaTenureAt(new Date(), en));
  }, [open, en]);
  return <span className="tenure">{tenure}</span>;
}

export default function Village() {
  const { t, en } = useLanguage();
  const { history } = useProfile();
  const abilities = useAbilities();
  const [open, setOpen] = useState(false);
  const [showStatusHint, setShowStatusHint] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { enter, dialog, building } = useBuilding(() => setOpen(true));
  const { showResume, resumeDialog } = useResumeDialog(true);
  const wasOpen = useRef(false);
  const status = useRef<HTMLElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const historyHeading = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (building) setOpen(false);
  }, [building]);
  useLayoutEffect(() => {
    if (!open) {
      setHistoryOpen(false);
      return;
    }
    const page = paper.current;
    if (!page) return;
    page.scrollTop = 0;
    // On short screens make room for the first entry and keep the toggle visible.
    if (historyOpen && page.clientHeight < 430) {
      historyHeading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [open, historyOpen]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'Escape') setOpen(false);
      if (e.key.toLowerCase() === 'b' && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey)
        setOpen((v) => !v);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    if (open) {
      setShowStatusHint(false);
      status.current?.focus({ preventScroll: true });
    } else if (wasOpen.current && !building)
      document.querySelector<HTMLButtonElement>('.pack')?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open, building]);
  return (
    <main id="village" lang={t('zh-Hant', 'en')} className={open ? 'expanded' : 'collapsed'}>
      <Town
        paused={open || !!building}
        showStatusHint={showStatusHint}
        enter={enter}
        showProfile={() => setOpen(true)}
        showResume={showResume}
      />
      <div
        className="veil"
        hidden={!open}
        onClick={(e) => {
          if (e.target === e.currentTarget || e.target === e.currentTarget.firstElementChild)
            setOpen(false);
        }}
      >
        <aside
          className="status-layout"
          ref={status}
          tabIndex={-1}
          id="status"
          role="dialog"
          aria-modal="true"
          aria-label={t('角色狀態', 'Character status')}
          onKeyDown={(event) => {
            if (event.key !== 'Tab') return;
            const controls = event.currentTarget.querySelectorAll<HTMLElement>('a[href],button');
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (
              event.shiftKey &&
              (event.target === first || event.target === event.currentTarget)
            ) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && event.target === last) {
              event.preventDefault();
              first.focus();
            }
          }}
        >
          <div className="notice">
            <div className="status-title">
              <Backpack />
              <span>{t('角色狀態', 'Status')}</span>
              <ExitVillage />
              <LanguageSwitch />
              <button
                className="close"
                aria-label={t('收起角色狀態', 'Close character status')}
                title={t('收起角色狀態 (Esc)', 'Close character status (Esc)')}
                onClick={() => setOpen(false)}
              >
                <X />
              </button>
            </div>
            <div className="paper" ref={paper}>
              <header>
                <div className="snapshot">
                  <img
                    src="/assets/profile.png"
                    alt={t('朱達道 Harry Ju 的照片', 'Photo of 朱達道 Harry Ju')}
                    width="1536"
                    height="1024"
                    srcSet="/assets/optimized/profile.webp 1x"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div>
                  <h1>Harry Ju</h1>
                  <div className="origin">朱達道 · {t('楓葉鎮', 'Maple Town')}</div>
                  <strong>{t('嵌入式機械工匠', 'Embedded artificer')}</strong>
                  <div
                    className="meters"
                    role="group"
                    aria-label={t('角色狀態', 'Character status')}
                  >
                    <div className="hp" title={t('生命值', 'Health')}>
                      <Heart />
                      <b>HP</b>
                      <i />
                      <span>100 / 100</span>
                    </div>
                    <div className="mp" title={t('魔力值', 'Mana')}>
                      <Mana />
                      <b>MP</b>
                      <i />
                      <span>80 / 80</span>
                    </div>
                  </div>
                </div>
              </header>
              <ul className="effects" aria-label={t('狀態效果', 'Status effects')}>
                <li>
                  <Learning />
                  {t('學習加速', 'Fast learner')}
                </li>
                <li lang="en">
                  <Coding />
                  Coding +1
                </li>
                <li>
                  <Movie />
                  {t('電影鑑賞中', 'Film buff')}
                </li>
              </ul>
              <div className="profile-heading" ref={historyHeading}>
                <h2>{t('冒險者檔案', 'Profile')}</h2>
                <button
                  type="button"
                  className="history-toggle"
                  aria-controls="history"
                  aria-expanded={historyOpen}
                  onClick={() => setHistoryOpen(!historyOpen)}
                >
                  {historyOpen ? t('收起冒險紀錄', 'Hide log') : t('展開冒險紀錄', 'Show log')}
                  <ChevronDown />
                </button>
              </div>
              <section
                className="credential job"
                aria-label={t('現職與年資', 'Current role and tenure')}
                hidden={historyOpen}
              >
                <span className="stat-label">
                  <Armor />
                  {t('職業', 'Role')}
                </span>
                <span>Moxa · {t('韌體工匠', 'Firmware engineer')}</span>
                <MoxaTenure open={open} />
              </section>
              <section
                className="credential"
                aria-label={t('師承', 'Education')}
                hidden={historyOpen}
              >
                <span className="stat-label">
                  <School />
                  {t('師承', 'Study')}
                </span>
                <span>
                  {t('中正大學 資工碩士', 'CCU, M.S. in CS')} <b>·</b>{' '}
                  {t('長庚大學 資工學士', 'CGU, B.S. in CS')}
                </span>
              </section>
              <section
                id="history"
                className="history"
                hidden={!historyOpen}
                aria-label={t('冒險紀錄', 'Adventure log')}
              >
                <dl>
                  {history.map(({ period, name, role, detail }) => (
                    <div key={name}>
                      <dt>{period}</dt>
                      <dd>
                        <strong>
                          {name} · {role}
                        </strong>
                        {detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
              <div className="credential contact">
                <span className="stat-label">
                  <Mail />
                  {t('信鴿', 'Mail')}
                </span>
                <a className="email" href="mailto:harryju3@gmail.com">
                  harryju3@gmail.com
                </a>
              </div>
              <p>
                {t(
                  '我在工坊裡打造工業通訊韌體。設備失去聯繫時，就和夥伴沿著封包的足跡，找出故障源。',
                  'I build industrial firmware. When a device goes quiet, my team and I follow the packets to find the fault.',
                )}
              </p>
              <section className="skills" aria-labelledby="skills-heading">
                <div className="profile-heading">
                  <h2 id="skills-heading">{t('已習得技能', 'Skills')}</h2>
                </div>
                <dl>
                  {abilities.map(({ title, icon: Icon, tools }) => (
                    <div key={title}>
                      <dt className="stat-label">
                        <Icon />
                        {title}
                      </dt>
                      <dd>{tools.join(' / ')}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          </div>
          <nav
            className="profile-actions"
            aria-label={t('技能、專案、文章與履歷', 'Skills, projects, articles and résumé')}
          >
            <a href="#skills" aria-haspopup="dialog">
              <Swords />
              {t('前往鍛造坊', 'Forge')}
              <ChevronRight className="chevron" />
            </a>
            <a href="#projects" aria-haspopup="dialog">
              <Castle />
              {t('前往冒險公會', 'Guild')}
              <ChevronRight className="chevron" />
            </a>
            <a href="#articles" aria-haspopup="dialog">
              <BookOpen />
              {t('前往藏書塔', 'Library')}
              <ChevronRight className="chevron" />
            </a>
            <a href={t(resumeFiles.zh, resumeFiles.en)} target="_blank" rel="noopener">
              <FileText />
              {t('預覽通行證', 'View pass')}
              <small>PDF</small>
            </a>
            <button type="button" onClick={showResume} aria-haspopup="dialog">
              <Download />
              {t('下載履歷', 'Download CV')}
              <small>PDF</small>
            </button>
          </nav>
        </aside>
      </div>
      {resumeDialog}
      {dialog}
    </main>
  );
}
