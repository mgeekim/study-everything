import { answer, ask } from '../../story.js';
import { timeline } from '../kit.js';
import { APP_DB, customers, legend, query, still, trayOf } from './shop.js';

const ACCOUNTS = `CREATE TABLE members (email TEXT PRIMARY KEY, name TEXT);
CREATE TABLE reviews (id INTEGER PRIMARY KEY, email TEXT REFERENCES members(email));
INSERT INTO members VALUES ('mj@shop.com', '김민지'), ('jh@shop.com', '이준호');
INSERT INTO reviews VALUES (1, 'mj@shop.com'), (2, 'mj@shop.com');`;
const keyed = [['mj@shop.com', '김민지'], ['jh@shop.com', '이준호']].map((cells, i) => ({ cells, then: i ? [] : [{ at: 1.2, state: 'checking', note: '못 바꿈' }] }));
const EVENTS = "CREATE TABLE order_events (order_id INTEGER REFERENCES orders(id), status TEXT, at TEXT); INSERT INTO order_events VALUES (1, '주문', '03-02'), (1, '결제', '03-02');";
const events = [...still([[1, '주문', '03-02'], [1, '결제', '03-02']]), { cells: [1, '배송', '03-04'], at: 1.2, state: 'new', note: '추가됨' }];
const left = customers.slice(0, 3).map(([id, name], i) => ({ cells: [id, name, null], then: i === 1 ? [{ at: 1.2, state: 'passed', note: '탈퇴', cells: [id, name, '03-05'] }] : [] }));
const DATED = "ALTER TABLE orders ADD COLUMN ordered_at TEXT; UPDATE orders SET ordered_at = '03-0' || (id + 1);";
const sorted = [[1, '03-02', 1], [1, '03-03', 2], [2, '03-04', 3], [3, '03-05', 4]].map((cells, i) => ({ cells, then: [i < 2 ? { at: 1.4 + i * 0.4, state: 'new', note: '1번 고객' } : { at: 2.4, state: 'passed', note: '' }] }));
// 블록과 카드의 줄이 같은 시각에 함께 나타난다
const line = (label, title, cols, rows) => ({
  things: {}, trays: [{ label, at: [0, 0], lines: rows.map(([name], i) => ({ cells: [name], at: 0.4 + i * 0.6, state: 'new' })) }],
  cards: [{ title, cols, lines: timeline(rows.map(([, cells], i) => [cells, 0.4 + i * 0.6])) }],
});

