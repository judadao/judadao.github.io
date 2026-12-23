import { LanguageProvider } from './language';
import Portfolio from './site/Portfolio';
import './site/site.css';
import './site/reading.css';

export default function Home() {
  return (
    <LanguageProvider>
      <Portfolio />
    </LanguageProvider>
  );
}
