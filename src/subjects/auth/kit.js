// 로그인과 권한 레슨들이 함께 쓰는 배치와 도구. 예시는 가족 사진첩 서비스와, 거기서 사진을 받아 가는 인화 가게다
import { actors } from '../kit.js';

// 이름표 → 물체. 금색은 확인하는 곳, 회색은 사진을 가진 서버, 보라는 저장소와 인화 가게, 초록과 파랑은 회원의 기기
export const { place, line, split, call, back, give, pass, round, say, off } = actors({
  민지: 'minji', 준호: 'junho', 공격자: 'attacker', '낯선 사람': 'attacker',
  사진첩: 'server', '사진 창고': 'server', '회원 DB': 'db', '세션 저장소': 'etcd', '로그인 창구': 'controller', '사진첩 창구': 'controller', '로그인 확인': 'gateway', '권한 확인': 'stage',
  '인화 가게': 'svc', '퀴즈 앱': 'browser', '다른 창구': 'registry', 쇼핑몰: 'svcB', '가짜 사진첩': 'firewall', '해시 함수': 'cpu', '유출 목록': 'registry',
  휴대폰: 'kubelet', 노트북: 'laptop', '사진첩 앱': 'music', '사진첩 화면': 'music', '일정 앱': 'svc', '문서 앱': 'ram',
});
export const legend = { ask: '부탁', answer: '답', write: '건네는 것' };

// 브라우저를 쓰는 민지, 인화 가게, 로그인 창구가 서로 이어진 세모
export const TRIANGLE = place({ 민지: [-290, 290], '로그인 창구': [-290, 0], '인화 가게': [0, 0] }, ['민지', '인화 가게'], ['민지', '로그인 창구'], ['인화 가게', '로그인 창구']);
