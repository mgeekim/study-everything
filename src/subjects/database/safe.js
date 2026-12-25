import { answer, ask, write } from '../../story.js';
import { APP_DB, books, only, orders, query, scan, still, trayOf } from './shop.js';

const STOCK = ['id', 'title', 'stock'];
const ORDERS = ['id', 'book_id', 'customer_id'];
const star = books[2]; // 별을 읽는 법, 재고 3
const CHECK = 'SELECT id, title, stock FROM books WHERE id = 3';
const stock = (then) => [{ cells: [3, star[1], 3], then }];
const newOrder = (at, more) => [...still(orders.slice(2)), { cells: [5, 3, 2], at, ...more }];
const two = (stockLines, orderLines) => [
  { label: 'books 책', at: [-476, -350], lines: books.map((cells, i) => (i === 2 ? { cells, then: stockLines[0].then } : { cells })) },
  { label: 'orders 주문', at: [-476, -210], lines: [...still(orders.slice(0, 2)), ...orderLines] },
];
const both = (stockLines, orderLines) => ({
  trays: two(stockLines, orderLines),
  cards: [{ title: 'books (3번 책)', cols: STOCK, lines: stockLines, check: CHECK }, { title: 'orders (최근 주문)', cols: ORDERS, lines: orderLines, check: 'SELECT * FROM orders WHERE id > 2' }],
});
const TWO = { things: { minji: [-290, -280], junho: [0, 0], app: [0, -280], db: [0, -560] }, links: [['minji', 'app'], ['junho', 'app'], ['app', 'db']] };

const crashed = stock([{ at: 1.2, state: 'bad', note: '줄었음', cells: [3, star[1], 2] }]);
const done = stock([{ at: 2, state: 'checking', note: '확정 전', cells: [3, star[1], 2] }, { at: 4.2, state: 'new', note: '확정' }]);
const undone = stock([{ at: 2, state: 'checking', note: '확정 전', cells: [3, star[1], 2] }, { at: 4.2, state: 'new', note: '되돌림', cells: [3, star[1], 3] }]);

const more = [...books.map((b) => [b[0], b[1]]), [6, '가을 편지'], [7, '바다 지도'], [8, '하늘 정원']];
const MORE = "INSERT INTO books VALUES (6, '가을 편지', 13000, 4), (7, '바다 지도', 16000, 1), (8, '하늘 정원', 14000, 6);";
const FIND = "SELECT id, title FROM books\nWHERE title = '바다 지도';";
const slow = scan(more, (b) => b[0] === 7, { each: 0.5, yes: '찾음', no: '아님' });
const list = more.toSorted((a, b) => (a[1] < b[1] ? -1 : 1)).map(([id, title]) => ({ cells: [title, id], tile: title[0] }));
const look = { 3: [1.2, 'passed', '더 앞쪽'], 1: [1.9, 'passed', '더 뒤쪽'], 2: [2.6, 'new', '찾음'] };
const index = list.map((l, i) => (look[i] ? { ...l, then: [{ at: look[i][0], state: 'checking', note: '확인 중' }, { at: look[i][0] + 0.6, state: look[i][1], note: look[i][2] }] } : l));
const rows = more.map((cells) => ({ cells, then: cells[0] === 7 ? [{ at: 3.8, state: 'new', note: '' }] : [] }));
const grown = [...still(more), { cells: [9, '밤의 기차'], at: 1.2, state: 'new', note: '추가됨' }];
const listed = [...grown.map((l) => l.cells)].toSorted((a, b) => (a[1] < b[1] ? -1 : 1)).map(([id, title]) => ({ cells: [title, id], tile: title[0], ...(id === 9 ? { at: 2.2, state: 'new', note: '여기도 추가' } : {}) }));
const shelf = (table, sorted) => [{ label: '인덱스 (제목순)', lines: sorted, at: [0, -210], back: true }, { label: 'books 책', lines: table, at: [0, 0] }];

