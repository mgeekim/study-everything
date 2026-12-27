// 공급망 레슨들이 함께 쓰는 배치와 도구. 예시는 말하는 로봇을 만드는 작은 장난감 공장이다
import { actors } from '../kit.js';

// 이름표 → 물체. 부품은 로봇 앱에 들어가는 남의 코드이고, 회색 물체는 믿을 수 없는 것이다
export const { place, line, split, call, back, give, pass, say, off } = actors({
  민지: 'minji', 손님: 'customer', 공격자: 'attacker', '만든 이': 'kubelet',
  '민지 컴퓨터': 'laptop', '준호 컴퓨터': 'laptopB', '조립 기계': 'controller',
  '로봇 앱': 'music', '시계 앱': 'cpu', 목소리: 'browser', 불빛: 'gateway', '소리 섞기': 'ram', '숫자 다듬기': 'svc', '다듬기 1': 'svc', '다듬기 2': 'svcB', '옛 버튼': 'server', 목쇼리: 'server',
  '부품 시장': 'hub', '사내 창고': 'stage', '열쇠 상자': 'flinger', '신분 창구': 'dns',
  '잠금 파일': 'queue', 성분표: 'queue', '구멍 목록': 'registry', '갱신 도구': 'scheduler', 시험: 'svcB',
});
export const legend = { ask: '부탁', answer: '답', write: '보내는 것' };
