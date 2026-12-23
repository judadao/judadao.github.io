import { BookOpen, Castle, Compass, DoorOpen, ScrollText, Swords } from 'lucide-react';
export type { Room as Building } from './models';
export const stops = [
  { id: 'academy', name: '藏書塔', action: '閱讀文章', icon: BookOpen },
  { id: 'armory', name: '鍛造坊', action: '查看技能', icon: Swords },
  { id: 'personal', name: '傳送門', action: '個人創作', icon: Compass },
  { id: 'guild', name: '冒險公會', action: '瀏覽專案', icon: Castle },
  { id: 'resume', name: '通行證', action: '下載履歷', icon: ScrollText },
] as const;

export function ExitVillage() {
  return (
    <a href="/" className="exit-village">
      <DoorOpen /> 返回正式版
    </a>
  );
}
