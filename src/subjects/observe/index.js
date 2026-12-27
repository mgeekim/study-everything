import { box, iso, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { alert } from './alert.js';
import { find } from './find.js';
import { log } from './log.js';
import { metric } from './metric.js';
import { otel } from './otel.js';
import { trace } from './trace.js';
import { why } from './why.js';

const at = (x, y, z = 12) => iso(x, y, z).join(' ');

export const observe = {
  id: 'observe',
  title: '관측 가능성',
  summary: '로그, 지표, 추적으로 멈출 수 없는 서버의 속을 들여다보는 방법',
  color: 'var(--mint)',
  // 막대그래프와 그것을 들여다보는 돋보기
  art: () => [
    svg('path', { class: 'icon', d: `M${at(-70, -30)}L${at(70, -30)}` }),
    ...[[-52, 22, 'blue'], [-16, 40, 'violet'], [20, 30, 'gold'], [56, 62, 'red']].map(([x, h, tone]) => put(x, -40, 12, box(tone, 14, 14, h, 4))),
    put(20, 52, 12, svg('g', { transform: 'scale(1.3)' }, ...SHAPES.lens('blue'))),
  ],
  look: {
    names: {
      '로그 저장소': 'papers', '지표 저장소': 'calculator', '추적 저장소': 'map', 수집기: 'funnel', '표본 고르기': 'funnel', 대시보드: 'tv', 경보: 'bell', 카드사: 'bank',
      '주문 큐': 'belt', '알림 서버': 'chatPhone', '배달 도우미': 'robot', LLM: 'cloud', '메뉴 검색': 'lens', '가 회사': 'building', '나 회사': 'building',
    },
    tile: (label) => (/로그|기록/.test(label) ? 'sheet' : undefined),
    load: (p) => (/쪽지/.test(p.tag ?? '') ? 'envelope' : 'sheet'),
  },
  lessons: [why, log, metric, trace, otel, alert, find],
  soon: [],
};
