import { answer, ask } from '../../story.js';
import { APP_DB, books, customers, grow, legend, only, orders, still, trayOf } from './shop.js';

const ORDERS = ['id', 'book_id', 'customer_id'];
const items = [[1, 1, 1], [1, 3, 2], [2, 3, 1]]; // order_id, book_id, quantity
const ITEMS = `CREATE TABLE order_items (order_id INTEGER REFERENCES orders(id), book_id INTEGER REFERENCES books(id), quantity INTEGER, price INTEGER, PRIMARY KEY (order_id, book_id));
INSERT INTO order_items VALUES (1, 1, 1, 12000), (1, 3, 2, 18000), (2, 3, 1, 18000);`;
const behind = { at: [0, -210], back: true };
const light = (rows, on, at = 0.8) => rows.map((cells, i) => ({ cells, then: on.includes(i) ? [{ at: at + on.indexOf(i) * 0.5, state: 'new', note: '' }] : [] }));
const between = {
  things: {},
  trays: [{ label: 'books 책', lines: light(books, [0, 2]), ...behind }, { label: 'order_items', lines: light(only(items, 0, 1), [0, 1, 2]), at: [0, 0] }],
  joins: items.map((r, i) => ({ from: [1, i], to: [0, r[1] - 1], at: 0.8 + i * 0.5 })),
};
const squeezed = orders.map((cells, i) => ({ cells, then: i ? [] : [{ at: 1.2, state: 'bad', note: '한 칸에 둘', cells: [1, '1, 3', 1] }] }));
const cheaper = books.slice(0, 3).map(([id, title, price], i) => ({ cells: [id, title, price], then: i ? [] : [{ at: 1.2, state: 'checking', note: '지금 가격', cells: [id, title, 10000] }] }));
const priced = [[1, 1, 12000], [1, 3, 18000], [2, 3, 18000]].map((cells, i) => ({ cells, then: i ? [] : [{ at: 2, state: 'new', note: '그때 가격' }] }));
const MEMBERS = "CREATE TABLE members (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, points INTEGER CHECK (points >= 0)); INSERT INTO members VALUES (1, 'mj@shop.com', 300), (2, 'jh@shop.com', 0);";
const members = [...still([[1, 'mj@shop.com', 300], [2, 'jh@shop.com', 0]]), { cells: [3, 'mj@shop.com', 0], at: 1.2, state: 'bad', note: '거절' }];
const widened = books.map(([id, title]) => ({ cells: [id, title, ''], then: [{ at: 1.2, state: 'new', note: '', cells: [id, title, null] }] }));

