import type { Metadata } from 'next';
import './globals.css';
import SiteUpdate from './SiteUpdate';
import ThemeRegistry from './theme';

export const metadata: Metadata = {
  title: '朱達道 Harry Ju — Embedded Software Engineer',
  description: '朱達道 Harry Ju 在 Moxa 開發工業通訊韌體。瀏覽嵌入式系統專案、技術文章與學經歷。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <head>
        {process.env.NODE_ENV === 'production' && process.env.SITE_BUILD && (
          <SiteUpdate build={process.env.SITE_BUILD} />
        )}
      </head>
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
