import { BookOpen, Castle, Compass, DoorOpen, ScrollText, Swords } from 'lucide-react';
import { useLanguage } from '../language';
export type { Room as Building } from './models';
export function useStops() {
  const { t } = useLanguage();
  return [
    {
      id: 'academy',
      name: t('藏書塔', 'Library'),
      action: t('閱讀文章', 'Articles'),
      icon: BookOpen,
    },
    { id: 'armory', name: t('鍛造坊', 'Forge'), action: t('查看技能', 'Skills'), icon: Swords },
    {
      id: 'personal',
      name: t('傳送門', 'Portal'),
      action: t('個人創作', 'Personal'),
      icon: Compass,
    },
    { id: 'guild', name: t('冒險公會', 'Guild'), action: t('瀏覽專案', 'Projects'), icon: Castle },
    { id: 'resume', name: t('通行證', 'Pass'), action: t('下載履歷', 'Résumé'), icon: ScrollText },
  ] as const;
}

export function ExitVillage() {
  const { t } = useLanguage();
  return (
    <a href={t('/', '/?lang=en')} className="exit-village">
      <DoorOpen /> {t('返回正式版', 'Portfolio')}
    </a>
  );
}
