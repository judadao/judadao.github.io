import { LanguageProvider } from '../language';
import Village from '../village/Village';
import '../village/village.css';
import '../village/rooms.css';
import '../village/adventure.css';

export default function RPG() {
  return (
    <LanguageProvider>
      <link
        rel="preload"
        as="image"
        href="/assets/optimized/night-street.webp"
        media="(max-width: 2048px)"
      />
      <Village />
    </LanguageProvider>
  );
}
