// AI 코딩 에이전트 레슨들이 함께 쓰는 배치와 도구. 예시는 배드민턴 모임의 회비 앱에 “안 낸 사람에게 알리기”를 더하는 일이다
import { actors } from '../kit.js';

// 이름표 → 물체. 대화 하나는 에이전트 하나로 그린다
export const { place, line, split, call, back, give, pass, say, off } = actors({
  민지: 'minji', 준호: 'junho', 회원들: 'customer',
  에이전트: 'kubelet', '어제의 대화': 'svc', '오늘의 대화': 'svcB', '에이전트 A': 'svc', '에이전트 B': 'svcB', '찾는 에이전트': 'svcB', '살피는 에이전트': 'svcB',
  '채팅 AI': 'browser', 'AI 모델': 'dns', 저장소: 'hub', 테스트: 'scheduler', 안내문: 'docs', 메모: 'queue', '코드 변경': 'file',
  '문자 서비스': 'gateway', '가짜 문자': 'stage', '막는 설정': 'firewall', '비밀 금고': 'cache', '앱 서버': 'server', 'MCP 서버': 'balancer', '할 일 목록': 'registry',
  '보낼 목록': 'controller', '낯선 주소': 'attacker', '알림 폴더': 'serverB', '엑셀 폴더': 'serverC',
});
export const legend = { ask: '부탁', answer: '답', write: '코드와 글' };
// 에이전트 뒤에 놓이는 블록들. rows는 [글자, 시각, 상태, 그 뒤의 변화]
export const behind = (label, rows) => ({ label, at: [-90, -520], back: true, lines: rows.map(([text, at, state, ...then]) => ({ cells: [text], then: [{ at, state }, ...then] })) });
