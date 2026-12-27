// 클라우드 레슨들이 함께 쓰는 배치와 도구. 예시는 해마다 하루만 접수가 몰리는 달빛 마라톤의 접수 사이트다
import { actors } from '../kit.js';

// 이름표 → 물체. 회색은 빌린 서버, 금색은 클라우드가 해 주는 일과 도구, 보라와 초록은 저장하는 곳
export const { place, line, split, call, back, give, round, say, off } = actors({
  민지: 'minji', 준호: 'junho', 참가자들: 'customer', 공격자: 'attacker', '모르는 사람': 'attacker', '참가자 폰': 'music',
  '접수 서버': 'server', '서버 2': 'serverB', '연습 서버': 'serverB', '진짜 서버': 'server', '옛 버전': 'serverB', '새 버전': 'server', '싼 서버': 'serverB',
  '접수 DB': 'db', '대기 DB': 'etcd', 디스크: 'disk', '파일 창고': 'docs', '로드 밸런서': 'balancer',
  클라우드: 'registry', 계량기: 'controller', 청구서: 'browser', '접수 함수': 'svc', '접수 앱': 'svcB', '신분 창구': 'scheduler',
  '코드 저장소': 'queue', '설계 파일': 'ram', 도구: 'controller', '상태 장부': 'etcd', '민지 노트북': 'laptop', '준호 노트북': 'laptopB', '자동 빌드': 'kubelet', 보관함: 'cache',
  '예산 알림': 'scheduler', 시계: 'scheduler',
});
export const legend = { ask: '요청', answer: '응답', write: '데이터' };
