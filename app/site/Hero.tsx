import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowDownRight, Check, Copy, Download, Eye, Mail, Pause, Play } from 'lucide-react';
import { CopyButton, CopyButtonIcon } from '@animate-ui/react/primitives/buttons/copy';
import { useResumeDialog } from '../ResumeDialog';
import { useLanguage } from '../language';
import { useProfile, moxaTenureAt, mqttLinks } from '../profile';
import { platforms, protocols } from '../technologies';
import Circuit from './Circuit';
import { ModuleMark } from './HomeLoader';
import { BlurText } from './interactions';

const email = 'harryju3@gmail.com';
const taiwanTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Taipei',
  hour: '2-digit',
  minute: '2-digit',
});

export function Location() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => setTime(taiwanTime.format(new Date()));
    update();
    const timer = setInterval(update, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="location">
      <span /> Taiwan <i /> {time && <time>{time}</time>} GMT+8
    </div>
  );
}

function Links() {
  const { t } = useLanguage();
  return (
    <div className="socials">
      <a
        href="https://github.com/judadao"
        aria-label="GitHub"
        title="GitHub"
        target="_blank"
        rel="noopener"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.59.1.79-.25.79-.56v-2.17c-3.23.71-3.91-1.37-3.91-1.37-.53-1.35-1.29-1.71-1.29-1.71-1.05-.72.08-.7.08-.7 1.17.08 1.78 1.19 1.78 1.19 1.04 1.78 2.73 1.27 3.4.97a2.42 2.42 0 0 1 .73-1.55c-2.58-.29-5.29-1.29-5.29-5.74 0-1.26.45-2.3 1.2-3.11-.12-.29-.52-1.47.11-3.07 0 0 .97-.31 3.2 1.19a11.16 11.16 0 0 1 5.81 0c2.22-1.5 3.2-1.19 3.2-1.19.63 1.6.23 2.78.11 3.07.75.81 1.2 1.85 1.2 3.11 0 4.46-2.71 5.44-5.3 5.73.42.36.79 1.07.79 2.16v3.19c0 .31.2.67.8.56A11.6 11.6 0 0 0 12 .7Z" />
        </svg>
      </a>
      <a
        href={mqttLinks.linkedin}
        aria-label={t('LinkedIn · MQTT 專案貼文', 'LinkedIn · MQTT project post')}
        title={t('LinkedIn · MQTT 專案貼文', 'LinkedIn · MQTT project post')}
        target="_blank"
        rel="noopener"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M3.1 1h17.8A2.1 2.1 0 0 1 23 3.1v17.8a2.1 2.1 0 0 1-2.1 2.1H3.1A2.1 2.1 0 0 1 1 20.9V3.1A2.1 2.1 0 0 1 3.1 1ZM4.4 9h3.3v10.6H4.4V9Zm1.65-5.3a1.91 1.91 0 1 0 0 3.82 1.91 1.91 0 0 0 0-3.82ZM10 9h3.15v1.44h.05c.44-.84 1.52-1.74 3.13-1.74 3.36 0 3.98 2.2 3.98 5.08v5.82h-3.3v-5.16c0-1.23-.02-2.8-1.72-2.8-1.72 0-1.99 1.34-1.99 2.71v5.25H10Z"
          />
        </svg>
      </a>
      <i />
      <a href={'mailto:' + email} className="email-link">
        <Mail />
        {email}
      </a>
    </div>
  );
}

export function Contact() {
  const { t, en } = useLanguage();
  const [copied, setCopied] = useState(false);
  return (
    <section id="contact" className="site-section get-in-touch">
      <h2>
        {t('聯絡我', 'Contact')} {!en && <small>Contact</small>}
      </h2>
      <div>
        <a href={'mailto:' + email}>{email}</a>
        <CopyButton
          content={email}
          aria-label={t('複製電子郵件', 'Copy email address')}
          title={t('複製電子郵件', 'Copy email address')}
          onCopiedChange={setCopied}
        >
          <CopyButtonIcon icon={<Copy />} copiedIcon={<Check />} />
        </CopyButton>
        <span role="status">{copied && t('已複製', 'Copied')}</span>
      </div>
    </section>
  );
}

