// 시스템 설계 레슨들이 함께 쓰는 배치와 도구
import { write } from '../../story.js';
import { along, fork, row } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '복사와 메시지' };
export const copy = write;

// 손님 앞의 로드 밸런서와 서버 둘
export const PAIR = {
  things: { customer: [0, 310], balancer: [0, 0], serverB: [-290, 0], server: [0, -290] },
  links: [['customer', 'balancer'], ['balancer', 'serverB'], ['balancer', 'server']],
  labels: { serverB: '서버 1', server: '서버 2' },
};
// 손님의 요청이 로드 밸런서를 거쳐 target에 닿는다
export const via = (target, at, tag) => along(['customer', 'balancer', target], at, tag);
export const FULL = { things: { customer: [0, 310], app: [0, 0], db: [0, -290] }, links: [['customer', 'app'], ['app', 'db']] };
export const ASIDE = fork('app', 'cache', 'db');
// 왼쪽과 오른쪽으로 갈라진 DB
export const SPLIT = fork('app', 'docs', 'db');
export const LINE = row('app', 'queue', 'worker');
