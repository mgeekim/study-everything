import { answer, ask } from '../../story.js';
import { APP_DB, books, grow, legend, only, query, scan, still, trayOf } from './shop.js';

const COLS = ['id', 'title', 'price', 'stock'];
const all = books.map((cells, i) => ({ cells, then: [{ at: 1.2 + i * 0.12, state: 'new', note: '' }] }));
const pricey = scan(books, (b) => b[2] >= 15000);
const available = scan(books, (b) => b[2] >= 15000 && b[3] > 0);
const sorted = only(books.toSorted((a, b) => b[2] - a[2]), 1, 2);
const added = [...still(books), { cells: [6, '가을 편지', 13000, 4], at: 1.2, state: 'new', note: '추가됨' }];
const changed = scan(books, (b) => b[0] === 1, { yes: '대상', no: '' }).map((l, i) => (i ? l : { ...l, then: [...l.then, { at: 3.7, state: 'new', note: '바뀜', cells: [1, '파도의 시간', 10000, 5] }] }));
const ruined = books.map((b, i) => ({ cells: b, then: [{ at: 1.2 + i * 0.25, state: 'bad', note: '바뀜', cells: [b[0], b[1], 10000, b[3]] }] }));
const removed = scan(books, (b) => b[0] === 2, { yes: '대상', no: '' }).map((l, i) => (i !== 1 ? { ...l, then: [...l.then, { at: 3.7, state: '' }] } : { ...l, then: [...l.then, { at: 3.7, state: 'lost', note: '삭제됨' }] }));
const table = (lines, more) => [{ title: 'books', cols: COLS, lines, ...more }];

