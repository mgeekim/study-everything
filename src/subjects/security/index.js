import { box, iso, onFace, svg } from '../../iso.js';
import { firewall } from './firewall.js';
import { flood } from './flood.js';
import { threat } from './threat.js';
import { tunnel } from './tunnel.js';
import { web } from './web.js';

const put = (x, y, z, shape) => svg('g', { transform: `translate(${iso(x, y, z)})` }, shape);

export const security = {
  id: 'security',
  title: '네트워크 보안',
  summary: '엿듣고, 속이고, 몰려오는 공격과 그것을 막는 방법',
  color: 'var(--brick)',
  // 서버 앞을 막아선 벽과 자물쇠
  art: () => [
    put(0, -56, 12, box('sand', 34, 24, 74, 8)),
    put(0, 34, 12, box('orange', 74, 14, 58, 6)),
    onFace(-74, 48, 70, svg('path', { class: 'icon', d: 'M58 26h32v24h-32zM64 26v-6a10 10 0 0 1 20 0v6M74 35v6' })),
  ],
  lessons: [threat, firewall, tunnel, web, flood],
  soon: [],
};
