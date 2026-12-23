import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SkillExamples from '../SkillExamples';
import { useLanguage } from '../language';
import { useProfile } from '../profile';
import { Chapter } from './interactions';
import './expertise.css';

function useExpertise() {
  return useProfile().skillGroups.flatMap((group) => group.items);
}

function Instrument({ index }: { index: number }) {
  const expertise = useExpertise();
  const { icon: Icon } = expertise[index];
  const step = 360 / expertise.length;
  return (
    <div className="skill-visual" aria-hidden="true">
      <svg viewBox="0 0 400 300" fill="none">
        <defs>
          <linearGradient id="skill-rim">
            <stop stopColor="#3059cf" />
            <stop offset="1" stopColor="#11b6d6" />
          </linearGradient>
        </defs>
        <g stroke="currentColor">
          <circle cx="200" cy="150" r="135" strokeDasharray="1 5" />
          <circle cx="200" cy="150" r="119" opacity=".55" />
          <circle
            cx="200"
            cy="150"
            r="102"
            strokeWidth="7"
            pathLength="120"
            strokeDasharray=".18 .82"
            className="skill-ticks"
          />
          <circle cx="200" cy="150" r="76" stroke="#fff" strokeWidth="3" fill="#ffffffad" />
        </g>
        <g className="skill-rotor" stroke="url(#skill-rim)">
          <circle
            cx="200"
            cy="150"
            r="84"
            strokeWidth="2"
            pathLength="3"
            strokeDasharray=".65 .35"
          />
          <circle cx="200" cy="150" r="90" pathLength="3" strokeDasharray=".24 .76" />
          <circle cx="284" cy="150" r="3" fill="#fff" strokeWidth="2" />
        </g>
        {expertise.map(({ title }, i) => (
          <circle
            key={i}
            cx="200"
            cy="31"
            r="4"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="white"
            transform={`rotate(${i * step} 200 150)`}
          />
        ))}
        <g className="skill-marker" style={{ rotate: index * step + 'deg' }}>
          <path
            d="M144 45 A119 119 0 0 1 256 45"
            stroke="url(#skill-rim)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="200" cy="31" r="12" fill="#497ff4" opacity=".17" />
          <circle cx="200" cy="31" r="6" fill="#225cea" stroke="#fff" strokeWidth="2" />
        </g>
      </svg>
      <Icon key={index} />
    </div>
  );
}

export default function Expertise() {
  const { t } = useLanguage();
  const expertise = useExpertise();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const narrow = matchMedia('(max-width: 720px)');
    const sync = () => setCompact(narrow.matches);
    sync();
    narrow.addEventListener('change', sync);
    return () => narrow.removeEventListener('change', sync);
  }, []);

  return (
    <section id="skills" className="site-section skill-showcase">
      <div className="section-intro">
        <Chapter number="02" en="Expertise">
          技術專長
        </Chapter>
        <Instrument index={active} />
        {!compact && (
          <div id="skill-preview" aria-live="polite">
            <strong>{expertise[active].title} · {t('應用實例', 'Examples')}</strong>
            <SkillExamples examples={expertise[active].examples} />
          </div>
        )}
      </div>
      <div className="disciplines">
        {expertise.map(({ icon: Icon, title, tools, summary, listLabel, examples }, i) => (
          <article
            className="discipline"
            key={i}
            data-selected={i === active}
            onPointerEnter={() => !compact && setActive(i)}
          >
            <h3>
              <button
                type="button"
                className="skill-trigger"
                aria-expanded={compact ? open === i : undefined}
                aria-pressed={compact ? undefined : active === i}
                aria-controls={compact ? undefined : 'skill-preview'}
                onFocus={() => setActive(i)}
                onClick={() => {
                  setActive(i);
                  if (compact) setOpen(open === i ? null : i);
                }}
              >
                <Icon />
                {title}
                {compact && <ChevronDown />}
              </button>
            </h3>
            <ul className="skill-stack" aria-label={listLabel ?? t(title + '的技術', title + ' tools')}>
              {tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
            <p className="skill-copy">{summary}</p>
            {compact && open === i && <SkillExamples examples={examples} />}
          </article>
        ))}
      </div>
    </section>
  );
}
