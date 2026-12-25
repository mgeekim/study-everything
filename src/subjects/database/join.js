import { answer, ask } from '../../story.js';
import { APP_DB, books, customers, grow, orders, still, trayOf } from './shop.js';

const person = (o) => customers[o[2] - 1];
const wide = orders.map((o) => [o[0], person(o)[1], person(o)[2], books[o[1] - 1][1]]);
const WIDE = ['id', 'name', 'city', 'book'];
const repeated = wide.map((cells) => ({ cells, then: cells[1] === '김민지' ? [{ at: 0.9, state: 'checking', note: '또 저장' }] : [] }));
const broken = wide.map((cells, i) => ({ cells, then: [[{ at: 1.2, state: 'new', note: '고침', cells: [1, '김민지', '인천', cells[3]] }], [{ at: 2.2, state: 'bad', note: '그대로' }]][i] ?? [] }));

// 표 두 개를 앞뒤로 놓고 번호가 같은 행끼리 잇는다
const pair = (front, back) => [{ label: 'customers 고객', lines: back, at: [0, -210], back: true }, { label: 'orders 주문', lines: front, at: [0, 0] }];
const linked = (at, each = 0.5) => orders.map((o, i) => ({ from: [1, i], to: [0, o[2] - 1], at: at + i * each }));
const ORDERS = ['id', 'book_id', 'customer_id'];
const PEOPLE = ['id', 'name', 'city'];
const matched = (at) => ({
  front: orders.map((cells, i) => ({ cells, then: [{ at: at + i * 0.5, state: 'new', note: '' }] })),
  back: customers.map((cells) => {
    const first = orders.findIndex((o) => o[2] === cells[0]);
    return { cells, then: first < 0 ? [] : [{ at: at + first * 0.5, state: 'new', note: '' }] };
  }),
});
const m = matched(0.8);
const lonely = (state, note) => m.back.map((l, i) => (i === 3 ? { ...l, then: [{ at: 3, state, note }] } : l));
const joined = orders.map((o) => [o[0], person(o)[1], person(o)[2]]);
const left = [['김민지', '서울', 1], ['김민지', '서울', 2], ['이준호', '부산', 3], ['박서연', '서울', 4], ['김민지', '대구', null]];
const moved = customers.map((cells, i) => ({ cells, then: i ? [] : [{ at: 1.6, state: 'new', note: '고침', cells: [1, '김민지', '인천'] }] }));
const strange = [...still(orders), { cells: [5, 1, 99], at: 1.2, state: 'bad', note: '거절' }];

