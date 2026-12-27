// 디자인 패턴 레슨들이 함께 쓰는 배치와 도구. 예시는 작은 카페의 주문 앱이다
import { answer, ask, write } from '../../story.js';
import { along, trip } from '../kit.js';

// 이름표 → 물체. 색에 뜻이 있다: 파랑은 부르는 쪽, 금색은 가운데 객체, 보라는 원래 있던 부품, 초록은 새로 더한 부품, 회색은 앱 바깥
const CAST = {
  민지: 'minji', 준호: 'junho',
  '주문 화면': 'music', '담기 버튼': 'music', 테스트: 'music', 뷰: 'music', '손님 앱': 'music', 키오스크: 'cpu', '전화 주문': 'ram',
  주문: 'gateway', 라테: 'queue', 홍차: 'svc', 주스: 'kubelet', 쿠키: 'svc',
  '음료 공장': 'controller', 서울점: 'svc', 제주점: 'browser', '뜨거운 세트': 'firewall', '차가운 세트': 'kubelet', 번호표: 'controller', '테스트 1': 'serverB', '테스트 2': 'server',
  '카드 결제': 'ram', '간편 결제': 'browser', '할인 객체': 'ram', '할인 함수': 'browser', '새 결제사': 'server', 어댑터: 'browser',
  샷: 'browser', 휘핑: 'kubelet', '10% 할인': 'browser', 쿠폰: 'kubelet', 프록시: 'controller', '사진 서버': 'server',
  '주문 창구': 'browser', 재고: 'svc', 결제: 'ram', 알림: 'svcB', '앞의 객체': 'controller', '뒤의 객체': 'queue',
  '가족 세트': 'gateway', '아침 세트': 'controller', '준비 알림': 'scheduler', '할인 소식': 'controller', 문자: 'svc', 메일: 'browser',
  '아침 할인': 'ram', '단골 할인': 'browser', '결제 전': 'svc', '제조 중': 'ram', '담기 명령': 'browser', 장바구니: 'queue',
  '주방 화면': 'ram', 적립: 'browser', 온도: 'cpu', 얼음: 'svc', 가격: 'ram', 중재자: 'controller',
  직원: 'svc', 점장: 'ram', 본사: 'queue', 이터레이터: 'controller', 보관함: 'cpu', '포장비 계산': 'browser', 그리고: 'controller', '아침?': 'ram', '단골?': 'svc',
  카드사: 'server', '가짜 결제': 'browser', '주문 처리': 'controller', 리포지터리: 'browser', DB: 'db', 컨트롤러: 'controller', 모델: 'queue', 뷰모델: 'browser', 디스패처: 'controller', 스토어: 'queue',
  '담은 수': 'ram', 합계: 'svc', 기록: 'cpu', '로그인 확인': 'svc', '할인 공장': 'controller', '할인 틀': 'browser',
};
export const id = (name) => CAST[name];
// 한 단계에 놓은 두 이름이 같은 물체를 쓰면 하나가 조용히 사라지므로 바로 알린다
const distinct = (names) => {
  if (new Set(names.map(id)).size < names.length || !names.every(id)) throw new Error(`물체가 겹치거나 없음: ${names}`);
};

export const legend = { ask: '부르기', answer: '답' };
export const withGoods = { ...legend, write: '건네는 물건' };

// 이름표로 물체를 놓는다. 선은 [이름, 이름, 비킬 거리, [생기는 시각, 사라지는 시각]]
export const place = (spots, ...links) => {
  distinct(Object.keys(spots));
  return {
    things: Object.fromEntries(Object.entries(spots).map(([name, at]) => [id(name), at])),
    labels: Object.fromEntries(Object.keys(spots).map((name) => [id(name), name])),
    links: links.map(([a, b, ...rest]) => [id(a), id(b), ...rest]),
  };
};
// 앞에서 뒤로 한 줄
export const line = (...names) => place(Object.fromEntries(names.map((n, i) => [n, [0, i * -280]])), ...names.slice(1).map((n, i) => [names[i], n]));
// 가운데 하나에서 왼쪽과 뒤로 갈라지는 모양. 선이 보이는 시간을 따로 줄 수 있다
export const split = (center, left, back, leftShown, backShown) => place({ [center]: [0, 0], [left]: [-290, 0], [back]: [0, -290] }, [center, left, undefined, leftShown], [center, back, undefined, backShown]);

export const call = (from, to, at, tag) => ask(id(from), id(to), at, tag);
export const back = (from, to, at, tag) => answer(id(from), id(to), at, tag);
export const give = (from, to, at, tag) => write(id(from), id(to), at, tag);
export const pass = (names, at, tag) => along(names.map(id), at, tag);
export const round = (names, at, tag, result) => trip(names.map(id), at, tag, result);
export const say = (on, at, text, until, tone) => ({ on: id(on), at, text, until, tone });
