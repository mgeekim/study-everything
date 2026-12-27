// API 설계 레슨들이 함께 쓰는 배치와 도구. 예시는 영화관의 예매 API다
import { actors } from '../kit.js';

// 이름표 → 물체. 파랑과 초록은 창구를 쓰는 프로그램, 금색은 창구와 약속을 다루는 것, 보라는 창구 뒤의 저장소
export const { place, line, split, call, back, give, say, off } = actors({
  민지: 'minji', 준호: 'junho', 극장: 'svc',
  '극장 앱': 'music', '제휴 사이트': 'browser', 'AI 도우미': 'kubelet',
  '예매 창구': 'gateway', '옛 창구': 'registry', '새 창구': 'gateway',
  DB: 'db', '옛 저장소': 'etcd', '새 저장소': 'db', '내부 기록': 'docs', 결제사: 'ram', 작업대: 'queue', '요금 계산': 'svc',
  '약속 파일': 'controller', '설명 문서': 'svcB', '생성 도구': 'scheduler', '검사 도구': 'dns', '앱 코드': 'cpu',
});
export const legend = { ask: '요청', answer: '응답' };
export const withFile = { ...legend, write: '자료' };

// 창구 하나를 세 프로그램이 함께 쓰는 모양
export const SHARED = place({ '극장 앱': [-290, 0], '제휴 사이트': [0, -290], '예매 창구': [0, 0], 'AI 도우미': [0, 290] }, ['예매 창구', '극장 앱'], ['예매 창구', '제휴 사이트'], ['예매 창구', 'AI 도우미']);
export const USERS = ['극장 앱', '제휴 사이트', 'AI 도우미'];