export const design = {
  id: 'design',
  title: '표 설계하기',
  summary: '여러 개가 여러 개와 이어질 때, 지켜야 할 규칙, 구조를 바꾸는 방법',
  legend,
  steps: [
    {
      kind: '문제', short: '한 칸에 둘', title: '한 주문에 책을 두 권 담고 싶습니다',
      body: ['지금 <code>orders</code>에는 책 번호 칸이 하나뿐입니다. 한 칸에 “1, 3”이라고 적으면 될까요?', '그러면 DB는 이것을 번호가 아니라 글자로 봅니다. 외래키로 확인할 수도, 3번 책의 주문을 바로 찾을 수도 없습니다. <strong>한 칸에는 값 하나</strong>만 둡니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '책 두 권')],
      trays: [trayOf('orders 주문', squeezed)], cards: [{ title: 'orders', cols: ORDERS, mark: ['book_id'], lines: squeezed }],
    },
    {
      kind: '해결', short: '사이의 표', title: '사이에 표를 하나 더 둡니다',
      body: ['주문과 책 사이에 <code>order_items</code>를 만듭니다. <strong>어느 주문에 어느 책이 몇 권</strong>인지 한 행에 하나씩 적습니다.', '책이 세 권이면 행이 세 개입니다. 이제 <code>orders</code>에는 책 번호를 두지 않아도 됩니다. 기본키는 두 열을 합쳐 정해, 같은 주문에 같은 책이 두 번 들어가지 않게 합니다.'],
      ...between, sql: 'CREATE TABLE order_items (\n  order_id INTEGER REFERENCES orders(id),\n  book_id  INTEGER REFERENCES books(id),\n  quantity INTEGER,\n  PRIMARY KEY (order_id, book_id)\n);',
      cards: [{ title: 'order_items', cols: ['order_id', 'book_id', 'quantity'], lines: light(items, [0, 1, 2]) }],
    },
    {
      kind: '개념', short: '다대다', title: '여러 개가 여러 개와 이어집니다',
      body: ['한 주문에 책이 여러 권이고, 한 책도 여러 주문에 들어갑니다. 이런 관계를 <strong>다대다</strong>라고 하고, 사이의 표로 풀어냅니다.', '읽을 때는 <code>JOIN</code>으로 다시 합칩니다. 1번 주문에 든 책을 찾아봅니다.'],
      ...between, setup: ITEMS, sql: 'SELECT books.title, order_items.quantity\nFROM order_items\nJOIN books\n  ON order_items.book_id = books.id\nWHERE order_items.order_id = 1;',
      cards: [{ title: '1번 주문의 책', cols: ['title', 'quantity'], lines: grow([['파도의 시간', 1], ['별을 읽는 법', 2]], 2.4, 0.4), check: true }],
    },
    {
      kind: '개념', short: '세 가지 관계', title: '관계에 따라 번호를 두는 곳이 다릅니다',
      body: ['표를 그리기 전에 “하나에 몇 개가 이어지나?”를 <strong>양쪽에서</strong> 물어봅니다.', '고객 한 명에 주문은 여러 건, 주문 한 건에 고객은 한 명입니다. 그래서 여러 개인 쪽, 곧 주문에 고객 번호를 둡니다.'],
      things: {}, trays: [{ label: 'customers 고객', lines: light(customers, [0, 1, 2]), ...behind }, { label: 'orders 주문', lines: light(orders, [0, 1, 2, 3]), at: [0, 0] }],
      joins: orders.map((o, i) => ({ from: [1, i], to: [0, o[2] - 1], at: 0.8 + i * 0.5 })),
      cards: [{ title: '관계의 종류', cols: ['관계', '예', '번호를 두는 곳'], lines: still([['일대일', '회원과 프로필', '한쪽'], ['일대다', '고객과 주문', '여러 개인 쪽'], ['다대다', '주문과 책', '사이의 표']]) }],
    },
    {
      kind: '개념', short: '그때의 값', title: '지금의 값과 그때의 값은 다릅니다',
      body: ['「파도의 시간」을 10,000원으로 내렸습니다. 주문이 책의 가격을 가리키기만 한다면 <strong>지난 주문의 금액까지</strong> 바뀌어 보입니다.', '그래서 주문 항목에는 팔 때의 가격을 따로 적습니다. 반복처럼 보이지만 “책의 지금 가격”과 “그때 판 가격”은 서로 다른 사실입니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '가격 변경')], setup: ITEMS, sql: 'UPDATE books SET price = 10000\nWHERE id = 1;',
      trays: [trayOf('books 책', cheaper)],
      cards: [{ title: 'books', cols: ['id', 'title', 'price'], mark: ['price'], lines: cheaper, check: 'SELECT id, title, price FROM books WHERE id <= 3' }, { title: 'order_items', cols: ['order_id', 'book_id', 'price'], mark: ['price'], lines: priced, check: 'SELECT order_id, book_id, price FROM order_items' }],
    },
    {
      kind: '개념', short: '제약 조건', title: '잘못된 값은 들어오지 못하게 합니다',
      body: ['<code>NOT NULL</code>은 빈 값을, <code>UNIQUE</code>는 겹치는 값을, <code>CHECK</code>는 조건에 맞지 않는 값을 막습니다.', '회원 표의 이메일에는 <code>UNIQUE</code>가 있어 같은 이메일로 또 가입할 수 없습니다. 앱에서도 확인하지만, 규칙을 표에 두면 <strong>어느 앱이 넣든</strong> 지켜집니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '회원 추가'), answer('db', 'app', 1.9, '오류')],
      setup: MEMBERS, sql: "INSERT INTO members (id, email, points)\nVALUES (3, 'mj@shop.com', 0);", error: /UNIQUE constraint failed/,
      trays: [trayOf('members 회원', members)],
      cards: [{ title: 'members', cols: ['id', 'email', 'points'], types: ['', 'NOT NULL UNIQUE', 'CHECK'], mark: ['email'], lines: members, check: 'SELECT * FROM members' }],
    },
    {
      kind: '개념', short: '정규화', title: '한 사실은 한 곳에만 적습니다',
      body: ['같은 사실이 여러 곳에 있으면 언젠가 서로 달라집니다. 이를 막으려고 표를 나누는 일을 <strong>정규화</strong>라고 합니다. 고객 정보를 따로 떼어 낸 것도 정규화입니다.', '반대로 읽는 속도를 위해 일부러 반복해 두기도 합니다(<strong>반정규화</strong>). 주문 수를 고객 표에 함께 적어 두는 식입니다. 대신 두 곳을 늘 함께 고쳐야 합니다. 먼저 나누고, 필요할 때만 합치세요.'],
      things: {}, trays: [{ label: 'customers 고객', lines: still(customers), ...behind }, { label: 'orders 주문', lines: still(orders), at: [0, 0] }],
      cards: [{ title: '무엇을 얻고 잃나', cols: ['', '정규화', '반정규화'], lines: still([['고치기', '한 곳만', '여러 곳'], ['읽기', 'JOIN 필요', '바로 읽음'], ['어긋날 위험', '낮음', '높음']]) }],
    },
    {
      kind: '개념', short: '구조 바꾸기', title: '표의 모양은 나중에 바꿀 수 있습니다',
      body: ['<code>ALTER TABLE</code>로 열을 더하면, 이미 있던 행의 새 칸은 <code>NULL</code>이 됩니다.', '이런 변경을 파일로 적어 순서대로 적용하는 방식을 <strong>마이그레이션</strong>이라고 합니다. 파일을 코드와 함께 두면 모든 DB가 같은 순서로 같은 모양이 됩니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '열 추가')], sql: 'ALTER TABLE books\nADD COLUMN isbn TEXT;',
      trays: [trayOf('books 책', widened)], cards: [{ title: 'books', cols: ['id', 'title', 'isbn'], mark: ['isbn'], lines: widened, check: 'SELECT id, title, isbn FROM books' }],
    },
    {
      kind: '요약', short: '정리', title: '좋은 표를 그리는 질문',
      body: ['<dl class="terms"><dt>한 칸에 값이 하나인가?</dt><dd>여러 개라면 표를 나눕니다</dd><dt>하나에 몇 개가 이어지나?</dt><dd>다대다라면 사이에 표를 둡니다</dd><dt>같은 사실이 두 번 적혔나?</dt><dd>한 곳으로 모읍니다. 그때의 값은 따로 남깁니다</dd><dt>어떤 값은 안 되나?</dt><dd>제약 조건으로 적어 둡니다</dd></dl>', '표가 갖춰졌습니다. 다음에는 여러 변경을 안전하게 묶고, 빨리 찾는 방법을 봅니다.'],
      ...between,
    },
  ],
};
