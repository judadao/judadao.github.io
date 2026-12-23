import { useLanguage } from './language';
import { mqttLinks } from './profile';
import './mqtt-results.css';

export default function MqttResults() {
  const { t } = useLanguage();
  return (
    <section className="mqtt-results">
      <h4>{t('Linux 基準測試', 'Linux benchmarks')}</h4>
      <p>
        {t(
          '單一 Broker 在 4 個發布端、4 個訂閱端共用同一主題的 20 秒測試中，每秒送達 28,599 則訊息。同條件下 Mosquitto 為 28,618 則，兩者送達率皆為 100%。',
          'With four publishers and four subscribers on one topic for 20 seconds, a single broker delivered 28,599 messages/s versus 28,618 for Mosquitto. Both delivered 100% of expected messages.',
        )}
      </p>
      <table>
        <caption>{t('三節點故障測試 · 訊息送達率', 'Three-node recovery · Delivery rate')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('主連接埠中斷', 'Listeners down')}</th>
            <th scope="col">{t('未啟用備援', 'No fallback')}</th>
            <th scope="col">{t('啟用備援', 'Fallback')}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">{t('一個節點', 'One node')}</th>
            <td>44.70%</td>
            <td>99.94%</td>
          </tr>
          <tr>
            <th scope="row">{t('兩個節點', 'Two nodes')}</th>
            <td>38.83%</td>
            <td>99.89%</td>
          </tr>
        </tbody>
      </table>
      <p>
        {t(
          '每組預計送出 210 萬則訊息。第 60 秒關閉指定節點的主連接埠 10 秒，保留備援入口與 P2P 網路，以收到的不重複訊息數計算。此結果只涵蓋主連接埠故障，整機斷電不在測試範圍內。',
          'Each run targeted 2.1 million messages. At 60 seconds, selected primary listeners stopped for 10 seconds while peer links and fallback ingress stayed active. Rates count unique messages received. These runs cover listener failure only. The devices stayed powered on.',
        )}
      </p>
      <p>
        {t(
          '另一次四節點容量測試中，A 已達 8 條連線上限。18 個新增訂閱端分流到 B、C、D，拒絕數從 18 降為 0。主題表滿載測試中，全網接受的訂閱數由 28 增至 64。',
          'In a separate four-node test, A had reached its eight-client limit. Routing 18 new subscribers to B, C and D cut rejections from 18 to zero. In the topic-table test, accepted subscriptions rose from 28 to 64.',
        )}
      </p>
      <a
        href={mqttLinks.github + '/blob/main/docs/load_balance_throughput_results.md'}
        target="_blank"
        rel="noopener"
      >
        {t('查看完整測試條件與數據', 'Full benchmark setup and results')}
      </a>
    </section>
  );
}
