// 레슨들이 함께 쓰는 서점 데이터와, 표 장면을 만드는 작은 도구
import { answer, ask } from '../../story.js';
import { timeline } from '../kit.js';

export const books = [
  [1, '파도의 시간', 12000, 5],
  [2, '작은 서점의 밤', 15000, 0],
  [3, '별을 읽는 법', 18000, 3],
  [4, '고양이 사전', 22000, 7],
  [5, '새벽 산책', 9000, 2],
];
export const customers = [[1, '김민지', '서울'], [2, '이준호', '부산'], [3, '박서연', '서울'], [4, '김민지', '대구']];
export const orders = [[1, 1, 1], [2, 3, 1], [3, 4, 2], [4, 5, 3]]; // id, book_id, customer_id

export const ORDERS = ['id', 'book_id', 'customer_id'];

// 행에서 필요한 열만 남긴다
export const only = (rows, ...at) => rows.map((r) => at.map((i) => r[i]));

export const legend = { ask: '요청', answer: '응답' };
export const APP_DB = { things: { app: [0, 0], db: [0, -280] }, links: [['app', 'db']] };
// 민지와 준호가 앱 하나를 함께 쓴다
export const TWO = { things: { minji: [-290, -280], junho: [0, 0], app: [0, -280], db: [0, -560] }, links: [['minji', 'app'], ['junho', 'app'], ['app', 'db']] };

// DB 왼쪽 뒤로 늘어놓은 표. 마지막 행이 DB 바로 옆에 온다.
export const trayOf = (label, lines, y = -280, slots = lines.length) => ({ label, lines, slots, at: [-128 - (Math.max(slots, 1) - 1) * 62, y] });

export const still = (rows) => rows.map((cells) => ({ cells }));

// 표 두 개를 앞뒤로 놓고 번호가 같은 행끼리 잇는다
export const pair = (front, back) => [{ label: 'customers 고객', lines: back, at: [0, -210], back: true }, { label: 'orders 주문', lines: front, at: [0, 0] }];
export const linked = (at, each = 0.5) => orders.map((o, i) => ({ from: [1, i], to: [0, o[2] - 1], at: at + i * each }));
// 두 표의 행이 이어지는 선과 같은 시각에 켜진다
export const matched = (at) => ({
  front: orders.map((cells, i) => ({ cells, then: [{ at: at + i * 0.5, state: 'new', note: '' }] })),
  back: customers.map((cells) => {
    const first = orders.findIndex((o) => o[2] === cells[0]);
    return { cells, then: first < 0 ? [] : [{ at: at + first * 0.5, state: 'new', note: '' }] };
  }),
});

// 행을 차례로 검사해 통과와 탈락으로 나눈다. test는 행의 위치도 받는다.
export const scan = (rows, test, { at = 1.2, each = 0.45, yes = '통과', no = '탈락' } = {}) =>
  rows.map((cells, i) => ({
    cells,
    then: [{ at: at + i * each, state: 'checking', note: '확인 중' }, { at: at + (i + 1) * each, ...(test(cells, i) ? { state: 'new', note: yes } : { state: 'passed', note: no }) }],
  }));

// 행이 하나씩 나타난다
export const grow = (rows, at, each = 0.25, note = '') => rows.map((cells, i) => ({ cells, at: at + i * each, state: 'new', note }));

// 앱이 묻고, DB가 count개의 행을 돌려준다
export const query = (count, back, tag = 'SQL') => [ask('app', 'db', 0, tag), ...Array.from({ length: count }, (_, i) => answer('db', 'app', back + i * 0.22))];

// 블록과 카드의 줄이 같은 시각에 함께 나타난다
export const line = (label, title, cols, rows) => ({
  things: {}, trays: [{ label, at: [0, 0], lines: rows.map(([name], i) => ({ cells: [name], at: 0.4 + i * 0.6, state: 'new' })) }],
  cards: [{ title, cols, lines: timeline(rows.map(([, cells], i) => [cells, 0.4 + i * 0.6])) }],
});
