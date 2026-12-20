import { useEffect, useId, useRef, useState } from 'react';
import { CirclePlay } from 'lucide-react';

export default function SchedulingDemo({ expanded = false }: { expanded?: boolean }) {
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
        <CirclePlay /> {show ? '收起排班示範' : '觀看排班示範'} <small>GIF</small>
      </button>
      <div id={id} hidden={!show}>
        {show && (
          <a
            href="/assets/rostarly-demo.gif"
            target="_blank"
            rel="noopener"
            aria-label="放大查看排班示範"
          >
            <img
              src="/assets/rostarly-demo.gif"
              width="1200"
              height="800"
              alt="Rostarly 保留預休日、在本機排班並比對採用前後的班次"
            />
          </a>
        )}
        <p>使用虛構資料實錄，已縮短運算等待時間。點選圖片可放大查看。</p>
      </div>
    </div>
  );
}
