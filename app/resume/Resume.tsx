import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import ResumeProjects from './ResumeProjects';
import { buildTools, platforms, protocols } from '../technologies';
import './resume.css';

const portfolio = 'https://judadao.github.io/';

export default function Resume({ lang }: { lang: 'en' | 'zh-Hant' }) {
  const en = lang === 'en';
  const t = (zh: string, english: string) => en ? english : zh;
  const work = [
    [
      t('新產品研發', 'Product development'),
      t(
        '擔任多款嵌入式產品的通訊協定模組負責人。與 PM 依客戶現場的設備組合、資料交換方式和效能需求，訂定各機種的功能範圍、通訊行為與異常處理規格。',
        'Own protocol modules across multiple industrial products. Work with product managers to define supported configurations, performance requirements and error handling for each device model.',
      ),
    ],
    [
      t('軟韌體架構', 'Firmware architecture'),
      t(
        '參與工業通訊架構設計，與各模組負責人規劃資料流及應用層介面。以 C／C++ 開發及維護 Modbus TCP、MQTT、SNMP，與前端團隊串接 RESTful API。',
        'Design data flows and application interfaces with other module owners. Implement and maintain Modbus TCP, MQTT and SNMP in C and C++ and integrate RESTful APIs with the front end.',
      ),
    ],
    [
      t('跨團隊交付', 'Release planning'),
      t(
        '與 PM、前端及 QA 確認各版本的交付內容與驗收條件。依模組相依性協調人力、測試資源與整合時程，規格異動時重新評估開發工時和回歸測試範圍。',
        'Define release scope and acceptance criteria with product managers, front-end engineers and QA. Plan integration around module dependencies and adjust schedules and test coverage as specifications change.',
      ),
    ],
    [
      t('維護與客製化', 'Field support and customization'),
      t(
        '對照產品原始設計、規格與客戶使用情境，依現場影響判定處理優先順序。評估現有設定能否滿足需求，再依架構相依性、相容性、效能及長期維護成本，決定調整標準韌體或提供客製版本。',
        'Prioritize field issues by customer impact. Compare actual use with the original design and specifications. Decide whether to change settings, revise standard firmware or deliver a custom build, weighing compatibility, performance and long-term maintenance costs.',
      ),
    ],
    [
      t('驗證與交付', 'Testing and CI/CD'),
      t(
        '依規格開發單元測試，透過 GitLab CI/CD 自動執行，以 AI 輔助分析測試失敗原因。編寫 Docker 腳本加速本機建置。與 QA 執行整合及回歸測試，依需求急迫性、工時與驗證範圍協調交期。',
        'Develop unit tests from specifications, run them in GitLab CI/CD and use AI to investigate failures. Script local builds with Docker. Run integration and regression tests with QA and set delivery dates based on urgency, effort and test scope.',
      ),
    ],
  ];
  const footer = (page: number) => (
    <footer><span>{t('朱達道 Harry Ju', 'Harry Ju')} / {t('嵌入式軟體工程師', 'Embedded Software Engineer')}</span><span>0{page} / 02</span></footer>
  );
  return (
    <main lang={lang} className="cv">
      <div className="cv-page">
        <header>
          <div>
            <h1>{t('朱達道', 'Harry Ju')} <span>{t('Harry Ju', '(Ju Ta Tao)')}</span></h1>
            <p className="cv-role">{t('嵌入式軟體工程師', 'Embedded Software Engineer')}</p>
            <address>
              <span><MapPin aria-hidden="true" />{t('台灣', 'Taiwan')}</span>
              <a href="mailto:harryju3@gmail.com"><Mail aria-hidden="true" />harryju3@gmail.com</a>
              <a href="tel:+886988633765"><Phone aria-hidden="true" />+886 988 633 765</a>
              <a className="cv-website" href={portfolio + (en ? '?lang=en' : '?lang=zh')}>
                <Globe aria-hidden="true" />
                <strong>{t('個人網站', 'Personal Website')}</strong>
                judadao.github.io
              </a>
            </address>
          </div>
          <img src="/assets/resume-profile.jpg" width="112" height="112" alt="Harry Ju" />
        </header>
        <section>
          <h2>{t('技術專長', 'Technical skills')}</h2>
          <div className="cv-skills">
            <p><strong>{t('程式語言', 'Languages')}</strong>C / C++ / Python</p>
            <p><strong>{t('平台', 'Platforms')}</strong>{[...platforms, 'ARM'].join(' / ')}</p>
            <p><strong>{t('工業通訊', 'Protocols')}</strong>{protocols.join(' / ')}</p>
            <p><strong>{t('建置部署', 'Delivery')}</strong>{buildTools.join(' / ')}</p>
          </div>
        </section>
        <section>
          <h2>{t('學歷', 'Education')}</h2>
          {[
            [
              t('國立中正大學', 'National Chung Cheng University'),
              t('資訊工程碩士', 'M.S. in Computer Science and Information Engineering'),
              '2020 - 2022',
              t('AI 研究涵蓋低資源台語語音辨識與多輪對話，使用 PyTorch 研究自我訓練方法。', 'AI research in speech recognition with PyTorch and multi-turn dialogue systems.'),
            ],
            [
              t('長庚大學', 'Chang Gung University'),
              t('資訊工程學士', 'B.S. in Computer Science and Information Engineering'),
              '2015 - 2020',
              t('以 TensorFlow 訓練卷積神經網路（CNN），開發台語錄音與語音辨識平台。', 'Trained a TensorFlow CNN and built a platform for recording and recognizing Taiwanese Hokkien.'),
            ],
          ].map(([school, degree, period, focus]) => (
            <div key={school} className="cv-row cv-school">
              <div>
                <p><strong>{school}</strong> {degree}</p>
                <p className="cv-focus">{focus}</p>
              </div>
              <time>{period}</time>
            </div>
          ))}
        </section>
        <section>
          <h2>{t('工作經歷', 'Work experience')}</h2>
          <div className="cv-row">
            <h3>Moxa Inc. <span>{t('研發部軟體工程師', 'Software Engineer, R&D')}</span></h3>
            <time>{t('2023.01 至今', 'Jan 2023 - Present')}</time>
          </div>
          <dl>
            {work.map(([label, text]) => (
              <div key={label}><dt>{label}</dt><dd>{text}</dd></div>
            ))}
          </dl>
          <p className="cv-example">
            <strong>{t('嵌入式系統效能調校', 'Embedded performance tuning')}</strong>
            {t(
              '依各平台的運算與記憶體限制，調整封包收發與解析的執行緒分工，減少傳輸等待與記憶體碎片化。透過長時間高負載測試驗證傳輸量、回應時間及運作穩定性。',
              'Tuned packet I/O, parsing and memory allocation to reduce latency and fragmentation within each device’s resource limits. Verified throughput, response times and stability under sustained load.',
            )}
          </p>
          <div className="cv-row cv-intern">
            <h3>{t('中央研究院', 'Academia Sinica')} <span>{t('實習生', 'Intern')}</span></h3>
            <time>{t('2019.07 - 2019.09', 'Jul 2019 - Sep 2019')}</time>
          </div>
          <p>{t('參與資訊科學研究所語音辨識專題，與開發團隊建置網頁應用程式。', 'Worked with the Institute of Information Science team to develop speech recognition web applications.')}</p>
        </section>
        {footer(1)}
      </div>
      <div className="cv-page cv-projects">
        <ResumeProjects t={t} />
        {footer(2)}
      </div>
    </main>
  );
}
