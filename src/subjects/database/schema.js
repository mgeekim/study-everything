import { answer, ask } from '../../story.js';
import { timeline } from '../kit.js';
import { APP_DB, legend, line, still } from './shop.js';

// 네 표로 그린 설계도
const MAP = {
  things: { tableD: [-290, -290], tableC: [-290, 0], tableB: [0, -290], tableA: [0, 0] },
  labels: { tableD: 'customers 고객', tableC: 'books 책', tableB: 'orders 주문', tableA: 'order_items 항목' },
  links: [['tableB', 'tableD'], ['tableA', 'tableC'], ['tableA', 'tableB']],
};
const ITEMS = `CREATE TABLE order_items (order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE, book_id INTEGER REFERENCES books(id), PRIMARY KEY (order_id, book_id));
INSERT INTO order_items VALUES (1, 1), (1, 3), (2, 3);`;
const items = [[1, 1], [1, 3], [2, 3]]; // order_id, book_id
const tray = (label, names) => ({ label, lines: names.map((name) => ({ cells: [name] })) });

export const schema = {
  id: 'schema',
  title: '많은 표 엮기',
  summary: '표가 수십 개일 때 찾고, 묶고, 잇고, 확인하는 순서',
  legend,
  steps: [
    {
      kind: '문제', short: '얽힌 표', title: '모두 이으려 하면 아무도 못 읽습니다',
      body: ['서점이 커지자 표가 서른 개로 늘었습니다. “모든 표를 어떻게 서로 이을까?”부터 고민하면 표 사이의 선(외래키)이 뒤엉켜, 하나를 고칠 때 어디까지 바뀌는지 알 수 없습니다.', '좋은 설계는 많이 이은 것이 아니라 <strong>꼭 필요한 선만</strong> 있는 것입니다. 찾고, 묶고, 뼈대를 세우고, 질문으로 확인하는 순서로 풀어 갑니다.'],
      ...MAP, links: [...MAP.links, ['tableC', 'tableD', undefined, [0.8]], ['tableA', 'tableD', undefined, [1.4]], ['tableB', 'tableC', undefined, [2]]],
      cards: [{ title: '둘씩 모두 이으면', cols: ['표', '선'], lines: timeline([[['4개', '6개'], 2, '', ''], [['10개', '45개'], 2.6, '', 'checking'], [['30개', '435개'], 3.2, '못 읽음', 'bad']]) }],
    },
    {
      kind: '해결', short: '표 찾기', title: '하는 일을 문장으로 적고 이름을 고릅니다',
      body: ['“고객이 책을 주문한다. 주문은 한 곳으로 배송된다.” 문장 속 <strong>이름</strong>은 표의 후보이고, <strong>동작</strong>은 표 사이의 선이나 또 다른 표가 됩니다.', '후보가 모두 표는 아닙니다. 여러 건이 있고 하나하나 <strong>따로 가리켜야 하면 표</strong>, 다른 것을 설명하는 값 하나면 열입니다. 책의 가격은 열이고, 저자는 여러 책이 함께 가리키므로 표가 됩니다.'],
      ...line('후보', '표일까, 열일까?', ['후보', '정하기', '까닭'], [['고객', ['고객', '표', '한 명씩 가리킴']], ['주문', ['주문', '표', '한 건씩 가리킴']], ['저자', ['저자', '표', '여러 책이 가리킴']], ['가격', ['가격', 'books의 열', '책을 설명함']]]),
    },
    {
      kind: '해결', short: '묶음 나누기', title: '같은 일을 하는 표끼리 모읍니다',
      body: ['서른 개를 한꺼번에 보지 말고 <strong>업무별로</strong> 대여섯 개씩 묶습니다. 함께 만들고 함께 바뀌는 표가 한 묶음입니다.', '묶음 안에서는 촘촘히 이어도 됩니다. 묶음 사이는 고객, 책, 주문 같은 <strong>대표 표의 번호로만</strong> 잇습니다. 그러면 결제를 고칠 때 책의 저자까지 볼 필요가 없습니다.'],
      things: {}, trays: [{ ...tray('회원', ['고객', '주소', '등급']), back: true, at: [0, -420] }, { ...tray('상품', ['책', '저자', '분류']), back: true, at: [0, -210] }, { ...tray('주문', ['주문', '항목', '결제']), at: [0, 0] }],
      cards: [{ title: '묶음 사이를 잇는 선', cols: ['표', '가리키는 표'], lines: timeline([[['주문', '고객'], 0.8], [['주문 항목', '책'], 1.4]]) }, { title: '묶음 안의 선', cols: ['표', '가리키는 표'], lines: still([['주소', '고객'], ['책', '저자, 분류'], ['항목, 결제', '주문']]) }],
    },
    {
      kind: '해결', short: '뼈대 먼저', title: '중심 표부터 그리고 살을 붙입니다',
      body: ['이름과 번호, 선만 있는 그림부터 그립니다. 표와 관계를 그린 이 설계도를 <strong>ERD</strong>라고 합니다. 세세한 열은 뼈대가 맞는 것을 본 뒤에 더합니다.', '다른 표를 가리키지 않아 <strong>혼자 설 수 있는 표</strong>(고객, 책)를 먼저, 그것을 가리키는 표(주문, 주문 항목)를 나중에 놓습니다. 표를 만드는 순서도 같습니다. 이미 있는 DB라면 외래키를 읽어 ERD를 그려 주는 도구를 쓸 수 있습니다.'],
      ...MAP, off: { tableD: [-9, 0.4], tableC: [-9, 0.9], tableB: [-9, 1.6], tableA: [-9, 2.4] }, links: [['tableB', 'tableD', undefined, [1.8]], ['tableA', 'tableC', undefined, [2.6]], ['tableA', 'tableB', undefined, [2.6]]],
      cards: [{ title: '놓는 순서', cols: ['표', '가리키는 표'], lines: timeline([[['customers', '없음'], 0.4], [['books', '없음'], 0.9], [['orders', 'customers'], 1.6], [['order_items', 'orders, books'], 2.4]]) }],
    },
    {
      kind: '개념', short: '한 행의 뜻', title: '“한 행은 무엇 하나인가?”에 답합니다',
      body: ['표마다 “한 행은 <strong>○○ 하나</strong>”라고 적어 봅니다. “주문이면서 결제”처럼 둘이 나오면 표를 나눌 때입니다.', '주문 표에 결제 칸을 두면, 카드가 거절되어 다시 결제한 일을 적을 곳이 없습니다. 주문 한 건에 결제 시도는 여러 번이므로, <strong>시도 한 번이 한 행</strong>인 표를 따로 둡니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '다시 결제'), answer('db', 'app', 1.4, '저장됨')],
      setup: "CREATE TABLE payments (id INTEGER PRIMARY KEY, order_id INTEGER REFERENCES orders(id), result TEXT); INSERT INTO payments VALUES (1, 1, '거절');",
      sql: "INSERT INTO payments\n  (id, order_id, result)\nVALUES (2, 1, '성공');",
      cards: [{ title: 'payments: 한 행은 결제 시도 한 번', cols: ['id', 'order_id', 'result'], mark: ['order_id'], lines: [...still([[1, 1, '거절']]), { cells: [2, 1, '성공'], at: 1.2, state: 'new', note: '두 번째 시도' }], check: 'SELECT * FROM payments' }, { title: '다른 표의 한 행', cols: ['표', '한 행은'], lines: still([['orders', '주문 한 건'], ['order_items', '주문 속 책 한 종류']]) }],
    },
    {
      kind: '개념', short: '함께 지우기', title: '선마다 지울 때의 규칙을 정합니다',
      body: ['주문 항목은 주문 없이는 뜻이 없는 <strong>부품</strong>입니다. 이런 선에는 <code>ON DELETE CASCADE</code>를 적어, 주문을 지우면 항목도 함께 지워지게 합니다.', '고객과 주문은 다릅니다. 고객을 지운다고 주문까지 사라지면 매출이 어긋납니다. 이런 선은 <strong>지우지 못하게</strong> 둡니다. 함께 지우기는 여러 표로 번질 수 있어, 진짜 부품에만 씁니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '1번 주문 삭제'), answer('db', 'app', 2.2, '삭제됨')],
      setup: ITEMS, sql: 'DELETE FROM orders\nWHERE id = 1;',
      cards: [{ title: 'order_items', cols: ['order_id', 'book_id'], mark: ['order_id'], lines: items.map((cells) => ({ cells, then: cells[0] === 1 ? [{ at: 1.2, state: 'lost', note: '함께 지워짐' }] : [] })), check: 'SELECT * FROM order_items' }, { title: '선마다 다른 규칙', cols: ['지우는 것', '딸린 것', '규칙'], lines: still([['주문', '주문 항목', '함께 지움'], ['고객', '주문', '못 지움']]) }],
    },
    {
      kind: '문제', short: '겹친 길', title: '이미 갈 수 있으면 또 잇지 않습니다',
      body: ['주문 항목에서 고객을 바로 보려고, 항목마다 고객 번호도 적었습니다. 그런데 주문을 거치면 <strong>이미 고객에 닿습니다</strong>. 길이 둘이면 서로 다른 답을 할 수 있습니다.', '1번 주문의 고객을 2번으로 바로잡자, 주문은 2번 고객을 가리키는데 주문 항목은 여전히 1번 고객을 가리킵니다. 선을 긋기 전에 <strong>돌아서 갈 수 있는지</strong> 먼저 보세요. 단, “그때의 가격”처럼 뜻이 다른 값은 겹친 것이 아닙니다.'],
      ...MAP, links: [...MAP.links, ['tableA', 'tableD', undefined, [0.6]]], notes: [{ on: 'tableB', at: 1.2, text: '2번 고객' }, { on: 'tableA', at: 1.8, text: '1번 고객?', tone: 'bad' }],
      setup: 'CREATE TABLE order_items (order_id INTEGER REFERENCES orders(id), book_id INTEGER REFERENCES books(id), customer_id INTEGER REFERENCES customers(id)); INSERT INTO order_items VALUES (1, 1, 1);',
      sql: 'UPDATE orders\nSET customer_id = 2\nWHERE id = 1;',
      cards: [{ title: '1번 주문의 customer_id', cols: ['주문', 'orders', 'order_items'], lines: [{ cells: [1, 1, 1], then: [{ at: 2, cells: [1, 2, 1], state: 'bad', note: '어긋남' }] }], check: 'SELECT orders.id, orders.customer_id AS a, order_items.customer_id AS b FROM order_items JOIN orders ON order_items.order_id = orders.id' }],
    },
    {
      kind: '문제', short: '아무거나 칸', title: '무엇이든 가리키는 칸은 DB가 못 지킵니다',
      body: ['댓글을 책에도, 소식에도 달고 싶어 <code>target_type</code>(책인지 소식인지)과 <code>target_id</code>(그것의 번호)를 두었습니다. 번호가 어느 표의 것인지 하나로 정할 수 없으니 <strong>외래키를 걸지 못하고</strong>, 없는 99번 책에 댓글이 달려도 DB가 막지 못합니다.', '대상마다 열을 따로 두면 됩니다. <code>book_id</code>와 <code>news_id</code>에 저마다 외래키를 걸고, <strong>하나만 채우도록</strong> <code>CHECK</code>를 겁니다. 성격이 많이 다르면 댓글 표를 나눕니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '99번 책 댓글'), answer('db', 'app', 1.4, '저장됨')],
      setup: "CREATE TABLE comments (id INTEGER PRIMARY KEY, target_type TEXT, target_id INTEGER); INSERT INTO comments VALUES (1, 'book', 3), (2, 'news', 1);",
      sql: "INSERT INTO comments\n  (id, target_type, target_id)\nVALUES (3, 'book', 99);",
      cards: [{ title: 'comments', cols: ['id', 'target_type', 'target_id'], mark: ['target_id'], lines: [...still([[1, 'book', 3], [2, 'news', 1]]), { cells: [3, 'book', 99], at: 1.2, state: 'bad', note: '없는 책' }], check: 'SELECT * FROM comments' }],
    },
    {
      kind: '해결', short: '질문으로 확인', title: '적어 둔 질문을 선 따라 풀어 봅니다',
      body: ['설계가 맞는지는 질문에 답해 보면 압니다. “1번 고객이 산 책은?”을 고객에서 책까지 <strong>선을 따라</strong> 짚어 갑니다. 길이 끊기면 빠진 선이나 표가 있는 것입니다.', '표마다 진짜 같은 데이터를 <strong>서너 줄</strong> 넣고 SQL도 써 보세요. 그림에서 보이지 않던 빈틈이 드러납니다. 고치기에는 데이터가 쌓이기 전인 지금이 가장 쉽습니다.'],
      ...MAP, notes: [{ on: 'tableD', at: 0.4, text: '① 1번 고객' }, { on: 'tableB', at: 1.2, text: '② 1, 2번 주문' }, { on: 'tableA', at: 2, text: '③ 1, 3번 책' }, { on: 'tableC', at: 2.8, text: '④ 책 제목' }],
      setup: ITEMS, sql: 'SELECT DISTINCT books.title\nFROM orders\nJOIN order_items\n  ON order_items.order_id = orders.id\nJOIN books\n  ON order_items.book_id = books.id\nWHERE orders.customer_id = 1;',
      cards: [{ title: '1번 고객이 산 책', cols: ['title'], lines: timeline([[['파도의 시간'], 3], [['별을 읽는 법'], 3.3]]), check: true }],
    },
    {
      kind: '요약', short: '정리', title: '많을수록 순서대로',
      body: ['<dl class="terms"><dt>찾고 묶기</dt><dd>문장에서 표를 찾고, 업무별로 모읍니다</dd><dt>뼈대 먼저</dt><dd>혼자 설 수 있는 표부터 놓습니다</dd><dt>한 행의 뜻</dt><dd>“무엇 하나”로 말할 수 있어야 합니다</dd><dt>꼭 필요한 선</dt><dd>외래키로 지키고, 겹친 길은 긋지 않습니다</dd><dt>질문으로 확인</dt><dd>선을 따라 답이 나오는지 봅니다</dd></dl>', '다음에는 표가 아닌 DB도 봅니다.'],
      ...MAP,
    },
  ],
};
