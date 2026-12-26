import { answer, ask } from '../../story.js';
import { CALL, flow, legend, marked, SITE, still, talk, timeline } from './kit.js';

const ORDERS = 'SELECT o.id, c.name, b.title FROM orders o JOIN customers c ON c.id = o.customer_id JOIN books b ON b.id = o.book_id';
const rows = [['1', '김민지', '파도의 시간'], ['2', '김민지', '별을 읽는 법'], ['3', '이준호', '고양이 사전'], ['4', '박서연', '새벽 산책']].map(([id, ...r]) => [+id, ...r]);
const fill = (at) => ({ title: '주문 화면', cols: ['주문', '손님', '책'], lines: rows.map((cells, i) => ({ cells, at: at(i), state: 'new' })), check: ORDERS });

export const query = {
  id: 'query',
  title: '코드에서 읽고 쓰기',
  summary: '조회, 추가와 수정, 관계 함께 읽기, 트랜잭션, 직접 쓰는 SQL',
  legend: { ask: '요청', answer: '응답' },
  steps: [
    {
      kind: '개념', short: '조회', title: '조건을 잇고 마지막에 실행합니다',
      body: ['15,000원보다 싼 책을 찾습니다. Prisma는 <code>Book</code>에서 시작해 조건을 잇고 <code>.all()</code>로 끝냅니다. Drizzle은 SQL의 순서대로 <code>select</code>, <code>from</code>, <code>where</code>를 적습니다.', '<code>lt</code>는 “보다 작다”, <code>orderBy</code>는 “이 순서로 늘어놓기”라는 뜻입니다. 여기서는 값이 싼 책부터 나옵니다. DB에 다녀오는 일은 시간이 걸리므로 <code>await</code>로 기다립니다. 돌아온 값의 타입은 스키마를 보고 <strong>저절로 정해집니다</strong>.'],
      ...CALL, packets: talk(0, '싼 책'),
      code: '// Prisma\nawait db.orm.public.Book\n  .where((b) => b.price.lt(15000))\n  .orderBy((b) => b.price.asc()).all();\n// Drizzle\nawait db.select().from(books)\n  .where(lt(books.price, 15000))\n  .orderBy(books.price);',
      cards: [{ title: '결과', cols: ['title', 'price'], lines: timeline([[['새벽 산책', 9000], 4.6], [['파도의 시간', 12000], 4.8]]), check: 'SELECT title, price FROM books WHERE price < 15000 ORDER BY price' }],
    },
    {
      kind: '개념', short: '번역된 SQL', title: '값은 SQL과 따로 보냅니다',
      body: ['코드에 보이는 것은 앞 단계의 조회를 ORM이 바꿔 실제로 보낸 SQL입니다. 15000이 있을 곳에 “첫 번째 값의 자리”라는 뜻의 <code>$1</code>이 있고, 15000은 따로 갑니다. 손님이 검색창에 이상한 글자를 적어도 DB는 그것을 <strong>명령이 아닌 값</strong>으로만 봅니다. 그래서 입력 칸에 SQL 조각을 적어 DB를 속이는 공격인 SQL 인젝션을 기본으로 막아 줍니다.', '느리거나 결과가 이상할 때는 이 SQL을 직접 읽어 봅니다. Drizzle은 연결할 때 <code>logger: true</code>를 적으면 보낸 SQL을 모두 보여 줍니다.'],
      ...CALL, packets: talk(0, '싼 책', '객체', 'SQL + 값'),
      code: 'select "id", "title", "price"\nfrom "books"\nwhere "books"."price" < $1\norder by "books"."price"',
      cards: [{ title: '함께 보낸 값', cols: ['자리', '값'], lines: timeline([[['$1', '15000'], 1.4]]) }],
    },
    {
      kind: '개념', short: '쓰기', title: '더하고, 고치고, 지웁니다',
      body: ['고치거나 지울 때는 <strong>어느 행인지</strong>를 꼭 적습니다. 코드의 <code>eq(books.id, 1)</code>은 “번호가 1인 책”이라는 뜻입니다. Drizzle에서 <code>where</code>를 빠뜨리면 모든 책의 가격이 바뀝니다. SQL과 똑같이 동작하기 때문입니다. 그림처럼 바뀐 책을 돌려받으려면 Drizzle에서는 끝에 <code>.returning()</code>을 붙입니다.', 'Prisma는 조건이 없는 수정을 거절합니다. 정말 모두 바꾸려면 그렇다고 따로 적어야 합니다. 카드의 “…”에는 넣을 값이나 조건을 적습니다.'],
      ...CALL, packets: talk(0, '가격 수정', '바뀐 책'),
      code: '// Prisma\nawait db.orm.public.Book\n  .where({ id: 1 })\n  .updateFirst({ price: 13000 });\n// Drizzle\nawait db.update(books)\n  .set({ price: 13000 })\n  .where(eq(books.id, 1));',
      cards: [{ title: '세 가지 쓰기', cols: ['', 'Prisma', 'Drizzle'], lines: still(['더하기', '.create(…)', 'insert(…)'], ['고치기', '.updateFirst(…)', 'update(…)'], ['지우기', '.deleteFirst()', 'delete(…)']) }],
    },
    {
      kind: '문제', short: '하나씩 묻기', title: '주문이 100개면 101번 묻습니다',
      body: ['주문 화면에 책 제목도 보여 주려고, 주문 목록을 읽은 뒤 반복문에서 주문마다 책을 하나씩 찾았습니다. 목록을 읽느라 한 번, 주문 넷의 책을 찾느라 네 번, 모두 <strong>다섯 번</strong> 물었습니다.', '이것을 N+1 문제라고 합니다. 목록을 읽는 한 번에, 주문의 수(N)만큼 더 묻는다는 뜻입니다. 코드가 자연스러워 보여 눈치채기 어렵고, 주문이 적은 내 컴퓨터에서는 느리지도 않습니다. 그림에는 묻는 점만 그리고, DB가 돌려주는 답은 뺐습니다.'],
      ...CALL, packets: [ask('app', 'registry', 0, '주문'), ask('registry', 'db', 1.1, 'SQL 1'), ...[0, 1, 2, 3].flatMap((i) => [ask('app', 'registry', 2.3 + i * 0.8, `책 ${i + 1}`), ask('registry', 'db', 3.4 + i * 0.8, `SQL ${i + 2}`)])],
      code: '// orders를 읽은 뒤 (Drizzle)\nfor (const order of orders) {\n  await db.select().from(books)\n    .where(eq(books.id, order.bookId));\n}',
      cards: [{ title: 'DB에 물은 횟수', cols: ['주문', '횟수'], lines: [{ cells: ['4개', '0번'], then: [2.1, 4.4, 5.2, 6, 6.8].map((at, i) => ({ at, cells: ['4개', `${i + 1}번`], state: i ? 'bad' : 'checking' })) }, { cells: ['100개', '101번'], at: 7.1, state: 'bad' }] }],
    },
    {
      kind: '해결', short: '함께 읽기', title: '관계를 적어 한 번에 가져옵니다',
      body: ['스키마에 적은 관계를 쓰면 책과 손님까지 <strong>한 번에</strong> 읽습니다. Prisma는 <code>include</code>, Drizzle은 <code>with</code>입니다. 주문 객체 안에 책 객체가 들어 있는 모양으로 돌아옵니다.', 'Drizzle은 외래키와 별도로 <code>relations()</code>에 관계 이름을 적어 두어야 <code>with</code>를 쓸 수 있습니다. 모든 관계를 습관처럼 붙이지는 않습니다. 화면에 필요한 것만 가져옵니다.'],
      ...CALL, packets: talk(0, '주문+책'),
      code: '// Prisma\nawait db.orm.public.Order\n  .include("book")\n  .include("customer").all();\n// Drizzle\nawait db.query.orders.findMany({\n  with: { book: true, customer: true },\n});',
      cards: [fill((i) => 4.6 + i * 0.2)],
    },
    {
      kind: '개념', short: '트랜잭션', title: '둘 다 되거나, 둘 다 안 되거나',
      body: ['책을 사면 재고를 줄이고 주문을 적어야 합니다. 그 사이에 오류가 나면 재고만 줄어듭니다. 둘을 <strong>트랜잭션</strong>으로 묶으면, 도중에 오류가 났을 때 앞의 변경도 취소됩니다.', '두 ORM 모두 <code>db.transaction</code>에 할 일을 적습니다. 그 안에서는 <code>db</code> 대신, 이 묶음에서만 쓰라고 건네받은 <strong><code>tx</code></strong>를 씁니다. <code>db</code>를 쓰면 묶음 밖에서 실행되어 취소되지 않습니다.'],
      ...CALL, packets: [ask('app', 'registry', 0, '재고 -1'), ask('registry', 'db', 1.1, '재고 -1'), ask('app', 'registry', 2.4, '주문'), ask('registry', 'db', 3.5, '주문'), answer('db', 'registry', 4.8, '오류'), answer('registry', 'app', 5.9, '모두 취소')],
      code: 'await db.transaction(async (tx) => {\n  await tx.update(books)…  // 재고 -1\n  await tx.insert(orders)… // 주문\n}); // Drizzle',
      cards: [{ title: '1번 책 (주문이 실패할 때)', cols: ['재고', '주문'], lines: [{ cells: ['5', '없음'], then: [{ at: 2.1, cells: ['4', '없음'], state: 'checking', note: '아직 임시' }, { at: 5.8, cells: ['5', '없음'], state: 'new', note: '되돌림' }] }] }],
    },
    {
      kind: '개념', short: '직접 쓰는 SQL', title: '어려운 질문은 SQL로 적습니다',
      body: ['월별 매출 순위처럼 복잡한 질문은 SQL이 더 쉬울 때가 있습니다. 두 ORM 모두 <strong>백틱(`)으로 감싼 SQL</strong>을 받습니다. <code>${name}</code>에 넣은 값은 글자로 이어 붙지 않고 따로 보내져 안전합니다.', '반대로 문자열을 직접 이어 붙이거나, 글자를 그대로 넣는 <code>sql.raw</code>에 손님이 적은 값을 넣으면 SQL 인젝션이 다시 가능해집니다. 카드의 글자가 SQL에 그대로 섞이면 “또는 1이 1과 같으면”이라는 늘 맞는 조건이 되어 모든 손님이 나옵니다. 또 직접 쓴 SQL에서는 열 이름을 틀려도 타입스크립트가 잡아 주지 못합니다.'],
      ...CALL, packets: talk(0, 'SQL', '객체', 'SQL + 값'),
      code: "// Drizzle\nawait db.execute(sql`\n  SELECT id, name FROM customers\n  WHERE name = ${name}`);\n// Prisma: db.raw.sql`…`에\n// 돌아올 열의 타입을 함께 적음",
      cards: [{ title: "이름 칸에 ' OR '1'='1을 적으면", cols: ['방법', '결과'], lines: timeline([[['${name}', '0명'], 1.6, '안전'], [['글자 이어 붙이기', '모든 손님'], 2.4, '유출', 'bad']]) }],
    },
    {
      kind: '개념', short: '서버의 문지기', title: '받은 값은 살피고, 필요한 열만 줍니다',
      body: ['브라우저가 보낸 값은 누구나 바꿔 보낼 수 있습니다. 타입스크립트의 타입은 <strong>실행할 때 사라지므로</strong> 그 값을 막지 못합니다. 그래서 DB에 넘기기 전에, 값이 알맞은 모양인지와 그 손님이 해도 되는 일인지를 서버에서 확인합니다.', '돌려줄 때도 조심합니다. 손님 정보를 통째로 보내면 화면에 안 보여도 암호 해시(암호를 되돌리기 어렵게 바꿔 둔 값)나 전화번호가 브라우저까지 갑니다. Prisma는 <code>.select("id", "name")</code>, Drizzle은 <code>columns</code>나 <code>select({ … })</code>로 필요한 열만 고릅니다.'],
      ...SITE, packets: [ask('browser', 'app', 0, '내 정보'), ...talk(1.9, 'id, name'), answer('app', 'browser', 6.6, 'id, name')],
      notes: [{ on: 'app', at: 1, until: 1.9, text: '확인하기' }],
      cards: [{ title: '손님 정보', cols: ['열', '브라우저로'], lines: marked([[['name', '보냄'], 6.5, '필요함'], [['phone', '안 보냄'], 6.7, '남겨 둠', 'passed'], [['password_hash', '안 보냄'], 6.9, '남겨 둠', 'passed']]) }],
    },
    {
      kind: '개념', short: '고르기', title: '팀이 편하게 읽는 쪽을 고릅니다',
      body: ['두 도구로 만들 수 있는 것은 거의 같습니다. SQL이 낯설고 정해진 틀을 원하면 Prisma가, SQL을 알고 DB로 보낼 SQL을 코드에서 그대로 보고 싶으면 Drizzle이 편합니다.', '버전도 봅니다. Prisma 8은 <strong>2026년 12월에 나온 새 판</strong>이라 인터넷의 예제는 대부분 7 이하의 문법입니다. Drizzle은 아직 1.0이 정식으로 나오지 않았습니다. 고른 뒤에는 설치한 버전에 맞는 문서를 보고, 한 프로젝트에서 표를 바꾸는 도구는 <strong>하나만</strong> 씁니다.'],
      ...flow('살필 것', '이럴 때 편합니다', ['바라는 것', '어울리는 쪽'], [['문법', '객체처럼 다루기', 'Prisma'], ['SQL', 'SQL 그대로 보기', 'Drizzle'], ['실수', '위험한 수정 막기', 'Prisma'], ['준비', '타입 만드는 명령 없이 쓰기', 'Drizzle']]),
    },
    {
      kind: '요약', short: '정리', title: '편하게 쓰되 보내는 SQL도 살핍니다',
      body: ['<dl class="terms"><dt>조회와 쓰기</dt><dd>고치고 지울 때는 조건을 꼭 적습니다</dd><dt>N+1</dt><dd>반복문에서 묻지 말고 관계를 함께 읽습니다</dd><dt>트랜잭션</dt><dd>함께 되어야 할 일은 tx로 묶습니다</dd><dt>서버의 문지기</dt><dd>값을 확인하고 필요한 열만 돌려줍니다</dd></dl>', '혼자 만든 서점이 돌아갑니다. 이제 동료와 함께 고치고 운영 서버에 올려 봅시다.'],
      ...CALL, packets: talk(0, '주문+책'), cards: [fill((i) => 4.6 + i * 0.2)],
    },
  ],
};
