import { useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '../language';
import { CirclePlay } from 'lucide-react';

export default function SchedulingDemo({ expanded = false }: { expanded?: boolean }) {
  const { t } = useLanguage();
  const [show, setShow] = useState(expanded);
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (show && !expanded) container.current?.scrollIntoView({ block: 'center' });
  }, [show, expanded]);
  return (
    <div className="project-demo" ref={container}>
      <button
        className="reading-link"
        aria-expanded={show}
        aria-controls={id}
        onClick={() => setShow(!show)}
      >
        <CirclePlay />{' '}
        {show
          ? t('收起排班示範', 'Hide scheduling demo')
          : t('觀看排班示範', 'Watch scheduling demo')}{' '}
        <small>GIF</small>
      </button>
      <div id={id} hidden={!show}>
        {show && (
          <a
            href="/assets/rostarly-demo.gif"
            target="_blank"
            rel="noopener"
            aria-label={t('放大查看排班示範', 'Enlarge the scheduling demo')}
          >
            <img
              src="/assets/rostarly-demo.gif"
              width="1200"
              height="800"
              alt={t(
                'Rostarly 保留預休日、在本機排班並比對採用前後的班次',
                'Rostarly honors time off, builds a schedule locally and compares shifts before and after changes',
              )}
            />
          </a>
        )}
        <p>
          {t(
            '以 10 位虛構成員示範，每天早、中、晚各需 2 人。保留預休並在本機試排後，班表檢查顯示 0 項錯誤、2 類提醒。影片已縮短運算等待時間，點圖可放大。',
            'This demo uses 10 fictional staff members and needs two people per morning, afternoon and evening session. The local schedule preserves time off and returns zero errors and two types of warnings. Processing time is shortened. Select the image to enlarge it.',
          )}
        </p>
      </div>
    </div>
  );
}
