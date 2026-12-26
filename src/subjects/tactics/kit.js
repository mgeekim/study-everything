// 아키텍처 전술 레슨들이 함께 쓰는 배치와 도구. 예시는 여러 병원이 쓰는 진료 예약 서비스다
import { answer, ask, write } from '../../story.js';
import { fork, row } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '데이터' };
export const data = write;

// 물체의 이름은 주제 전체에서 같다. 단계마다 다른 것만 더해 적는다
const NAMES = { minji: '환자', customer: '환자들', junho: '의사', registry: '접수 창구', server: '예약 서버', db: '예약 DB', controller: '감시자', svcB: '알림 서버', gateway: '결제 회사' };
export const cast = (layout, labels) => ({ ...layout, labels: { ...NAMES, ...labels } });

export const BOOK = cast(row('minji', 'server', 'db'));
export const CROWD = cast(row('customer', 'server', 'db'));
// 환자들의 요청을 로드 밸런서가 예약 서버 둘에 나눠 준다
export const PAIR = cast({
  things: { customer: [0, 310], balancer: [0, 0], serverB: [-290, 0], server: [0, -290] },
  links: [['customer', 'balancer'], ['balancer', 'serverB'], ['balancer', 'server']],
}, { serverB: '예약 서버 1', server: '예약 서버 2' });
// 예약 서버가 알림 서버와 결제 회사를 부른다
export const HANDS = cast(fork('server', 'svcB', 'gateway'));
export const PAY = cast(row('server', 'gateway'));

// 답을 받지 못한 요청
export const missed = (from, to, at, tag, stop = 0.7) => ({ ...ask(from, to, at, tag), stop });
// 묻고 답을 받는다. at + 2.2에 끝난다
export const talk = (a, b, at, tag, back) => [ask(a, b, at, tag), answer(b, a, at + 1.2, back)];
