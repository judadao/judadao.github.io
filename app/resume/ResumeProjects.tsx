import type { Translate } from '../language';

const mqtt = 'https://github.com/judadao/mqtt_field_bridge_app';

export default function ResumeProjects({ t }: { t: Translate }) {
  return (
    <>
      <header>
        <h2>{t('個人專案', 'Independent projects')}</h2>
        <a href="https://github.com/judadao">github.com/judadao</a>
      </header>
      <section>
        <div className="cv-row">
          <h3>MQTT Broker Mesh</h3>
          <a href={mqtt}>{t('GitHub 原始碼', 'Source code')}</a>
        </div>
        <p>{t(
          '設計並開源可部署於 Linux 與 Zephyr 的分散式 MQTT 系統。設備連到就近的 Broker，即可跨節點發布與訂閱訊息。每個節點都能處理本機連線，並透過 P2P 網路同步訂閱資訊、轉送訊息及分攤負載。',
          'Built an open-source MQTT broker mesh for Linux and Zephyr. Devices connect to a nearby broker and exchange messages with subscribers on other nodes. Each broker serves local clients and shares routing information with its peers.',
        )}</p>
        <dl>
          <div>
            <dt>{t('訊息路由', 'Routing')}</dt>
            <dd>{t(
              '依主題將訊息轉送到有訂閱端的節點，以來源與序號過濾重複訊息。下一跳暫時無法連線時，以固定容量的佇列暫存 QoS 1、2 訊息。',
              'Route messages to peers with matching subscriptions and filter duplicates by origin and sequence number. A bounded queue holds QoS 1 and 2 messages while a known next hop is unavailable.',
            )}</dd>
          </div>
          <div>
            <dt>{t('負載平衡', 'Load balancing')}</dt>
            <dd>{t(
              '分別依連線數和主題表剩餘容量分配新連線及訂閱。四節點測試中，首選節點達到連線上限後，其餘三個節點承接全部 18 個新增訂閱端，拒絕數由 18 降至 0。',
              'Balance client connections and topic subscriptions against separate capacity limits. In a four-node test, three peers accepted all 18 new subscribers after the preferred broker filled up, cutting rejections from 18 to zero.',
            )}</dd>
          </div>
          <div>
            <dt>{t('故障復原', 'Failover')}</dt>
            <dd>{t(
              '主連接埠中斷且重試失敗時，用戶端改連同一節點的備援入口，沿用原主題轉送發布與訂閱請求。切換時仍在傳輸的 QoS 0 訊息可能遺失。',
              'If the primary listener fails and retries time out, clients reconnect through a fallback listener on the same node and retain their topics. In-flight QoS 0 messages can be lost during the switch.',
            )}</dd>
          </div>
          <div>
            <dt>{t('實機驗證', 'Hardware tests')}</dt>
            <dd>{t(
              '在六台執行 Zephyr 的 ESP32 上驗證跨節點傳輸與故障切換，四台使用 Wi-Fi，兩台透過 W5500 連接乙太網路。',
              'Verified cross-node routing and failover on six ESP32 boards running Zephyr, four using Wi-Fi and two using W5500 Ethernet.',
            )}</dd>
          </div>
        </dl>
        <div className="cv-benchmark">
          <div className="cv-row">
            <strong>{t('Linux 三節點測試 / 訊息送達率', 'Three-node Linux tests / Message delivery')}</strong>
            <a href={mqtt + '/blob/main/docs/load_balance_throughput_results.md'}>{t('完整測試紀錄', 'Benchmark report')}</a>
          </div>
          <table>
            <thead>
              <tr>
                <th>{t('主連接埠中斷', 'Primary listeners offline')}</th>
                <th>{t('未啟用備援', 'Without fallback')}</th>
                <th>{t('啟用備援', 'With fallback')}</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">{t('一個節點', 'One node')}</th><td>44.70%</td><td>99.94%</td></tr>
              <tr><th scope="row">{t('兩個節點', 'Two nodes')}</th><td>38.83%</td><td>99.89%</td></tr>
            </tbody>
          </table>
          <p>{t(
            '每組預計傳送 210 萬則訊息。第 60 秒關閉指定節點的主連接埠 10 秒，保留 P2P 連線。送達率以收到的不重複訊息數計算，測試範圍不含整機斷電。',
            'Each run targeted 2.1 million messages. At 60 seconds, selected primary listeners stopped for 10 seconds. Nodes stayed powered on and peer links remained active. Rates count unique messages received.',
          )}</p>
        </div>
      </section>
      <section className="cv-roster">
        <h3>Rostarly <span>{t('診所排班 SaaS', 'Clinic scheduling SaaS')}</span></h3>
        <p>{t(
          '獨立開發物理治療診所排班服務，從主管訪談、規則建模到 Google Cloud Run 部署與 Google OAuth 登入整合。本機排班引擎依預休、工時、班次間隔及各時段人力需求產生整月班表，標示人力缺口及違規項目。',
          'Built a scheduling service for physical therapy clinics, from manager interviews to Cloud Run deployment and Google OAuth integration. The local engine generates monthly rosters around approved leave, working hours, rest intervals and staffing needs. It flags coverage gaps and rule violations.',
        )}</p>
        <p>{t(
          'AI 助理將自然語言調班需求交由同一套引擎試算。主管可比對修改前後的班次和工時，確認後才套用，並可還原原班表。',
          'An AI assistant routes shift changes through the same engine. Managers compare shifts and hours before applying a change and can restore the previous roster.',
        )}</p>
      </section>
      <section className="cv-academic">
        <h2>{t('在學研究與專題', 'Academic research and projects')}</h2>
        <h3>{t('低資源台語語音辨識', 'Low-resource Taiwanese Hokkien speech recognition')}</h3>
        <strong>{t('國立中正大學 / 碩士研究', "National Chung Cheng University / Master’s research")}</strong>
        <p>{t(
          '以 PyTorch 研究標註語料有限時的自我訓練方法。先以非監督式模型處理大量未標註語音，再用少量已標註語料微調，評估對台語辨識準確率的影響。',
          'Studied self-training in PyTorch for speech recognition with limited transcriptions. Used an unsupervised model on unlabeled recordings, then fine-tuned with a small labeled dataset to assess recognition accuracy.',
        )}</p>
        <h3>{t('台語錄音與語音辨識平台', 'Taiwanese Hokkien recording and recognition platform')}</h3>
        <strong>{t('長庚大學 / 大學畢業專題', 'Chang Gung University / Undergraduate capstone')}</strong>
        <p>{t(
          '負責專題分工、辨識後端與網頁整合。以端點偵測切分連續錄音，再交由 TensorFlow 卷積神經網路辨識，將結果呈現在網頁上。',
          'Coordinated team assignments and built the recognition backend. Applied endpoint detection to continuous audio, ran a TensorFlow CNN and displayed predictions in the web interface.',
        )}</p>
      </section>
    </>
  );
}
