'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Backpack,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  FolderOpen,
  SquareTerminal,
  X,
} from 'lucide-react';
import { Armor, Coding, Heart, Learning, Mail, Mana, Movie, School } from './PixelIcons';
import Scene from './Scene';
import { abilities, moxaPeriod, moxaStart, useBuilding } from './Profile';

function moxaTenureAt(date: Date) {
  const parts = new Intl.DateTimeFormat('zh-TW', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(date);
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const total = (year - moxaStart.year) * 12 + month - moxaStart.month;
  const years = Math.floor(total / 12);
  const months = total % 12;
  return (
    [years && `${years} 年`, months && `${months} 個月`].filter(Boolean).join(' ') || '未滿 1 個月'
  );
}

function MoxaTenure({ open }: { open: boolean }) {
  const [tenure, setTenure] = useState(moxaPeriod);
  useEffect(() => {
    if (open) setTenure(moxaTenureAt(new Date()));
  }, [open]);
  return <span className="tenure">{tenure}</span>;
}

function confirmResume(event: React.MouseEvent<HTMLAnchorElement>) {
  if (!window.confirm('是否下載履歷 PDF？')) event.preventDefault();
}

export default function Village() {
  const [open, setOpen] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { enter, dialog, building } = useBuilding(() => setOpen(true));
  const bag = useRef<HTMLButtonElement>(null);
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
    if (!building) (open ? status : bag).current?.focus({ preventScroll: true });
    return () => window.removeEventListener('keydown', key);
  }, [open, building]);
  return (
    <main id="village" lang="zh-Hant" className={open ? 'expanded' : 'collapsed'}>
      <Scene room="village" />
      <nav className="street" aria-label="履歷導覽" aria-hidden={open} inert={open}>
        <button
          className="shop school"
          onClick={() => enter('academy')}
          aria-haspopup="dialog"
          title="生活動態與技術文章"
        >
          <span className="sign">
            <BookOpen />
            <span>
              閱讀文章<small>技術研究</small>
            </span>
          </span>
        </button>
        <button className="shop weapons" onClick={() => enter('armory')} aria-haspopup="dialog">
          <span className="sign">
            <SquareTerminal />
            <span>
              查看技能<small>Skills</small>
            </span>
          </span>
        </button>
        <button className="shop hall" onClick={() => enter('guild')} aria-haspopup="dialog">
          <span className="sign">
            <FolderOpen />
            <span>
              瀏覽專案<small>Projects</small>
            </span>
          </span>
        </button>
        <div className="shop gate">
          <a
            className="sign"
            href="/assets/English_CV.pdf"
            download="Harry_Ju_Resume.pdf"
            onClick={confirmResume}
          >
            <Download />
            <span>
              下載履歷<small>PDF</small>
            </span>
          </a>
          <a className="preview" href="/assets/English_CV.pdf" target="_blank" rel="noopener">
            <FileText />
            預覽履歷
          </a>
        </div>
      </nav>
      <div className="bag-area" hidden={open}>
        <button
          className="sign pack"
          ref={bag}
          aria-expanded={open}
          aria-controls="status"
          aria-keyshortcuts="B"
          onClick={() => setOpen(true)}
        >
          <Backpack />
          <span>
            個人資料<small>Status</small>
          </span>
        </button>
        <span className="hint" role="status">
          點擊「個人資料」或按 <kbd>B</kbd> 重新開啟
        </span>
      </div>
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
          aria-label="個人狀態"
        >
          <div className="notice">
            <div className="status-title">
              <Backpack />
              <span>個人狀態</span>
              <small>STATUS</small>
              <button
                className="close"
                aria-label="收起個人狀態"
                title="收起個人狀態 (Esc)"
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
                    alt="Harry Ju profile photo"
                    width="1536"
                    height="1024"
                    fetchPriority="high"
                  />
                </div>
                <div>
                  <h1>Harry Ju</h1>
                  <div className="origin">Ju Ta Tao · Taiwan</div>
                  <strong>Embedded Software Engineer</strong>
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
                  大量學習精進中
                </li>
                <li lang="en">
                  <Coding />
                  coding...
                </li>
                <li>
                  <Movie />
                  複習蜘蛛人新宇宙中
                </li>
              </ul>
              <div className="profile-heading" ref={historyHeading}>
                <h2>個人簡介</h2>
                <button
                  type="button"
                  className="history-toggle"
                  aria-controls="history"
                  aria-expanded={historyOpen}
                  onClick={() => setHistoryOpen(!historyOpen)}
                >
                  {historyOpen ? '收起學經歷' : '展開學經歷'}
                  <ChevronDown />
                </button>
              </div>
              <section className="credential job" aria-label="現職與年資" hidden={historyOpen}>
                <span className="stat-label"><Armor />職業</span>
                <span>Moxa · 嵌入式韌體開發</span>
                <MoxaTenure open={open} />
              </section>
              <section className="credential" aria-label="學歷" hidden={historyOpen}>
                <span className="stat-label"><School />學歷</span>
                <span>
                  中正大學 資工碩士 <b>·</b> 長庚大學 資工學士
                </span>
              </section>
              <section id="history" className="history" hidden={!historyOpen} aria-label="學經歷">
                <dl>
                  <div>
                    <dt>{moxaPeriod}</dt>
                    <dd>
                      <strong>Moxa Inc. · Software Engineer R&amp;D</strong>
                      負責嵌入式產品的通訊模組，與產品、QA 和前端團隊一起排查客戶現場的問題。
                    </dd>
                  </div>
                  <div>
                    <dt>2019.07 – 09</dt>
                    <dd>
                      <strong>中央研究院 · 實習生</strong>開發語音辨識網頁應用程式。
                    </dd>
                  </div>
                  <div>
                    <dt>2020 – 2022</dt>
                    <dd>
                      <strong>國立中正大學 · 資訊工程碩士</strong>以 PyTorch 研究低資源語音辨識。
                    </dd>
                  </div>
                  <div>
                    <dt>2015 – 2020</dt>
                    <dd>
                      <strong>長庚大學 · 資訊工程學士</strong>實作 ARM 嵌入式系統和語音辨識專案。
                    </dd>
                  </div>
                </dl>
              </section>
              <div className="credential contact">
                <span className="stat-label"><Mail />信箱</span>
                <a className="email" href="mailto:harryju3@gmail.com">
                  harryju3@gmail.com
                </a>
              </div>
              <p>
                我負責工業通訊協定與模組開發，喜歡和不同團隊一起追查問題，讓設備在有限的硬體資源下穩定運作。
              </p>
              <section className="skills" aria-labelledby="skills-heading">
                <div className="profile-heading">
                  <h2 id="skills-heading">技術專長</h2>
                </div>
                <dl>
                  {abilities.map(({ title, icon: Icon, tools }) => (
                    <div key={title}>
                      <dt className="stat-label"><Icon />{title}</dt>
                      <dd>{tools.join(' / ')}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          </div>
          <nav className="profile-actions" aria-label="技能、專案、文章與履歷">
            <a href="#skills" aria-haspopup="dialog">
              <SquareTerminal />
              查看完整技能
              <ChevronRight className="chevron" />
            </a>
            <a href="#projects" aria-haspopup="dialog">
              <FolderOpen />
              瀏覽專案作品
              <ChevronRight className="chevron" />
            </a>
            <a href="#articles" aria-haspopup="dialog">
              <BookOpen />
              瀏覽文章目錄
              <ChevronRight className="chevron" />
            </a>
            <a href="/assets/English_CV.pdf" target="_blank" rel="noopener">
              <FileText />
              預覽履歷
              <small>PDF</small>
            </a>
            <a href="/assets/English_CV.pdf" download="Harry_Ju_Resume.pdf" onClick={confirmResume}>
              <Download />
              下載履歷
              <small>PDF</small>
            </a>
          </nav>
        </aside>
      </div>
      {dialog}
    </main>
  );
}
