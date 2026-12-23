'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, ScrollText, X } from 'lucide-react';
import { useLanguage } from './language';

export const resumeFiles = {
  zh: '/assets/Chinese_CV.pdf',
  en: '/assets/English_CV.pdf',
};

export function useResumeDialog(inVillage = false) {
  const { t } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<'preview' | 'download' | null>(null);
  const preview = mode === 'preview';
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState<Partial<typeof resumeFiles>>({});

  // Wait for explicit interest. Native links also work on a slow or failed warm-up.
  useEffect(() => {
    if (!requested || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const controller = new AbortController();
    const urls: string[] = [];
    for (const lang of ['zh', 'en'] as const) {
      fetch(resumeFiles[lang], { signal: controller.signal })
        .then(async response => {
          if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) return;
          const file = await response.blob();
          if (controller.signal.aborted) return;
          const url = URL.createObjectURL(file);
          urls.push(url);
          setReady(prev => ({ ...prev, [lang]: url }));
        })
        .catch(() => { /* Keep the static link. */ });
    }
    return () => {
      controller.abort();
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [requested]);

  useEffect(() => {
    if (!mode) return;
    ref.current?.showModal();
    ref.current?.querySelector<HTMLButtonElement>('.resume-cancel')?.focus();
    if (mode === 'download') setRequested(true);
  }, [mode]);
  const showResume = () => setMode('download');
  const previewResume = () => setMode('preview');
  const close = () => ref.current?.close();
  const resumeDialog = (
    <dialog
      className="resume-prompt"
      ref={ref}
      onClose={() => setMode(null)}
      aria-labelledby="resume-title"
      aria-describedby="resume-description"
      onClick={event => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="status-title">
        {inVillage && <><ScrollText />{t('旅人通行證', 'Travel pass')}</>}
        <button type="button" className="close" aria-label={t('關閉', 'Close')} onClick={close}>
          <X />
        </button>
      </div>
      <div className="prompt-paper">
        <h2 id="resume-title">{preview ? t('預覽履歷', 'Preview CV') : t('下載履歷', 'Download CV')}</h2>
        <p id="resume-description">朱達道 Harry Ju · PDF</p>
        <div className="resume-options">
          {(['zh', 'en'] as const).map(lang => preview ? (
            <a key={lang} href={resumeFiles[lang]} target="_blank" rel="noopener" onClick={close}>
              <ExternalLink />{lang === 'zh' ? t('預覽中文版', 'Preview Chinese') : t('預覽英文版', 'Preview English')}
            </a>
          ) : (
            <a key={lang} href={ready[lang] ?? resumeFiles[lang]} download={`Harry_Ju_Resume_${lang.toUpperCase()}.pdf`} onClick={close}>
              <Download />{lang === 'zh' ? t('下載中文版', 'Download Chinese') : t('下載英文版', 'Download English')}
            </a>
          ))}
        </div>
        <button type="button" className="resume-cancel" onClick={close}>
          {t('取消', 'Cancel')}
        </button>
      </div>
    </dialog>
  );
  return { showResume, previewResume, resumeDialog };
}
