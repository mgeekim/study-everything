import { box, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { change } from './change.js';
import { error } from './error.js';
import { list } from './list.js';
import { shape } from './shape.js';
import { spec } from './spec.js';
import { twice } from './twice.js';
import { why } from './why.js';

export const api = {
  id: 'api',
  title: 'API 설계',
  summary: '다른 사람과 프로그램이 짐작하지 않고 쓰고, 바뀌어도 깨지지 않는 약속 만들기',
  color: 'var(--sage)',
  // 예매 창구와 그 앞에 줄을 선 요청
  art: () => [
    put(-14, -34, 12, svg('g', { transform: 'scale(1.35)' }, ...SHAPES.clerk('gold'))),
    ...[['blue', -40], ['green', 0], ['violet', 40]].map(([tone, x]) => put(x, 52, 12, box(tone, 15, 15, 14, 4))),
  ],
  look: {
    names: {
      극장: 'store', '극장 앱': 'cartPhone', '예매 창구': 'clerk', '옛 창구': 'clerk', '새 창구': 'clerk', '내부 기록': 'papers', 결제사: 'bank', 작업대: 'belt', '요금 계산': 'calculator',
      '약속 파일': 'papers', '설명 문서': 'books', '생성 도구': 'machine', '검사 도구': 'lens', '앱 코드': 'braces',
    },
    tile: (label) => (/칸/.test(label) ? 'sheet' : undefined),
    load: () => 'sheet',
  },
  lessons: [why, shape, list, error, twice, change, spec],
  soon: [],
};
