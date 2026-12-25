// 쿠버네티스 레슨들이 함께 쓰는 배치와 도구
import { ask, send } from '../../story.js';

export { along, fork, marked, row, stack, still, timeline, trip } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '변경 알림' };
export const notify = (from, to, at, tag) => send(from, to, at, 'write', { tag }); // API 서버가 바뀐 것을 지켜보는 쪽에 알린다

// 물체 하나를 감싸는 노드(서버)
export const node = (label, [x, y]) => ({ label, at: [x - 92, y - 92, x + 92, y + 92], side: true });
// 노드 둘에 파드가 하나씩. 가운데의 쿠버네티스는 컨트롤 플레인과 kubelet을 합친 것이다
export const TWO = {
  things: { k8s: [0, 0], pod: [-290, 0], podB: [0, -290] },
  links: [['k8s', 'pod'], ['k8s', 'podB']],
  labels: { pod: '서점 파드 1', podB: '서점 파드 2' },
  zones: [node('노드 A', [-290, 0]), node('노드 B', [0, -290])],
};
// 손님 앞의 서비스와 파드 둘
export const SERVE = {
  things: { customer: [0, 310], svc: [0, 0], pod: [-290, 0], podB: [0, -290] },
  links: [['customer', 'svc'], ['svc', 'pod'], ['svc', 'podB']],
  labels: { pod: '서점 파드 1', podB: '서점 파드 2' },
};
// 서점 앱이 서비스를 거쳐 결제 파드를 부른다
export const PAY = {
  things: { app: [0, 290], svc: [0, 0], pod: [-290, 0], podB: [0, -290] },
  links: [['app', 'svc'], ['svc', 'pod'], ['svc', 'podB']],
  labels: { svc: '결제 서비스', pod: '결제 파드 1', podB: '결제 파드 2' },
};
export const via = (from, to, at, tag) => [ask(from, 'svc', at, tag), ask('svc', to, at + 1.2, tag)];
