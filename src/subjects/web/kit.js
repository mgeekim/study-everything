// 브라우저와 React 레슨들이 함께 쓰는 배치와 도구. 예시는 함께 쓰는 장보기 목록이다
import { actors } from '../kit.js';

export const { place, line, split, call, back, give, round, say } = actors({
  민지: 'minji', 브라우저: 'laptop', 서버: 'server', 'HTML 나무': 'registry', 화면: 'screen', '메인 스레드': 'cpu', '이벤트 루프': 'scheduler', '할 일 줄': 'queue', '급한 줄': 'etcd', 타이머: 'gateway',
  워커: 'serverB', 상태: 'docs', 컴포넌트: 'svc', React: 'controller', '서버 컴포넌트': 'svcB', DB: 'db', '채팅 서버': 'serverC',
});
export const legend = { ask: '부탁', answer: '답', write: '넘겨줌' };
