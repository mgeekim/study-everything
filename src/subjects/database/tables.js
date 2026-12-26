import { answer, ask } from '../../story.js';
import { APP_DB, books, customers, grow, legend, only, orders, still, trayOf } from './shop.js';

const TYPES = ['글자 TEXT', '숫자 INTEGER'];
const twins = customers.map((c) => ({ cells: [c[1], c[2]], tile: c[1][0], then: c[1] === '김민지' ? [{ at: 0.8, state: 'checking', note: '누구?' }] : [] }));
const numbered = customers.map((cells, i) => ({ cells, tile: cells[1][0], then: [{ at: 0.6 + i * 0.4, state: 'new', note: `${cells[0]}번` }] }));
const refused = [
  { cells: customers[0], then: [{ at: 1.3, state: 'checking', note: '이미 1번' }] },
  ...still(customers.slice(1)),
  { cells: [1, '최하늘', '광주'], at: 1.3, state: 'bad', note: '거절' },
];

export const tables = {
  id: 'tables',
  title: '표 이해하기',
  summary: '테이블, 열, 행, 타입, 그리고 행을 구분하는 기본키',
  legend,
  steps: [
    {
      kind: '개념', short: '표에 담기', title: '데이터는 표에 담깁니다',
      body: ['DB는 데이터를 <strong>테이블</strong>이라는 표에 나눠 담습니다. 테이블 하나에는 한 종류만 담습니다.', '우리 서점에는 책, 고객, 주문이 있으니 테이블도 세 개입니다. 그림에서 블록 하나가 데이터 한 건이고, 블록의 숫자는 그 데이터의 번호입니다.'],
      things: { db: [90, -280] },
      trays: [trayOf('books 책', grow(only(books, 0), 0.5, 0.12), -430, 5), trayOf('customers 고객', grow(only(customers, 0), 1.3, 0.12), -280, 5), trayOf('orders 주문', grow(only(orders, 0), 2, 0.12), -130, 5)],
    },
    {
      kind: '개념', short: '열과 타입', title: '열은 무엇을 적을지 정합니다',
      body: ['데이터를 넣기 전에 어떤 항목을 적을지 먼저 정합니다. 이 항목이 <strong>열</strong>(column)입니다.', '열마다 이름과 <strong>타입</strong>이 있습니다. 제목은 글자(<code>TEXT</code>), 가격은 정수(<code>INTEGER</code>)로 정했습니다. 그래야 가격끼리 더하거나 비교할 수 있습니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '표 만들기'), answer('db', 'app', 1.5)],
      sql: 'CREATE TABLE books (\n  title TEXT,\n  price INTEGER\n);', setup: 'DROP TABLE orders; DROP TABLE books;',
      trays: [trayOf('books 책', [], -280, 5)],
      cards: [{ title: 'books', cols: ['title', 'price'], types: TYPES, lines: [], check: 'SELECT title, price FROM books' }],
    },
    {
      kind: '개념', short: '행', title: '행은 데이터 한 건입니다',
      body: ['책 한 권을 넣으면 <strong>행</strong>(row)이 하나 생깁니다. DB에 부탁할 때 쓰는 말을 SQL이라고 하고, 행을 추가하는 SQL이 <code>INSERT</code>입니다.', '모든 행은 같은 열을 가집니다. 그래서 책이 5만 권이 되어도 모양이 흐트러지지 않습니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '추가'), answer('db', 'app', 2.6)],
      sql: "INSERT INTO books (title, price)\nVALUES ('파도의 시간', 12000),\n       ('작은 서점의 밤', 15000),\n       ('별을 읽는 법', 18000);",
      setup: 'DROP TABLE orders; DROP TABLE books; CREATE TABLE books (title TEXT, price INTEGER);',
      trays: [trayOf('books 책', grow(only(books, 0).slice(0, 3), 1.2, 0.4), -280, 5)],
      cards: [{ title: 'books', cols: ['title', 'price'], lines: grow(only(books, 1, 2).slice(0, 3), 1.2, 0.4, '추가됨'), check: 'SELECT title, price FROM books' }],
    },
    {
      kind: '문제', short: '같은 이름', title: '김민지가 두 명입니다',
      body: ['“김민지 고객에게 책을 보내 주세요.” 어느 김민지일까요?', '도시로 구분하면 될 것 같지만, 서울에 사는 김민지가 한 명 더 가입하면 다시 막힙니다. 이름도 도시도 <strong>겹칠 수 있는 값</strong>입니다.'],
      things: APP_DB.things, links: APP_DB.links,
      trays: [trayOf('customers 고객', twins)],
      cards: [{ title: 'customers', cols: ['name', 'city'], lines: twins, check: 'SELECT name, city FROM customers' }],
    },
    {
      kind: '해결', short: '기본키', title: '겹치지 않는 번호를 붙입니다',
      body: ['모든 행에 서로 다른 번호 <code>id</code>를 붙입니다. 이렇게 행을 하나로 특정하는 열을 <strong>기본키</strong>(primary key)라고 합니다.', '이제 “4번 고객”이라고 하면 대구에 사는 김민지라는 것이 분명합니다.'],
      ...APP_DB,
      sql: 'CREATE TABLE customers (\n  id INTEGER PRIMARY KEY,\n  name TEXT,\n  city TEXT\n);', setup: 'DROP TABLE orders; DROP TABLE customers;',
      trays: [trayOf('customers 고객', numbered)],
      cards: [{ title: 'customers', cols: ['id', 'name', 'city'], mark: ['id'], lines: numbered }],
    },
    {
      kind: '해결', short: '중복 거절', title: '같은 번호는 DB가 거절합니다',
      body: ['이미 있는 1번으로 새 고객을 넣으면 DB가 오류를 내고 저장하지 않습니다.', '사람이 매번 확인하지 않아도 규칙이 지켜집니다. 이렇게 DB가 지켜 주는 규칙을 <strong>제약 조건</strong>이라고 합니다.', '실제로는 번호를 직접 고르기보다 DB가 다음 번호를 붙이게 하는 경우가 많습니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '1번 추가'), answer('db', 'app', 2, '오류')],
      sql: "INSERT INTO customers (id, name, city)\nVALUES (1, '최하늘', '광주');", error: /UNIQUE constraint failed: customers.id/,
      trays: [trayOf('customers 고객', refused)],
      cards: [{ title: 'customers', cols: ['id', 'name', 'city'], mark: ['id'], lines: refused, check: 'SELECT * FROM customers' }],
    },
    {
      kind: '요약', short: '정리', title: '표를 읽는 네 가지 말',
      body: ['<dl class="terms"><dt>테이블</dt><dd>한 종류의 데이터를 담는 표</dd><dt>열</dt><dd>적을 항목. 이름과 타입이 있습니다</dd><dt>행</dt><dd>데이터 한 건</dd><dt>기본키</dt><dd>행을 하나로 특정하는, 겹치지 않는 값</dd></dl>', '다음 레슨에서는 이 표에 SQL로 묻고, 넣고, 고쳐 봅니다.'],
      ...APP_DB,
      trays: [trayOf('books 책', still(books))],
      cards: [{ title: 'books', cols: ['id', 'title', 'price', 'stock'], mark: ['id'], lines: still(books), check: 'SELECT * FROM books' }],
    },
  ],
};