export const join = {
  id: 'join',
  title: '표 연결하기',
  summary: '반복되는 정보를 나누고, 외래키로 잇고, JOIN으로 합칩니다',
  legend: { ask: '요청', answer: '응답' },
  steps: [
    {
      kind: '문제', short: '반복', title: '같은 고객 정보를 계속 적습니다',
      body: ['주문 표 하나에 고객 이름과 도시까지 모두 적었습니다.', '김민지 고객이 주문할 때마다 이름과 도시가 <strong>또 저장됩니다</strong>.'],
      ...APP_DB, trays: [trayOf('orders 주문', repeated)], cards: [{ title: 'orders', cols: WIDE, lines: repeated }],
    },
    {
      kind: '문제', short: '어긋남', title: '한 곳만 고치면 어긋납니다',
      body: ['김민지 고객이 인천으로 이사했습니다. 그런데 1번 주문만 고치고 2번 주문은 빠뜨렸습니다.', '이제 어느 도시가 맞는지 <strong>데이터만 보고는 알 수 없습니다</strong>.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '도시 수정')], trays: [trayOf('orders 주문', broken)], cards: [{ title: 'orders', cols: WIDE, mark: ['city'], lines: broken }],
    },
    {
      kind: '해결', short: '나누기', title: '고객 정보는 한 곳에만 둡니다',
      body: ['고객은 <code>customers</code>에, 주문은 <code>orders</code>에 나눠 담습니다. 주문에는 고객의 <strong>번호만</strong> 적습니다.', '이제 이사하면 고객 표의 <strong>한 행만</strong> 고치면 됩니다.'],
      things: {}, trays: pair(still(orders), moved),
      sql: "UPDATE customers SET city = '인천'\nWHERE id = 1;",
      cards: [{ title: 'customers', cols: PEOPLE, lines: moved, check: 'SELECT * FROM customers' }, { title: 'orders', cols: ORDERS, mark: ['customer_id'], lines: still(orders), check: 'SELECT * FROM orders' }],
    },
    {
      kind: '개념', short: '외래키', title: '번호가 다른 표의 행을 가리킵니다',
      body: ['<code>orders.customer_id</code>는 <code>customers.id</code>를 가리킵니다. 이런 열을 <strong>외래키</strong>(foreign key)라고 합니다.', '1번과 2번 주문이 모두 1번 고객을 가리킵니다. 고객 한 명이 여러 번 주문할 수 있기 때문입니다. 이런 관계를 <strong>일대다</strong>라고 부릅니다.'],
      things: {}, trays: pair(m.front, m.back), joins: linked(0.8),
      cards: [{ title: 'customers', cols: PEOPLE, mark: ['id'], lines: m.back }, { title: 'orders', cols: ORDERS, mark: ['customer_id'], lines: m.front }],
    },
    {
      kind: '해결', short: '없는 고객', title: '없는 번호는 가리킬 수 없습니다',
      body: ['99번 고객은 없습니다. 외래키로 정해 두면 이런 주문은 DB가 거절합니다.', '반대로 주문이 남아 있는 고객을 지우려 할 때도 기본적으로 막아 줍니다. 주인 없는 주문이 생기지 않습니다.', 'SQLite는 이 검사가 기본으로 꺼져 있어, 연결할 때마다 <code>PRAGMA foreign_keys = ON</code>으로 켭니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '주문 추가'), answer('db', 'app', 1.9, '오류')],
      sql: 'INSERT INTO orders\n  (id, book_id, customer_id)\nVALUES (5, 1, 99);', error: /FOREIGN KEY constraint failed/,
      trays: [trayOf('orders 주문', strange)], cards: [{ title: 'orders', cols: ORDERS, mark: ['customer_id'], lines: strange, check: 'SELECT * FROM orders' }],
    },
    {
      kind: '해결', short: 'JOIN', title: 'JOIN이 짝을 찾아 이어 붙입니다',
      body: ['나눠 담은 정보를 함께 보고 싶을 때 <code>JOIN</code>을 씁니다. <code>ON</code> 뒤에는 짝을 찾는 조건을 적습니다.', '주문의 <code>customer_id</code>와 고객의 <code>id</code>가 같은 행끼리 한 줄이 됩니다. <strong>저장은 나눠서, 볼 때는 합쳐서</strong>입니다.'],
      things: {}, trays: pair(m.front, m.back), joins: linked(0.8),
      sql: 'SELECT orders.id, customers.name,\n       customers.city\nFROM orders\nJOIN customers\n  ON orders.customer_id = customers.id;',
      cards: [{ title: '결과', cols: PEOPLE, lines: grow(joined, 1.1, 0.5), check: true }],
    },
    {
      kind: '문제', short: '빠진 고객', title: '주문하지 않은 고객은 어디 갔을까요?',
      body: ['대구에 사는 4번 김민지 고객이 결과에 없습니다. 이 고객을 가리키는 주문이 하나도 없기 때문입니다.', '<code>JOIN</code>은 <strong>양쪽에 짝이 있는 행</strong>만 돌려줍니다.'],
      things: {}, trays: pair(m.front, lonely('checking', '짝 없음')), joins: linked(0.8),
      cards: [{ title: 'customers', cols: PEOPLE, mark: ['id'], lines: lonely('checking', '짝 없음') }, { title: 'orders', cols: ORDERS, mark: ['customer_id'], lines: m.front }],
    },
    {
      kind: '개념', short: 'LEFT JOIN', title: 'LEFT JOIN은 왼쪽 표를 모두 남깁니다',
      body: ['<code>FROM</code>에 적은 <code>customers</code>가 왼쪽 표입니다. 짝이 없어도 고객은 결과에 남습니다.', '채울 값이 없는 칸은 <code>NULL</code>이 됩니다. 0이나 빈 글자가 아니라 <strong>값이 없다</strong>는 표시입니다.'],
      things: {}, trays: pair(m.front, lonely('new', '')), joins: linked(0.8),
      sql: 'SELECT customers.name, customers.city,\n       orders.id AS order_id\nFROM customers\nLEFT JOIN orders\n  ON orders.customer_id = customers.id;',
      cards: [{ title: '결과', cols: ['name', 'city', 'order_id'], lines: grow(left, 1.1, 0.5).map((l, i) => (i === 4 ? { ...l, note: '짝 없음' } : l)), check: true }],
    },
    {
      kind: '요약', short: '정리', title: '나눠서 저장하고, 합쳐서 봅니다',
      body: ['<dl class="terms"><dt>표를 나눌 때</dt><dd>같은 정보를 두 번 적고 있다면 다른 표로 옮깁니다</dd><dt>외래키</dt><dd>다른 표의 기본키를 가리킵니다</dd><dt>JOIN</dt><dd>짝이 있는 행만 합칩니다</dd><dt>LEFT JOIN</dt><dd>왼쪽 표의 행을 모두 남깁니다</dd></dl>', '새 표를 설계할 때는 “이 표는 무엇 하나에 대한 표인가?”를 먼저 물어보세요.'],
      things: {}, trays: pair(m.front, m.back), joins: linked(0.8),
    },
  ],
};