function Module({ onSettled }: { onSettled: () => void }) {
  const { t } = useLanguage();
  const [paused, setPaused] = useState(false);
  const layers = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    const images = [...layers.current!.querySelectorAll('img')];
    async function decode(image: HTMLImageElement) {
      // A viewport change can replace the srcset candidate during decode.
      const src = image.currentSrc;
      try {
        await image.decode();
      } catch (error) {
        if (active && image.currentSrc !== src) return image.decode();
        throw error;
      }
    }
    Promise.all(images.map(decode)).then(
      () => {
        if (active) {
          setReady(true);
          onSettled();
        }
      },
      () => { if (active) onSettled(); },
    );
    return () => { active = false; };
  }, [onSettled]);
  const action = paused
    ? t('播放模型動畫', 'Play animation')
    : t('暫停模型動畫', 'Pause animation');
  return (
    <div className="module" data-paused={paused} data-ready={ready}>
      <div className="module-dial" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <Circuit />
      <div
        ref={layers}
        className="silicon"
        role="img"
        aria-label={t('嵌入式通訊模組', 'Embedded communications module')}
      >
        {!ready && <ModuleMark />}
        {['io', 'logic', 'shell'].map((layer) => (
          <img
            key={layer}
            className={layer}
            src={'/assets/site/' + layer + '.webp'}
            srcSet={`/assets/optimized/${layer}-640.webp 640w, /assets/optimized/${layer}-1024.webp 1024w, /assets/site/${layer}.webp 1664w`}
            sizes="(max-width: 720px) min(71vw, 360px), min(40vw, 608px)"
            fetchPriority="high"
            decoding="async"
            alt=""
            width="1664"
            height="1664"
            draggable={false}
          />
        ))}
      </div>
      <button
        type="button"
        className="module-action"
        aria-label={action}
        title={action}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </div>
  );
}

function Specialization() {
  const { t, en } = useLanguage();
  const { moxaPeriod } = useProfile();
  const coreSkills = [
    {
      name: t('語言與系統', 'Languages and systems'),
      tools: ['C / C++', ...platforms],
    },
    { name: t('通訊協定', 'Protocols'), tools: protocols },
  ];

  const [tenure, setTenure] = useState(moxaPeriod);
  useEffect(() => setTenure(moxaTenureAt(new Date(), en)), [en]);

  return (
    <>
      <p className="bio">
        <strong>{t('現職', 'At')} Moxa</strong>
        <span>{t('工業通訊韌體開發', 'Industrial communications firmware')}</span>
        <span title={moxaPeriod}>{tenure}</span>
      </p>
      <div className="core-skills" role="group" aria-label={t('核心技術', 'Core skills')}>
        {coreSkills.map(({ name, tools }) => (
          <ul key={name} aria-label={name}>
            {tools.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        ))}
      </div>
    </>
  );
}

export default function Hero({ onModuleSettled }: { onModuleSettled: () => void }) {
  const { showResume, previewResume, resumeDialog } = useResumeDialog();
  const { t } = useLanguage();
  return (
    <section className="intro" id="about" aria-label={t('關於我', 'About me')}>
      <div className="intro-text">
        <h1 aria-label="朱達道 Harry Ju">
          <span className="zh-name" lang="zh-Hant">
            朱達道
          </span>
          <BlurText text="Harry Ju" />
        </h1>
        <p className="role" lang="en">
          Embedded Software Engineer
        </p>
        <Specialization />
        <div className="intro-actions">
          <a className="site-button primary" href="#projects">
            {t('瀏覽專案', 'View projects')} <ArrowDownRight />
          </a>
          <button type="button" className="site-button" aria-haspopup="dialog" onClick={previewResume}>
            <Eye /> {t('預覽履歷', 'Preview CV')}
          </button>
          <button type="button" className="site-button" aria-haspopup="dialog" onClick={showResume}>
            <Download /> {t('下載履歷', 'Download CV')}
          </button>
          {resumeDialog}
        </div>
      </div>
      <Module onSettled={onModuleSettled} />
      <div className="intro-base">
        <Links />
        <a className="scroll-link" href="#experience">
          <ArrowDown />
          <span lang="en">Scroll</span> {t('學經歷', 'Experience')}
        </a>
      </div>
    </section>
  );
}
