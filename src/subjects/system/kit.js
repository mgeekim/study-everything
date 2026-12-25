// 시스템 설계 레슨들이 함께 쓰는 배치와 도구
import { send } from '../../story.js';
import { row } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '복사와 메시지' };
export const copy = (from, to, at, tag) => send(from, to, at, 'write', { tag });

// 손님 앞의 로드 밸런서와 서버 둘
export const PAIR = {
  things: { customer: [0, 310], balancer: [0, 0], serverB: [-290, 0], server: [0, -290] },
  links: [['customer', 'balancer'], ['balancer', 'serverB'], ['balancer', 'server']],
  labels: { serverB: '서버 1', server: '서버 2' },
};
export const SHOP = row('app', 'db');
export const FULL = { things: { customer: [0, 310], app: [0, 0], db: [0, -290] }, links: [['customer', 'app'], ['app', 'db']] };
export const ASIDE = { things: { app: [0, 0], cache: [-290, 0], db: [0, -290] }, links: [['app', 'cache'], ['app', 'db']] };
// 왼쪽과 오른쪽으로 갈라진 DB
export const SPLIT = { things: { app: [0, 0], docs: [-290, 0], db: [0, -290] }, links: [['app', 'docs'], ['app', 'db']] };
export const LINE = row('app', 'queue', 'worker');
