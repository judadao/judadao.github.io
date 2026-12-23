'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Backpack,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  ScrollText,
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
import { history, moxaPeriod, moxaTenureAt, protocols } from '../profile';

const abilities = [
  { title: '程式語言', icon: Code, tools: ['C', 'C++', 'Python'] },
  { title: '通訊協定', icon: Network, tools: protocols },
  { title: '嵌入式', icon: Memory, tools: ['Linux', 'Zephyr', 'FreeRTOS', 'ARM'] },
  { title: '開發工具', icon: Tools, tools: ['Docker', 'CI/CD', 'PyTorch'] },
];

function MoxaTenure({ open }: { open: boolean }) {
  const [tenure, setTenure] = useState(moxaPeriod);
  useEffect(() => {
    if (open) setTenure(moxaTenureAt(new Date()));
  }, [open]);
  return <span className="tenure">{tenure}</span>;
}

export default function Village() {
  const [open, setOpen] = useState(false);
  const [showStatusHint, setShowStatusHint] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { enter, dialog, building } = useBuilding(() => setOpen(true));
  const resume = useRef<HTMLDialogElement>(null);
  const wasOpen = useRef(false);
  function showResume() {
    resume.current?.showModal();
    resume.current?.querySelector<HTMLButtonElement>('.prompt-paper button')?.focus();
  }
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
    <main id="village" lang="zh-Hant" className={open ? 'expanded' : 'collapsed'}>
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
          aria-label="角色狀態"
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
              <span>角色狀態</span>
              <ExitVillage />
              <button
                className="close"
                aria-label="收起角色狀態"
                title="收起角色狀態 (Esc)"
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
                    alt="朱達道 Harry Ju 的照片"
                    width="1536"
                    height="1024"
                    fetchPriority="high"
                  />
                </div>
                <div>
                  <h1>Harry Ju</h1>
                  <div className="origin">朱達道 · 楓葉鎮</div>
                  <strong>嵌入式機械工匠</strong>
                  <div className="meters" role="group" aria-label="角色狀態">
                    <div className="hp" title="生命值">
                      <Heart />
                      <b>HP</b>
                      <i />
                      <span>100 / 100</span>
                    </div>
                    <div className="mp" title="魔力值">
                      <Mana />
                      <b>MP</b>
                      <i />
                      <span>80 / 80</span>
                    </div>
                  </div>
                </div>
              </header>
              <ul className="effects" aria-label="狀態效果">
                <li>
                  <Learning />
                  學習加速
                </li>
                <li lang="en">
                  <Coding />
                  Coding +1
                </li>
                <li>
                  <Movie />
                  電影鑑賞中
                </li>
              </ul>
              <div className="profile-heading" ref={historyHeading}>
                <h2>冒險者檔案</h2>
                <button
                  type="button"
                  className="history-toggle"
                  aria-controls="history"
                  aria-expanded={historyOpen}
                  onClick={() => setHistoryOpen(!historyOpen)}
                >
                  {historyOpen ? '收起冒險紀錄' : '展開冒險紀錄'}
                  <ChevronDown />
                </button>
              </div>
              <section className="credential job" aria-label="現職與年資" hidden={historyOpen}>
                <span className="stat-label">
                  <Armor />
                  職業
                </span>
                <span>Moxa · 韌體工匠</span>
                <MoxaTenure open={open} />
              </section>
              <section className="credential" aria-label="師承" hidden={historyOpen}>
                <span className="stat-label">
                  <School />
                  師承
                </span>
                <span>
                  中正大學 資工碩士 <b>·</b> 長庚大學 資工學士
                </span>
              </section>
              <section id="history" className="history" hidden={!historyOpen} aria-label="冒險紀錄">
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
                  信鴿
                </span>
                <a className="email" href="mailto:harryju3@gmail.com">
                  harryju3@gmail.com
                </a>
              </div>
              <p>
                我在工坊裡打造工業通訊韌體。設備失去聯繫時，就和夥伴沿著封包的足跡，找出故障源。
              </p>
              <section className="skills" aria-labelledby="skills-heading">
                <div className="profile-heading">
                  <h2 id="skills-heading">已習得技能</h2>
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
          <nav className="profile-actions" aria-label="技能、專案、文章與履歷">
            <a href="#skills" aria-haspopup="dialog">
              <Swords />
              前往鍛造坊
              <ChevronRight className="chevron" />
            </a>
            <a href="#projects" aria-haspopup="dialog">
              <Castle />
              前往冒險公會
              <ChevronRight className="chevron" />
            </a>
            <a href="#articles" aria-haspopup="dialog">
              <BookOpen />
              前往藏書塔
              <ChevronRight className="chevron" />
            </a>
            <a href="/assets/English_CV.pdf" target="_blank" rel="noopener">
              <FileText />
              預覽通行證
              <small>PDF</small>
            </a>
            <button type="button" onClick={showResume} aria-haspopup="dialog">
              <Download />
              下載履歷
              <small>PDF</small>
            </button>
          </nav>
        </aside>
      </div>
      <dialog
        className="resume-prompt"
        ref={resume}
        aria-labelledby="resume-title"
        aria-describedby="resume-description"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="status-title">
          <ScrollText />
          旅人通行證
          <button className="close" aria-label="關閉" onClick={() => resume.current?.close()}>
            <X />
          </button>
        </div>
        <div className="prompt-paper">
          <h2 id="resume-title">是否下載履歷？</h2>
          <p id="resume-description">朱達道 Harry Ju · 英文履歷 PDF</p>
          <div>
            <button onClick={() => resume.current?.close()}>取消</button>
            <a
              href="/assets/English_CV.pdf"
              download="Harry_Ju_Resume.pdf"
              onClick={() => resume.current?.close()}
            >
              <Download />
              確認下載
            </a>
          </div>
        </div>
      </dialog>
      {dialog}
    </main>
  );
}
