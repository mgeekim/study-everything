import { APP_DB, books, customers, grow, legend, orders, query, scan, trayOf } from './shop.js';

const ORDERS = ['id', 'book_id', 'customer_id'];
const counts = [[1, 2], [2, 1], [3, 1]]; // customer_id, 주문 수
const light = (rows, at) => rows.map((cells, i) => ({ cells, then: [{ at: at + i * 0.5, state: 'new', note: '' }] }));
const behind = { at: [0, -210], back: true };
const grouped = {
  things: {},
  trays: [{ label: '고객별 묶음', lines: counts.map((cells, i) => ({ cells, at: 0.6 + [0, 1, 1.5][i], state: 'new' })), ...behind }, { label: 'orders 주문', lines: light(orders, 0.6), at: [0, 0] }],
  joins: orders.map((o, i) => ({ from: [1, i], to: [0, o[2] - 1], at: 0.8 + i * 0.5 })),
};
const names = counts.map(([id, n]) => [customers[id - 1][1], n]);
const many = scan(names, (r) => r[1] >= 2, { at: 1.2 });
const titled = scan(books, (b) => b[1].includes('의'));
const top = books.toSorted((a, b) => b[2] - a[2]);
const topLines = top.map((cells, i) => ({ cells, then: [i < 3 ? { at: 1.2 + i * 0.4, state: 'new', note: '' } : { at: 2.4, state: 'passed', note: '' }] }));
const people = customers.map((c) => [c[1], c[2], orders.find((o) => o[2] === c[0])?.[0] ?? null]);
const missing = scan(people, (r) => r[2] === null, { yes: 'NULL', no: '값 있음' });
const ORDER = [['FROM', '표를 고르고 잇기'], ['WHERE', '행 거르기'], ['GROUP BY', '묶기'], ['HAVING', '묶음 거르기'], ['SELECT', '열 고르기, 계산'], ['ORDER BY', '줄 세우기'], ['LIMIT', '앞에서 자르기']];
const inTurn = (rows) => rows.map((cells, i) => ({ cells, at: 0.4 + i * 0.5, state: 'new' }));

