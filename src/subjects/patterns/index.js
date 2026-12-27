import { box, iso, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { app } from './app.js';
import { assemble } from './assemble.js';
import { behave } from './behave.js';
import { create } from './create.js';
import { real } from './real.js';
import { tell } from './tell.js';
import { why } from './why.js';
import { wrap } from './wrap.js';

const at = (x, y) => iso(x, y, 12).join(' ');

export const patterns = {
  id: 'patterns',
  title: '디자인 패턴',
  summary: '카페 주문 앱을 고쳐 가며, 바뀌는 것을 떼어 놓는 이름난 풀이들',
  color: 'var(--iris)',
  // 자리는 그대로이고 끼우는 부품만 다르다
  art: () => [
    svg('path', { class: 'icon', d: `M${at(-6, 50)}L${at(-6, -40)}M${at(-6, -40)}L${at(56, -40)}` }),
    put(-6, -44, 12, box('violet', 26, 26, 16, 7)),
    put(-6, -44, 28, svg('g', {}, ...SHAPES.cup('gold'))),
    put(58, -44, 12, box('green', 22, 22, 16, 7)),
    put(-6, 56, 12, box('gold', 28, 22, 18, 7)),
  ],
  look: {
    names: {
      주문: 'receipt', 라테: 'cup', 주스: 'cup', 쿠키: 'cookie', '주문 화면': 'cartPhone', '담기 버튼': 'cartPhone', '손님 앱': 'cartPhone', 뷰: 'cartPhone', 키오스크: 'tv', '전화 주문': 'callPhone', 테스트: 'terminal', '테스트 1': 'terminal', '테스트 2': 'terminal',
      '음료 공장': 'machine', 서울점: 'store', 제주점: 'store', '뜨거운 세트': 'carton', '차가운 세트': 'carton', 번호표: 'console',
      '카드 결제': 'safe', '간편 결제': 'gridPhone', 결제: 'safe', '가짜 결제': 'carton', '새 결제사': 'bank', 카드사: 'bank', 어댑터: 'plug',
      샷: 'machine', 휘핑: 'cloud', '10% 할인': 'coupon', 쿠폰: 'coupon', '할인 객체': 'coupon', '할인 함수': 'braces', '아침 할인': 'clock', '단골 할인': 'heartPhone', '할인 공장': 'cog', '할인 틀': 'layers',
      프록시: 'gate', '사진 서버': 'frame', '주문 창구': 'clerk', 재고: 'cabinet', 알림: 'bell', '앞의 객체': 'connector', '뒤의 객체': 'cog',
      '가족 세트': 'carton', '아침 세트': 'carton', '준비 알림': 'bell', '할인 소식': 'coupon', 문자: 'chatPhone', 메일: 'papers',
      '결제 전': 'safe', '제조 중': 'machine', '담기 명령': 'papers', 장바구니: 'carton', '주방 화면': 'tv', 적립: 'heartPhone', 온도: 'thermometer', 얼음: 'ice', 가격: 'calculator', 중재자: 'console',
      직원: 'clerk', 점장: 'clerk', 본사: 'building', 이터레이터: 'belt', 보관함: 'safe', '포장비 계산': 'calculator', 그리고: 'scale', '아침?': 'clock', '단골?': 'heartPhone',
      '주문 처리': 'cog', 리포지터리: 'cabinet', 컨트롤러: 'clerk', 모델: 'receipt', 뷰모델: 'listPhone', 디스패처: 'gate', 스토어: 'cabinet', '담은 수': 'calculator', 합계: 'calculator', 기록: 'papers', '로그인 확인': 'lock',
    },
    tile: (label) => (/그림/.test(label) ? 'photo' : /파일|if/.test(label) ? 'sheet' : undefined),
    load: (p) => (/모습|담기/.test(p.tag ?? '') ? 'envelope' : /뚜껑/.test(p.tag ?? '') ? 'block' : 'cup'),
  },
  lessons: [why, create, wrap, assemble, behave, tell, app, real],
  soon: [],
};