export const knowhow = {
  id: 'knowhow',
  title: '설계 노하우',
  summary: '질문에서 시작하기, 키와 타입, 이력과 삭제, 인덱스, 규모, 안전한 변경',
  legend,
  steps: [
    {
      kind: '개념', short: '질문부터', title: '표보다 질문을 먼저 적습니다',
      body: ['표부터 그리면 나중에 필요한 값이 빠진 것을 알게 됩니다. 먼저 화면마다 <strong>DB에 무엇을 물어볼지</strong> 적어 봅니다.', '질문에 나오는 이름은 표가 되고, 조건과 정렬에 쓰는 값은 열이 됩니다. 자주 묻는 질문은 나중에 인덱스를 고르는 기준도 됩니다.'],
      ...line('질문', '서점의 질문', ['질문', '필요한 것'], [['1', ['이 고객의 최근 주문은?', '고객 번호, 주문한 때']], ['2', ['이 책은 몇 권 팔렸나?', '주문 항목, 수량']], ['3', ['지금 배송 중인 주문은?', '주문의 상태']]]),
    },
    {
      kind: '문제', short: '바뀌는 키', title: '이메일을 기본키로 쓰면',
      body: ['이메일은 겹치지 않으니 기본키로 좋아 보입니다. 하지만 <strong>바뀔 수 있는 값</strong>입니다. 다른 표가 가리키고 있으면 바꾸기 어렵습니다.', '기본키에는 보통 <strong>뜻이 없는 번호</strong>를 씁니다. 이메일은 평범한 열로 두고 <code>UNIQUE</code>로 겹침만 막습니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '이메일 변경'), answer('db', 'app', 1.9, '오류')],
      setup: ACCOUNTS, sql: "UPDATE members\nSET email = 'minji@shop.com'\nWHERE email = 'mj@shop.com';", error: /FOREIGN KEY constraint failed/,
      cards: [{ title: 'members', cols: ['email', 'name'], types: ['PRIMARY KEY', ''], lines: keyed, check: 'SELECT * FROM members' }, { title: 'reviews', cols: ['id', 'email'], mark: ['email'], lines: still([[1, 'mj@shop.com'], [2, 'mj@shop.com']]), check: 'SELECT * FROM reviews' }],
    },
    {
      kind: '개념', short: '타입 고르기', title: '돈을 소수로 적지 않습니다',
      body: ['컴퓨터의 실수는 0.1을 정확히 담지 못합니다. 실수로 계산하면 0.1 + 0.2는 0.3과 같지 않습니다(0은 거짓). 돈은 <strong>정수나 DECIMAL</strong>로 적습니다.', '전화번호처럼 계산하지 않는 숫자는 글자로 둡니다. 숫자로 적으면 맨 앞의 0이 사라집니다.'],
      ...APP_DB, packets: query(1, 1.4), sql: 'SELECT 0.1 + 0.2 = 0.3;',
      cards: [{ title: 'SQLite의 결과', cols: ['같은가?'], lines: [{ cells: [0], at: 2.4, state: 'new', note: '거짓' }], check: true }, { title: '타입 고르기', cols: ['값', '어울리는 타입'], lines: still([['금액', '정수, DECIMAL'], ['전화번호, 우편번호', '글자'], ['일어난 때', '시간대까지 정한 시각']]) }],
    },
    {
      kind: '개념', short: '이름 짓기', title: '이름만 봐도 뜻이 통하게',
      body: ['표와 열의 이름은 코드 곳곳에 쓰여 나중에 바꾸기 어렵습니다. 처음에 <strong>규칙을 하나 정하고</strong> 끝까지 지킵니다.', '어떤 규칙인지보다 모두 같은 규칙을 쓰는 것이 중요합니다. <code>data</code>, <code>type2</code>, <code>flag</code>처럼 뜻을 알 수 없는 이름은 피합니다.'],
      ...line('규칙', '이 서점의 규칙 (예)', ['대상', '규칙', '예'], [['표', ['표', '복수형, 소문자', 'orders']], ['번호', ['외래키', '대상_id', 'customer_id']], ['때', ['일어난 때', '…_at', 'ordered_at']], ['여부', ['예, 아니요', 'is_…', 'is_gift']]]),
    },
    {
      kind: '개념', short: '이력 남기기', title: '덮어쓰면 지난 일이 사라집니다',
      body: ['주문의 상태를 한 칸에 두고 고쳐 쓰면 지금 상태만 남습니다. 언제 결제했고 언제 보냈는지 나중에 알 수 없습니다.', '지난 일이 필요하다면 바뀔 때마다 <strong>한 행씩 더하는 표</strong>를 둡니다. 모든 값에 필요한 것은 아니므로, 돈이나 상태처럼 나중에 물어볼 것에 씁니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '배송 시작')], setup: EVENTS, sql: "INSERT INTO order_events\nVALUES (1, '배송', '03-04');",
      cards: [{ title: 'order_events', cols: ['order_id', 'status', 'at'], lines: events, check: 'SELECT * FROM order_events' }],
    },
    {
      kind: '개념', short: '지우기', title: '정말 지울지 먼저 정합니다',
      body: ['탈퇴한 고객의 행을 지우면 그 고객의 주문이 가리킬 곳을 잃습니다. 그래서 지운 때만 적어 두기도 합니다. 이를 <strong>소프트 삭제</strong>라고 합니다.', '대신 조회할 때마다 지운 행을 빼야 합니다. 개인정보는 표시만 해서는 안 되고, 정해진 기간 뒤에 <strong>정말 지우거나 알아볼 수 없게</strong> 바꿔야 할 수 있습니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '탈퇴')], setup: 'ALTER TABLE customers ADD COLUMN deleted_at TEXT;', sql: "UPDATE customers\nSET deleted_at = '03-05'\nWHERE id = 2;",
      trays: [trayOf('customers 고객', left)],
      cards: [{ title: 'customers', cols: ['id', 'name', 'deleted_at'], mark: ['deleted_at'], lines: left, check: 'SELECT id, name, deleted_at FROM customers WHERE id <= 3' }],
    },
    {
      kind: '개념', short: '인덱스 순서', title: '인덱스는 질문의 모양을 따릅니다',
      body: ['“이 고객의 주문을 날짜순으로”를 자주 묻는다면 두 열을 묶어 인덱스를 만듭니다. <strong>같은 값을 찾는 열을 앞에</strong>, 정렬할 열을 뒤에 둡니다.', '그러면 1번 고객의 주문이 날짜순으로 붙어 있습니다. 날짜만으로 찾을 때는 큰 도움이 안 됩니다. 외래키에 인덱스가 저절로 생기는지는 DB마다 다릅니다.'],
      things: {}, trays: [{ label: '인덱스', at: [0, 0], lines: sorted }], setup: DATED, sql: 'CREATE INDEX orders_by_customer\nON orders (customer_id, ordered_at);',
      cards: [{ title: '인덱스 속의 순서', cols: ['customer_id', 'ordered_at', 'id'], lines: sorted, ordered: true, check: 'SELECT customer_id, ordered_at, id FROM orders ORDER BY customer_id, ordered_at' }],
    },
    {
      kind: '개념', short: '규모 어림', title: '1년 뒤의 행 수를 세어 봅니다',
      body: ['표마다 하루에 몇 행이 느는지 어림해 봅니다. 고객이나 책은 천천히 늘지만, <strong>기록을 쌓는 표</strong>는 훨씬 빨리 커집니다.', '크게 자랄 표만 미리 준비합니다. 얼마나 보관할지 정하고, 오래된 것은 옮기거나 지웁니다. 나머지는 단순하게 두고 필요할 때 고칩니다.'],
      ...line('1년 뒤', '1년 뒤 (예)', ['표', '하루', '1년'], [['고객', ['고객', '50', '약 1.8만']], ['주문', ['주문', '1,000', '36.5만']], ['방문', ['방문 기록', '10만', '3,650만']]]),
    },
    {
      kind: '개념', short: '안전한 변경', title: '더하고, 옮기고, 나중에 지웁니다',
      body: ['쓰고 있는 열의 이름을 바로 바꾸면 옛 이름을 쓰는 앱이 멈춥니다. 새 앱과 옛 앱이 <strong>잠시 함께 도는 때</strong>가 있기 때문입니다.', '그래서 새 열을 더해 둘 다 쓰다가, 모두 옮겨 간 뒤에 옛 열을 지웁니다. 단계마다 되돌릴 수 있고, 지우는 일은 <strong>맨 마지막</strong>입니다.'],
      ...line('순서', '열 이름 바꾸기', ['단계', '하는 일'], [['1', ['1', '새 열 더하기']], ['2', ['2', '앱이 두 열에 모두 쓰기']], ['3', ['3', '옛 값을 새 열로 옮기기']], ['4', ['4', '새 열만 읽고 쓰기']], ['5', ['5', '옛 열 지우기']]]),
    },
    {
      kind: '요약', short: '정리', title: '오래 가는 설계의 습관',
      body: ['<dl class="terms"><dt>질문에서 시작</dt><dd>무엇을 물어볼지 적고 표를 그립니다</dd><dt>바뀌지 않는 키</dt><dd>뜻 없는 번호를 쓰고, 겹침은 따로 막습니다</dd><dt>이력과 삭제</dt><dd>무엇을 남기고 지울지 미리 정합니다</dd><dt>질문에 맞춘 인덱스</dt><dd>찾는 열을 앞에, 정렬할 열을 뒤에</dd><dt>작게 바꾸기</dt><dd>더하고, 옮기고, 나중에 지웁니다</dd></dl>', '이제 앱에서 DB를 실제로 써 봅니다.'],
      ...APP_DB, packets: query(2, 1.4),
    },
  ],
};