export const group = {
  id: 'group',
  title: '묶어서 묻기',
  summary: '고객별로 세고, 묶음을 거르고, 위에서 몇 개만 받습니다',
  legend,
  steps: [
    {
      kind: '문제', short: '전체 개수', title: '고객마다 몇 번 주문했을까요?',
      body: ['<code>COUNT(*)</code>는 주문이 모두 몇 건인지 알려 줍니다. 하지만 알고 싶은 것은 <strong>고객마다</strong> 몇 건인지입니다.', '고객 수만큼 <code>WHERE customer_id = …</code>를 되풀이할 수도 있지만, 고객이 만 명이면 만 번 물어야 합니다.'],
      ...APP_DB, packets: query(1, 2.4), sql: 'SELECT COUNT(*) FROM orders;',
      trays: [trayOf('orders 주문', light(orders, 1.2))], cards: [{ title: '결과', cols: ['COUNT(*)'], lines: grow([[4]], 3.4), check: true }],
    },
    {
      kind: '해결', short: 'GROUP BY', title: '같은 값끼리 묶어서 셉니다',
      body: ['<code>GROUP BY customer_id</code>는 고객 번호가 같은 행끼리 <strong>한 묶음</strong>으로 모읍니다.', '<code>COUNT</code>, <code>SUM</code>, <code>AVG</code>는 이제 전체가 아니라 묶음마다 계산됩니다. 결과도 묶음마다 한 행입니다.'],
      ...grouped, sql: 'SELECT customer_id, COUNT(*)\nFROM orders\nGROUP BY customer_id;',
      cards: [{ title: 'orders', cols: ORDERS, mark: ['customer_id'], lines: light(orders, 0.6) }, { title: '결과', cols: ['customer_id', 'COUNT(*)'], lines: grow(counts, 2.8, 0.3), check: true }],
    },
    {
      kind: '개념', short: '이름과 함께', title: 'JOIN한 결과도 묶을 수 있습니다',
      body: ['번호 대신 이름을 보고 싶다면 먼저 <code>JOIN</code>으로 고객을 붙이고, 그다음에 묶습니다.', '이름이 아니라 <code>customers.id</code>로 묶는 점이 중요합니다. 이름으로 묶으면 <strong>동명이인이 한 사람</strong>으로 합쳐집니다.'],
      ...grouped, sql: 'SELECT customers.name, COUNT(*)\nFROM orders\nJOIN customers\n  ON orders.customer_id = customers.id\nGROUP BY customers.id, customers.name;',
      cards: [{ title: '결과', cols: ['name', 'COUNT(*)'], lines: grow(names, 2.8, 0.3), check: true }],
    },
    {
      kind: '개념', short: 'HAVING', title: '묶은 뒤에 거릅니다',
      body: ['두 번 이상 주문한 고객만 보려면 <code>HAVING COUNT(*) &gt;= 2</code>를 붙입니다.', '<code>WHERE</code>는 묶기 <strong>전에</strong> 행을 거르고, <code>HAVING</code>은 묶은 <strong>뒤에</strong> 묶음을 거릅니다. 개수는 묶어야 알 수 있으니 <code>WHERE</code>에는 쓸 수 없습니다.'],
      ...APP_DB, packets: query(1, 3), sql: 'SELECT customers.name, COUNT(*)\nFROM orders\nJOIN customers\n  ON orders.customer_id = customers.id\nGROUP BY customers.id, customers.name\nHAVING COUNT(*) >= 2;',
      trays: [trayOf('고객별 묶음', many.map((l, i) => ({ ...l, tile: counts[i][1] })))], cards: [{ title: '고객별 묶음', cols: ['name', 'COUNT(*)'], mark: ['COUNT(*)'], lines: many, check: true }],
    },
    {
      kind: '개념', short: 'LIMIT', title: '위에서 몇 개만 받습니다',
      body: ['가장 비싼 책 세 권만 필요하다면 줄을 세운 뒤 <code>LIMIT 3</code>으로 자릅니다. 목록을 한 쪽씩 보여 줄 때도 씁니다.', '<code>ORDER BY</code> 없이 쓰면 <strong>어떤 세 권</strong>이 올지 알 수 없습니다. 둘은 함께 씁니다.'],
      ...APP_DB, packets: query(3, 2.8), sql: 'SELECT title, price FROM books\nORDER BY price DESC\nLIMIT 3;',
      trays: [trayOf('가격순 책', topLines)], cards: [{ title: '가격순', cols: ['title', 'price'], mark: ['price'], lines: topLines.map((l) => ({ ...l, cells: [l.cells[1], l.cells[2]] })), check: true, ordered: true }],
    },
    {
      kind: '개념', short: 'LIKE', title: '글자의 일부로 찾습니다',
      body: ['<code>LIKE</code>는 모양이 맞는 글자를 찾습니다. <code>%</code>는 “무엇이든, 몇 글자든”이라는 뜻입니다.', "<code>'%의%'</code>는 어디든 “의”가 들어간 제목입니다. <code>'파도%'</code>는 “파도”로 시작하는 제목입니다. 앞이 <code>%</code>면 시작 글자를 몰라 보통의 인덱스로는 <strong>빨리 찾기 어렵습니다</strong>."],
      ...APP_DB, packets: query(2, 3.8), sql: "SELECT * FROM books\nWHERE title LIKE '%의%';",
      trays: [trayOf('books 책', titled)], cards: [{ title: 'books', cols: ['id', 'title', 'price', 'stock'], mark: ['title'], lines: titled, check: true }],
    },
    {
      kind: '개념', short: 'NULL', title: '없는 값은 IS NULL로 찾습니다',
      body: ['한 번도 주문하지 않은 고객을 찾습니다. <code>LEFT JOIN</code>으로 붙이면 주문 번호가 <code>NULL</code>로 남는 고객입니다.', '<code>NULL</code>은 “모른다”에 가까워서 <code>= NULL</code>로 비교하면 <strong>참이 되지 않습니다</strong>. 꼭 <code>IS NULL</code>로 묻습니다.'],
      ...APP_DB, packets: query(1, 3.6), sql: 'SELECT customers.name, customers.city,\n       orders.id AS order_id\nFROM customers\nLEFT JOIN orders\n  ON orders.customer_id = customers.id\nWHERE orders.id IS NULL;',
      trays: [trayOf('고객과 주문', missing.map((l) => ({ ...l, tile: l.cells[2] ?? '-' })))],
      cards: [{ title: '고객과 주문', cols: ['name', 'city', 'order_id'], mark: ['order_id'], lines: missing, check: true }],
    },
    {
      kind: '개념', short: '처리 순서', title: '적는 순서와 처리하는 순서는 다릅니다',
      body: ['<code>SELECT</code>를 맨 앞에 적지만, 뜻으로는 표를 고르고(<code>FROM</code>) 행을 거른 뒤에야 열을 고릅니다.', '이 순서를 알면 <code>WHERE</code>에서 개수를 쓸 수 없는 이유와, <code>LIMIT</code>가 마지막인 이유가 보입니다. DB는 <strong>결과가 같다면</strong> 실제로는 더 빠른 순서로 처리하기도 합니다.'],
      things: {}, trays: [{ label: '처리 순서', at: [0, 0], lines: inTurn(ORDER.map((_, i) => [i + 1])) }],
      cards: [{ title: '뜻으로 본 순서', cols: ['', '하는 일'], lines: inTurn(ORDER.map(([a, b], i) => [`${i + 1}. ${a}`, b])) }],
    },
    {
      kind: '요약', short: '정리', title: '묶고, 거르고, 자릅니다',
      body: ['<dl class="terms"><dt>GROUP BY</dt><dd>값이 같은 행을 묶어 묶음마다 계산합니다</dd><dt>WHERE와 HAVING</dt><dd>묶기 전에 행을, 묶은 뒤에 묶음을 거릅니다</dd><dt>LIMIT</dt><dd>줄을 세운 뒤 앞에서 몇 개만 받습니다</dd><dt>LIKE, IS NULL</dt><dd>글자의 일부로, 없는 값으로 찾습니다</dd></dl>', '이제 물을 수 있는 것은 충분합니다. 다음에는 질문에 잘 답하는 표를 설계합니다.'],
      ...grouped,
    },
  ],
};
