import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Play } from 'lucide-react';
import type Hls from 'hls.js';
import { godotArticle } from './village/articles';
import './game-showcase.css';

const base = '/assets/ember/trailer/';

function nativeSource(video: HTMLVideoElement, quality: string, resume: boolean) {
  const position = video.currentTime;
  video.src = base + (quality === 'auto' ? 'auto.m3u8' : quality + '/index.m3u8');
  video.currentTime = position;
  if (resume) void video.play().catch(() => {}); // Native controls remain available.
}

function levelFor(player: Hls, quality: string) {
  if (quality === 'auto') return -1;
  return player.levels.findIndex((level) => level.height === Number(quality));
}

function Trailer() {
  const media = useRef<HTMLVideoElement>(null);
  const menu = useRef<HTMLSelectElement>(null);
  const player = useRef<Hls | null>(null);
  const [state, setState] = useState<'poster' | 'open' | 'error'>('poster');
  const [resolution, setResolution] = useState(0);
  const [quality, setQuality] = useState('auto');
  const open = state === 'open';

  useEffect(() => {
    if (!open) return;
    const video = media.current!;
    let cancelled = false;
    async function start() {
      const { default: Hls } = await import('hls.js');
      if (cancelled) return;
      if (!Hls.isSupported()) {
        nativeSource(video, menu.current!.value, true);
        return;
      }
      const hls = new Hls({
        autoStartLoad: false,
        maxBufferLength: 6,
        maxMaxBufferLength: 8,
        backBufferLength: 6,
        abrEwmaFastVoD: 2,
        abrEwmaSlowVoD: 4,
      });
      player.current = hls;
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) setState('error');
      });
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        const level = levelFor(hls, menu.current!.value);
        if (level !== -1) hls.loadLevel = level;
        hls.startLoad();
        void video.play().catch(() => {}); // Browsers can require another tap to play.
      });
      hls.attachMedia(video);
      hls.loadSource(base + 'auto.m3u8');
    }
    start().catch(() => {
      if (!cancelled) setState('error');
    });
    return () => {
      cancelled = true;
      player.current?.destroy();
      player.current = null;
      video.removeAttribute('src');
      video.load();
    };
  }, [open]);

  function changeQuality(value: string) {
    setQuality(value);
    const video = media.current!;
    const hls = player.current;
    if (hls?.levels.length) {
      if (value === 'auto') hls.nextLevel = -1;
      else hls.currentLevel = levelFor(hls, value);
    } else if (open && !hls && video.src) {
      nativeSource(video, value, !video.paused);
    }
  }

  return (
    <figure className="trailer">
      <figcaption>
        <strong>
          Ember Souls <span>遊戲預告</span>
        </strong>
        <label>
          <span>{open && quality === 'auto' && resolution ? resolution + 'p' : '畫質'}</span>
          <select
            aria-label="預告畫質"
            ref={menu}
            value={quality}
            onChange={(event) => changeQuality(event.target.value)}
          >
            <option value="auto">自動</option>
            <option value="1080">1080p</option>
            <option value="720">720p</option>
          </select>
          <ChevronDown aria-hidden="true" />
        </label>
      </figcaption>
      <div className="trailer-screen">
        <video
          ref={media}
          aria-label="Ember Souls 遊戲預告（無聲）"
          playsInline
          muted
          controls={open}
          preload="none"
          poster={base + 'poster.webp'}
          onResize={(event) => setResolution(event.currentTarget.videoHeight)}
          onError={() => setState('error')}
        />
        {!open && (
          <button type="button" onClick={() => setState('open')}>
            <Play fill="currentColor" aria-hidden="true" />
            {state === 'error' ? '載入失敗，重新播放' : '播放預告'}
            <time dateTime="PT89.63S">1:30</time>
          </button>
        )}
      </div>
    </figure>
  );
}

export default function GameShowcase({ onRead }: { onRead?: () => void }) {
  return (
    <div className="game-showcase">
      <p>
        角色握劍時，手腕翻了 180
        度。修正這個動作的過程中，我學會把「看起來不對」拆成可以反覆驗證的步驟
        {godotArticle && (
          <>
            ，並把做法整理成
            <a
              href={'#articles/' + godotArticle.slug}
              aria-label="閱讀遊戲開發筆記"
              onClick={onRead}
            >
              遊戲開發筆記
            </a>
          </>
        )}
        。
      </p>
      <Trailer />
    </div>
  );
}
