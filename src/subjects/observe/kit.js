// 관측 가능성 레슨들이 함께 쓰는 배치와 도구. 예시는 작은 음식 배달 서비스다
import { actors } from '../kit.js';

// 이름표 → 물체. 회색은 서비스의 서버, 금색은 신호를 모으고 살피는 도구, 보라와 초록은 저장소
export const { place, line, split, call, back, give, pass, round, say } = actors({
  손님: 'minji', 손님들: 'customer', 당직자: 'junho', 개발자: 'laptop',
  '주문 서버': 'server', '결제 서버': 'serverB', '식당 서버': 'serverC', 카드사: 'gateway', '주문 DB': 'db', '주문 큐': 'queue', '알림 서버': 'svcB',
  '로그 저장소': 'docs', '지표 저장소': 'cache', '추적 저장소': 'etcd', 수집기: 'controller', '표본 고르기': 'svc', 대시보드: 'browser', 경보: 'scheduler',
  '가 회사': 'cpu', '나 회사': 'ram', '배달 도우미': 'kubelet', LLM: 'registry', '메뉴 검색': 'stage',
});
export const legend = { ask: '요청', answer: '응답', write: '기록' };
// 막대 하나가 일 하나인 폭포 그림. 칸은 시간이고, 일한 칸만 색이 있다
export const spans = (rows, step = 0.5) => rows.map(([name, from, to, state = 'new'], i) => ({ cells: [name, '·'.repeat(from) + '█'.repeat(to - from)], at: 0.4 + i * step, state, note: '' }));
