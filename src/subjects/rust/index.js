import { box, iso, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { borrow } from './borrow.js';
import { life } from './life.js';
import { own } from './own.js';
import { result } from './result.js';
import { share } from './share.js';
import { unsafe } from './unsafe.js';
import { where } from './where.js';
import { why } from './why.js';

const at = (x, y, z = 12) => iso(x, y, z).join(' ');

export const rust = {
  id: 'rust',
  title: 'Rust와 메모리 안전',
  summary: '주인, 빌림, 수명이라는 규칙으로 메모리 사고를 만들 때 막는 언어',
  color: 'var(--rust)',
  // 줄지은 메모리 칸과 그것을 지키는 자물쇠
  art: () => [
    ...[-66, -30, 6, 42].map((x, i) => put(x, -34, 12, box(['green', 'green', 'gold', 'white'][i], 15, 15, 16, 4))),
    svg('path', { class: 'icon', d: `M${at(6, -14)}L${at(6, 16)}` }),
    put(6, 46, 12, svg('g', { transform: 'scale(1.2)' }, ...SHAPES.lock('orange'))),
  ],
  look: {
    names: { 일기장: 'books', 컴파일러: 'gate', '일기 앱': 'terminal', 자물쇠: 'lock', '스레드 1': 'cog', '스레드 2': 'cog', 'C 라이브러리': 'cabinet', 사진첩: 'frame', '안전한 겉': 'wall' },
    load: (p) => (p.kind === 'write' ? 'sheet' : undefined),
  },
  lessons: [why, where, own, borrow, life, result, share, unsafe],
  soon: [],
};
