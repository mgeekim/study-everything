import { box, cylinder, iso, put, svg } from '../../iso.js';
import { balance } from './balance.js';
import { caching } from './caching.js';
import { data } from './data.js';
import { fail } from './fail.js';
import { grow } from './grow.js';
import { queue } from './queue.js';
import { split } from './split.js';

const at = (x, y) => iso(x, y, 12).join(' ');

export const system = {
  id: 'system',
  title: '시스템 설계',
  summary: '작은 서점이 큰 서점이 될 때까지, 막힌 곳을 하나씩 푸는 방법',
  color: 'var(--red)',
  // 하나가 셋으로 나눠 보내고, 셋이 한 저장소를 쓴다
  art: () => [
    svg('path', { class: 'icon', d: [-58, 0, 58].map((x) => `M${at(0, 74)}L${at(x, 6)}L${at(0, -62)}`).join('') }),
    put(0, -62, 12, cylinder('violet', 24, 40)),
    ...[-58, 0, 58].map((x) => put(x, 6, 12, box('blue', 19, 19, 32, 7))),
    put(0, 74, 12, box('gold', 22, 16, 20, 7)),
  ],
  look: {
    names: { '결제 서버': 'bank', '결제 서비스': 'bank', '주문 서비스': 'papers', '책 서비스': 'books', '배송 서비스': 'truck', '추천 서버': 'heartPhone', 'API 게이트웨이': 'gate', 서울: 'cloud', 도쿄: 'cloud', 주문됨: 'bell' },
    tile: (label) => (/줄$|큐/.test(label) ? 'envelope' : /토큰/.test(label) ? 'disc' : undefined),
    load: () => 'envelope',
  },
  lessons: [grow, balance, caching, data, queue, fail, split],
  soon: [],
};