export const safe = {
  id: 'safe',
  title: '안전하고 빠르게',
  summary: '함께 성공하거나 함께 취소하는 트랜잭션, 빨리 찾는 인덱스',
  legend: { ask: '요청', answer: '응답', write: '전하지 못한 요청' },
  steps: [
    {
      kind: '문제', short: '반쪽 주문', title: '주문 하나에 할 일이 두 가지입니다',
      body: ['「별을 읽는 법」을 팔면 <strong>재고를 1 줄이고</strong>, <strong>주문을 추가</strong>해야 합니다.', '재고만 줄인 순간 앱이 꺼졌습니다. 책은 한 권 사라졌는데 주문 기록은 없습니다. 각각의 SQL은 멀쩡했지만 둘 사이가 끊겼습니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '재고 -1'), { ...write('app', 'db', 1.6, '주문 추가'), stop: 0.5 }],
      off: { app: 2.1 }, notes: [{ on: 'app', at: 2.1, text: '꺼짐!', tone: 'bad' }],
      sql: 'UPDATE books SET stock = stock - 1\nWHERE id = 3;', ...both(crashed, still(orders.slice(2))),
    },
    {
      kind: '해결', short: '트랜잭션', title: '둘을 하나로 묶습니다',
      body: ['<code>BEGIN</code>부터 <code>COMMIT</code>까지를 하나로 묶은 것이 <strong>트랜잭션</strong>입니다.', '<code>COMMIT</code> 전의 변경은 아직 확정되지 않은 상태입니다. <code>COMMIT</code>이 성공하면 둘 다 한꺼번에 확정됩니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, 'BEGIN'), ask('app', 'db', 1, '재고 -1'), ask('app', 'db', 2, '주문 추가'), ask('app', 'db', 3.2, 'COMMIT'), answer('db', 'app', 4.4, '확정')],
      sql: 'BEGIN;\nUPDATE books SET stock = stock - 1\nWHERE id = 3;\nINSERT INTO orders VALUES (5, 3, 2);\nCOMMIT;',
      ...both(done, newOrder(3, { state: 'checking', note: '확정 전', then: [{ at: 4.2, state: 'new', note: '확정' }] })),
    },
    {
      kind: '해결', short: '되돌리기', title: '실패하면 없던 일로 합니다',
      body: ['도중에 문제가 생기면 <code>ROLLBACK</code>으로 묶음 전체를 취소합니다. 줄였던 재고도 원래대로 돌아옵니다.', '앱이나 DB가 갑자기 꺼져도 마찬가지입니다. <code>COMMIT</code>되지 않은 묶음은 DB가 취소하므로 <strong>반쪽 주문이 남지 않습니다</strong>.'],
      ...APP_DB, packets: [ask('app', 'db', 0, 'BEGIN'), ask('app', 'db', 1, '재고 -1'), ask('app', 'db', 3.2, 'ROLLBACK'), answer('db', 'app', 4.4, '취소됨')],
      sql: 'BEGIN;\nUPDATE books SET stock = stock - 1\nWHERE id = 3;\nROLLBACK;', ...both(undone, still(orders.slice(2))),
    },
    {
      kind: '문제', short: '마지막 한 권', title: '한 권을 두 사람에게 팔았습니다',
      body: ['재고가 1권 남았습니다. 앱이 민지와 준호의 요청을 동시에 처리하면서, 둘 다 재고를 읽고 “1권 있다”고 판단했습니다.', '그래서 둘 다 팔고 재고를 0으로 저장합니다. DB를 써도 <strong>읽고 나서 판단하고 쓰는 사이</strong>에 다른 요청이 끼어들 수 있습니다.'],
      ...TWO,
      packets: [ask('minji', 'app', 0, '민지'), ask('junho', 'app', 0.2, '준호'), ask('app', 'db', 1.3, '재고?'), ask('app', 'db', 1.6, '재고?'), answer('db', 'app', 2.8, '1권'), answer('db', 'app', 3.1, '1권'), ask('app', 'db', 4.6, '0으로 저장'), ask('app', 'db', 5.2, '0으로 저장'), answer('app', 'minji', 6.4, '구매 완료'), answer('app', 'junho', 6.6, '구매 완료')],
      notes: [{ on: 'app', at: 4.1, until: 5.8, text: '둘 다 “1권 있음”' }, { on: 'app', at: 7.6, text: '1권을 두 번 팔았음', tone: 'bad' }],
      cards: [{ title: 'books (3번 책)', cols: STOCK, lines: [{ cells: [3, star[1], 1], then: [{ at: 5.6, state: 'bad', note: '한 번만 줄어듦', cells: [3, star[1], 0] }] }] }],
    },
    {
      kind: '해결', short: '조건과 함께', title: '확인과 변경을 한 문장으로',
      body: ['<code>stock &gt; 0</code>일 때만 줄이라고 <strong>한 문장</strong>으로 부탁합니다. 같은 행을 바꾸는 요청은 DB가 차례로 처리합니다.', '먼저 도착한 민지는 1행이 바뀌고, 준호는 조건이 맞지 않아 <strong>0행</strong>이 바뀝니다. 앱은 이 숫자를 보고 준호에게 품절이라고 알립니다.'],
      ...TWO,
      packets: [ask('minji', 'app', 0, '민지'), ask('junho', 'app', 0.2, '준호'), ask('app', 'db', 1.3, '민지'), ask('app', 'db', 1.9, '준호'), answer('db', 'app', 3, '1행'), answer('db', 'app', 3.6, '0행'), answer('app', 'minji', 4.7, '구매 완료'), answer('app', 'junho', 4.9, '품절')],
      setup: 'UPDATE books SET stock = 1 WHERE id = 3;', sql: 'UPDATE books SET stock = stock - 1\nWHERE id = 3 AND stock > 0;',
      cards: [{ title: 'books (3번 책)', cols: STOCK, lines: [{ cells: [3, star[1], 1], then: [{ at: 2.4, state: 'new', note: '민지에게 판매', cells: [3, star[1], 0] }] }], check: CHECK }],
    },
    {
      kind: '문제', short: '느린 검색', title: '제목으로 찾으면 모든 행을 봅니다',
      body: ['「바다 지도」를 찾습니다. 책은 번호 순서로 놓여 있을 뿐 제목 순서가 아니어서, DB는 <strong>모든 행</strong>을 확인해야 합니다.', '찾은 뒤에도 같은 제목이 또 있을 수 있어 끝까지 봅니다. 여덟 권이면 금방이지만 800만 권이라면 오래 걸립니다.'],
      ...APP_DB, packets: query(1, 5.5), setup: MORE, sql: FIND,
      trays: [trayOf('books 책', slow)], cards: [{ title: 'books', cols: ['id', 'title'], mark: ['title'], lines: slow, check: true }],
    },
    {
      kind: '해결', short: '인덱스', title: '책 뒤의 찾아보기를 만듭니다',
      body: ['<strong>인덱스</strong>는 제목을 순서대로 정리하고, 각 제목의 행이 어디 있는지 적어 둔 목록입니다.', '순서대로 되어 있으니 가운데를 보고 앞쪽인지 뒤쪽인지 좁혀 갈 수 있습니다. <strong>세 번</strong> 만에 찾아 해당 행으로 바로 갑니다. 책이 800만 권이어도 확인 횟수는 조금만 늘어납니다.'],
      things: {}, setup: MORE, sql: 'CREATE INDEX books_title\nON books (title);',
      trays: shelf(rows, index), joins: [{ from: [0, 2], to: [1, 6], at: 3.4 }],
      cards: [{ title: '인덱스 (제목순)', cols: ['title', 'id'], lines: index, check: 'SELECT title, id FROM books ORDER BY title', ordered: true }],
    },
    {
      kind: '개념', short: '인덱스의 값', title: '공짜는 아닙니다',
      body: ['새 책을 넣으면 표뿐 아니라 인덱스에도 넣어야 합니다. 인덱스가 많을수록 <strong>쓰기가 느려지고</strong> 저장 공간도 더 듭니다.', '그래서 모든 열에 만들지 않고, <strong>자주 찾는 열</strong>에만 만듭니다. 기본키에는 보통 자동으로 만들어집니다.'],
      things: {}, setup: MORE, sql: "INSERT INTO books\nVALUES (9, '밤의 기차', 11000, 3);",
      trays: shelf(grown, listed), joins: [{ from: [0, listed.findIndex((l) => l.cells[1] === 9)], to: [1, 8], at: 2.8 }],
      cards: [{ title: '인덱스 (제목순)', cols: ['title', 'id'], lines: listed, check: 'SELECT title, id FROM books ORDER BY title', ordered: true }],
    },
    {
      kind: '요약', short: '정리', title: '안전과 속도를 위한 도구',
      body: ['<dl class="terms"><dt>트랜잭션</dt><dd>여러 변경을 묶어 함께 확정하거나 함께 취소합니다</dd><dt>조건이 있는 UPDATE</dt><dd>확인과 변경 사이에 끼어들 틈을 없앱니다</dd><dt>인덱스</dt><dd>찾기는 빨라지고 쓰기는 조금 느려집니다</dd></dl>', '트랜잭션으로 묶는 것만으로 모든 동시성 문제가 풀리지는 않습니다. 얼마나 엄격하게 나눌지는 DB의 <strong>격리 수준</strong> 설정에 따라 다릅니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, 'BEGIN'), ask('app', 'db', 0.9, '주문 추가'), ask('app', 'db', 1.6, '재고 -1'), ask('app', 'db', 2.4, 'COMMIT'), answer('db', 'app', 3.6, '확정')],
      trays: [trayOf('books 책', still(only(books, 0)))],
    },
  ],
};
