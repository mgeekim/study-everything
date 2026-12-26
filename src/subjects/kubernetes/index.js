import { box, crate, iso, put, svg } from '../../iso.js';
import { config } from './config.js';
import { deploy } from './deploy.js';
import { inside } from './inside.js';
import { operate } from './operate.js';
import { pod } from './pod.js';
import { service } from './service.js';
import { why } from './why.js';

// 위에서 내려다본 배의 키. 살이 일곱 개다
const wheel = () => {
  const at = (i, r) => iso(r * Math.cos((i * 2 * Math.PI) / 7), r * Math.sin((i * 2 * Math.PI) / 7)).join(' ');
  const ring = (r) => svg('ellipse', { class: 'icon', rx: r * Math.sqrt(1.5), ry: r * Math.SQRT1_2 });
  return svg('g', {}, ring(24), ring(7), svg('path', { class: 'icon', d: [...Array(7).keys()].map((i) => `M${at(i, 7)}L${at(i, 32)}`).join('') }));
};

export const kubernetes = {
  id: 'kubernetes',
  title: '쿠버네티스',
  summary: '원하는 모습을 적어 두면, 여러 서버의 앱을 그대로 지켜 주는 방법',
  color: 'var(--lime)',
  // 키를 잡은 컨트롤 플레인과, 컨테이너를 실은 노드 셋
  art: () => [
    put(-34, -34, 12, box('gold', 40, 40, 34, 10)),
    put(-34, -34, 46, wheel()),
    ...[[54, -48, 'violet'], [-48, 54, 'green'], [50, 50, 'blue']].flatMap(([x, y, tone]) => [put(x, y, 12, box('sand', 30, 30, 8, 7)), put(x, y, 20, crate(tone, 20, 22, 26))]),
  ],
  look: {
    names: { 손님: 'cartPhone', '클러스터 DNS': 'directory' },
    tile: (label) => (/파드|^1\.|켜진/.test(label) ? 'crate' : undefined),
    load: () => 'sheet',
  },
  lessons: [why, inside, pod, deploy, service, config, operate],
  soon: [],
};
