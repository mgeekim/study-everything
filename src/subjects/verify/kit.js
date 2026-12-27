// AI가 짠 코드 검증하기 레슨들이 함께 쓰는 배치와 도구. 예시는 주차장의 요금 계산이다
import { actors } from '../kit.js';

export const { place, line, split, call, back, give, pass, round, say } = actors({
  개발자: 'junho', 동료: 'minji', 'AI 에이전트': 'kubelet', '코드 저장소': 'hub', '코드 변경': 'file', '검사 기계': 'controller', 테스트: 'scheduler',
  '새 서버': 'server', '옛 서버': 'serverB', 출구: 'gateway', 운전자들: 'customer', 운전자: 'minji', '패키지 창고': 'registry', 공격자: 'attacker', '안내 봇': 'svc',
  '부탁하는 글': 'docs', '채점 모델': 'svcB', '문제집': 'etcd', '비밀 금고': 'cache', 울타리: 'firewall', '리뷰 도우미': 'serverC', '정답 규칙': 'queue',
});
export const legend = { ask: '부탁', answer: '답', write: '코드' };