export const sql = {
  id: 'sql',
  title: 'SQL로 대화하기',
  summary: '묻고(SELECT), 고르고(WHERE), 넣고, 고치고, 지우는 방법',
  legend,
  steps: [
    {
      kind: '개념', short: 'SELECT', title: '원하는 결과를 적으면 됩니다',
      body: ['SQL은 DB에 부탁하는 말입니다. <code>SELECT</code>는 “보여 줘”, <code>FROM books</code>는 “books 테이블에서”라는 뜻입니다.', '<code>*</code>는 모든 열을 가리킵니다. 찾는 방법이 아니라 <strong>원하는 결과</strong>를 적으면, 방법은 DB가 정합니다.'],
      ...APP_DB, packets: query(5, 2), sql: 'SELECT * FROM books;',
      trays: [trayOf('books 책', all)], cards: table(all, { check: true }),
    },
    {
      kind: '개념', short: '열 고르기', title: '필요한 열만 받습니다',
      body: ['<code>*</code> 자리에 열 이름을 쉼표로 나열하면 그 열만 돌아옵니다.', '원본 테이블은 그대로입니다. <code>SELECT</code>는 <strong>읽기만</strong> 합니다.'],
      ...APP_DB, packets: query(5, 2), sql: 'SELECT title, price FROM books;',
      trays: [trayOf('books 책', all)], cards: [{ title: '결과', cols: ['title', 'price'], lines: grow(only(books, 1, 2), 3, 0.22), check: true }],
    },
    {
      kind: '개념', short: 'WHERE', title: 'WHERE로 행을 고릅니다',
      body: ['<code>WHERE price &gt;= 15000</code>은 통과 조건입니다. 행마다 “가격이 15,000 이상인가?”를 확인해, 맞는 행만 돌려줍니다.', '<code>&gt;=</code>는 “크거나 같다”는 뜻이라 15,000원인 책도 통과합니다.', '<code>SELECT</code>는 <strong>열</strong>을, <code>WHERE</code>는 <strong>행</strong>을 고릅니다.'],
      ...APP_DB, packets: query(3, 3.8), sql: 'SELECT * FROM books\nWHERE price >= 15000;',
      trays: [trayOf('books 책', pricey)], cards: table(pricey, { mark: ['price'], check: true }),
    },
    {
      kind: '개념', short: 'AND', title: '조건을 더합니다',
      body: ['「작은 서점의 밤」은 재고가 0입니다. 살 수 있는 책만 보려면 <code>AND stock &gt; 0</code>을 붙입니다.', '<code>AND</code>는 두 조건을 <strong>모두</strong> 만족해야 통과합니다. 하나만 맞아도 된다면 <code>OR</code>를 씁니다.'],
      ...APP_DB, packets: query(2, 3.8), sql: 'SELECT * FROM books\nWHERE price >= 15000\n  AND stock > 0;',
      trays: [trayOf('books 책', available)], cards: table(available, { mark: ['price', 'stock'], check: true }),
    },
    {
      kind: '개념', short: '정렬', title: 'ORDER BY로 순서를 정합니다',
      body: ['순서를 적지 않으면 DB는 어떤 순서로 돌려줄지 약속하지 않습니다. 순서가 중요하면 <code>ORDER BY</code>를 꼭 적습니다.', '<code>DESC</code>는 큰 값부터입니다. 빼면 작은 값부터 정렬합니다.'],
      ...APP_DB, packets: query(5, 2), sql: 'SELECT title, price FROM books\nORDER BY price DESC;',
      trays: [trayOf('books 책', all)], cards: [{ title: '결과', cols: ['title', 'price'], mark: ['price'], lines: grow(sorted, 3, 0.22), check: true, ordered: true }],
    },
    {
      kind: '개념', short: '집계', title: '여러 행을 하나로 계산합니다',
      body: ['책이 몇 권인지, 가장 비싼 값은 얼마인지 알고 싶을 때 모든 행을 받아 직접 셀 필요는 없습니다.', '<code>COUNT</code>는 개수, <code>MAX</code>는 가장 큰 값, <code>AVG</code>는 평균입니다. DB가 계산한 값들을 <strong>한 행</strong>에 담아 돌려줍니다.'],
      ...APP_DB, packets: query(1, 2.4), sql: 'SELECT COUNT(*), MAX(price), AVG(price)\nFROM books;',
      trays: [trayOf('books 책', all)], cards: [{ title: '결과', cols: ['COUNT(*)', 'MAX(price)', 'AVG(price)'], lines: grow([[5, 22000, 15200]], 3.4), check: true }],
    },
    {
      kind: '개념', short: 'INSERT', title: '새 행을 넣습니다',
      body: ['새 책이 들어왔습니다. <code>INSERT INTO</code> 뒤에 테이블과 열을 적고, <code>VALUES</code> 뒤에 같은 순서로 값을 적습니다.', '글자는 작은따옴표로 감싸고, 숫자는 그대로 씁니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '추가'), answer('db', 'app', 1.8, '저장됨')],
      sql: "INSERT INTO books\n  (id, title, price, stock)\nVALUES (6, '가을 편지', 13000, 4);",
      trays: [trayOf('books 책', added)], cards: table(added, { check: 'SELECT * FROM books' }),
    },
    {
      kind: '개념', short: 'UPDATE', title: '있는 행을 고칩니다',
      body: ['「파도의 시간」을 10,000원으로 내립니다. <code>SET</code>에는 바꿀 값을, <code>WHERE</code>에는 <strong>어느 행인지</strong>를 적습니다.', '행 하나를 정확히 고칠 때는 기본키인 <code>id</code>로 찾는 것이 안전합니다. DB는 고친 행이 몇 개인지 답합니다. 1번 책 하나만 고쳤으니 “1개 고침”입니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '수정'), answer('db', 'app', 4, '1개 고침')],
      sql: 'UPDATE books\nSET price = 10000\nWHERE id = 1;',
      trays: [trayOf('books 책', changed)], cards: table(changed, { mark: ['price'], check: 'SELECT * FROM books' }),
    },
    {
      kind: '문제', short: 'WHERE 누락', title: 'WHERE를 빠뜨리면 전부 바뀝니다',
      body: ['같은 문장에서 <code>WHERE</code>만 뺐습니다. DB는 오류를 내지 않고 <strong>모든 책</strong>을 10,000원으로 바꾼 뒤 “5개 고침”이라고 답합니다.', '고치거나 지우기 전에 같은 조건으로 <code>SELECT</code>를 먼저 실행해, 어떤 행이 대상인지 확인하는 습관을 들이세요.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '수정'), answer('db', 'app', 2.8, '5개 고침')],
      notes: [{ on: 'db', at: 2.5, text: '전부 바뀜!', tone: 'bad' }],
      sql: 'UPDATE books\nSET price = 10000;',
      trays: [trayOf('books 책', ruined)], cards: table(ruined, { mark: ['price'], check: 'SELECT * FROM books' }),
    },
    {
      kind: '개념', short: 'DELETE', title: '행을 지웁니다',
      body: ['더 팔지 않는 2번 책을 지웁니다. <code>DELETE</code>도 <code>WHERE</code>를 빠뜨리면 모든 행이 지워집니다.', '지운 행은 보통 쉽게 되돌릴 수 없습니다. 그래서 실제로 지우는 대신 “판매 중지”라고 표시하는 열을 두기도 합니다.'],
      ...APP_DB, packets: [ask('app', 'db', 0, '삭제'), answer('db', 'app', 4, '1개 지움')],
      sql: 'DELETE FROM books\nWHERE id = 2;',
      trays: [trayOf('books 책', removed)], cards: table(removed, { check: 'SELECT * FROM books' }),
    },
    {
      kind: '요약', short: '정리', title: '네 가지 부탁',
      body: ['<dl class="terms"><dt>SELECT</dt><dd>보여 줘. WHERE로 고르고 ORDER BY로 줄 세웁니다</dd><dt>INSERT</dt><dd>새 행을 넣어 줘</dd><dt>UPDATE</dt><dd>이 행을 고쳐 줘. WHERE 필수!</dd><dt>DELETE</dt><dd>이 행을 지워 줘. WHERE 필수!</dd></dl>', '대부분의 앱은 이 네 가지를 조합해 움직입니다.'],
      ...APP_DB, packets: [0, 0.9, 1.8, 2.7].flatMap((d, i) => [ask('app', 'db', d, ['SELECT', 'INSERT', 'UPDATE', 'DELETE'][i]), answer('db', 'app', d + 1.3)]),
      trays: [trayOf('books 책', still(books))],
    },
  ],
};
