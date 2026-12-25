import { answer, ask } from '../../story.js';
import { customers, grow, scan, still, trayOf } from './shop.js';

const LINE = { things: { customer: [0, 0], app: [0, -280], db: [0, -560] }, links: [['customer', 'app'], ['app', 'db']] };
const COLS = ['id', 'name', 'city'];
const EVIL = "' OR '1'='1";
const trip = (word, count, tag = 'SQL') => [ask('customer', 'app', 0, word), ask('app', 'db', 1.2, tag), ...Array.from({ length: Math.max(count, 1) }, (_, i) => answer('db', 'app', 4.4 + i * 0.22, count ? '' : '0행')), answer('app', 'customer', 5.5 + count * 0.22, `${count}명`)];
const look = (test, more) => scan(customers, test, { at: 2.4, ...more });
const normal = look((c) => c[1] === '이준호', { yes: '찾음', no: '아님' });
const leaked = customers.map((cells, i) => ({ cells, then: [{ at: 2.4 + i * 0.45, state: 'checking', note: '확인 중' }, { at: 2.85 + i * 0.45, state: 'bad', note: '유출' }] }));
const nobody = look(() => false, { no: '아님' });
const near = (lines) => ({ trays: [trayOf('customers 고객', lines, -560)], cards: [{ title: 'customers', cols: COLS, mark: ['name'], lines, check: true }] });

export const real = {
  id: 'real',
  title: '실제로 쓰기',
  summary: '앱에서 연결하고, 안전하게 묻고, 알맞은 DB를 고릅니다',
  legend: { ask: '요청', answer: '응답' },
  steps: [
    {
      kind: '개념', short: '앱에서 연결', title: '코드에서 SQL을 보냅니다',
      body: ['지금까지의 SQL은 실제로 앱의 코드가 보냅니다. 대부분의 언어에는 DB에 연결해 주는 라이브러리(<strong>드라이버</strong>)가 있습니다.', '코드는 SQL을 글자로 보내고, 결과를 목록으로 받습니다. 손님은 DB에 직접 닿지 않고 <strong>항상 앱을 거칩니다</strong>.', '카드의 코드는 모양을 보여 주는 예입니다. 함수 이름은 라이브러리마다 다릅니다.'],
      ...LINE, packets: [ask('customer', 'app', 0, '고객 목록'), ask('app', 'db', 1.2, 'SQL'), ...[0, 1, 2, 3].map((i) => answer('db', 'app', 2.6 + i * 0.22)), answer('app', 'customer', 4.5, '화면')],
      code: "const rows = await db.query(\n  'SELECT * FROM customers'\n);",
      trays: [trayOf('customers 고객', still(customers), -560)], cards: [{ title: 'rows', cols: COLS, lines: grow(customers, 3.6, 0.22) }],
    },
    {
      kind: '문제', short: '비밀번호', title: '비밀번호를 코드에 적지 않습니다',
      body: ['DB에 연결하려면 주소와 비밀번호가 필요합니다. 코드에 그대로 적으면 저장소를 볼 수 있는 <strong>모든 사람이 비밀번호를 알게 됩니다</strong>.', '그래서 값은 서버의 <strong>환경 변수</strong>에 두고, 코드에서는 이름으로만 읽습니다. 실수로 올렸다면 지우는 것으로는 부족합니다. 비밀번호를 바꿔야 합니다.'],
      things: { app: [0, 0], db: [0, -280] }, links: [['app', 'db']], packets: [ask('app', 'db', 0.4, '연결'), answer('db', 'app', 1.8, '허용')],
      code: 'const db = connect(\n  process.env.DATABASE_URL\n);',
      cards: [{ title: '어디에 둘까요?', lines: [{ text: '코드 파일', then: [{ at: 0.6, state: 'bad', note: '노출됨' }] }, { text: '브라우저로 보내는 코드', then: [{ at: 1.2, state: 'bad', note: '노출됨' }] }, { text: '서버의 환경 변수', then: [{ at: 1.8, state: 'new', note: '여기' }] }] }],
    },
    {
      kind: '문제', short: '이어 붙이기', title: '입력값을 SQL에 이어 붙이면',
      body: ['손님이 적은 이름을 SQL 글자 사이에 그대로 끼워 넣었습니다. “이준호”를 넣으면 잘 동작합니다.', '하지만 이 방식은 손님이 적은 글자를 <strong>SQL의 일부</strong>로 만듭니다. 평범한 이름 대신 다른 것을 적으면 어떻게 될까요?'],
      ...LINE, packets: trip('이준호', 1), sql: "SELECT * FROM customers\nWHERE name = '이준호';", ...near(normal),
    },
    {
      kind: '문제', short: 'SQL 인젝션', title: '입력값이 명령으로 바뀝니다',
      body: [`누군가 이름 칸에 <code>${EVIL}</code>을 적었습니다. 작은따옴표가 이름을 끝내 버리고, 뒤의 글자는 <strong>조건</strong>이 됩니다.`, '<code>\'1\'=\'1\'</code>은 항상 참이라 모든 고객의 정보가 나갑니다. 이런 공격이 <strong>SQL 인젝션</strong>입니다. 데이터를 바꾸거나 지우는 데 쓰일 수도 있습니다.'],
      ...LINE, packets: trip("' OR …", 4), notes: [{ on: 'db', at: 4.3, text: '전부 통과!', tone: 'bad' }],
      sql: `SELECT * FROM customers\nWHERE name = '${EVIL}';`, ...near(leaked),
    },
    {
      kind: '해결', short: '값은 따로', title: 'SQL과 값을 따로 보냅니다',
      body: ['값이 들어갈 자리에 <code>?</code>만 적고, 값은 따로 넘깁니다. 이런 방식을 <strong>매개변수화된 쿼리</strong>라고 합니다.', '이제 무엇을 적어도 DB는 그것을 <strong>이름 한 개</strong>로만 봅니다. 그런 이름의 고객은 없으니 0명이 나옵니다. 따옴표를 직접 걸러 내려 하지 말고 항상 이 방법을 쓰세요.', '자리 표시는 DB와 라이브러리에 따라 <code>$1</code>이나 <code>:name</code>이기도 합니다.'],
      ...LINE, packets: trip("' OR …", 0, 'SQL + 값'),
      sql: 'SELECT * FROM customers\nWHERE name = ?;', params: [EVIL], ...near(nobody),
    },
    {
      kind: '개념', short: '문서 DB', title: '표가 아닌 DB도 있습니다',
      body: ['지금까지 본 것처럼 표와 SQL을 쓰는 DB를 <strong>관계형 DB</strong>라고 합니다. 그 밖의 DB는 흔히 <strong>NoSQL</strong>이라고 부릅니다.', '그중 <strong>문서 DB</strong>는 주문 하나를 고객, 책까지 묶어 문서 한 장으로 저장합니다. 한 번에 꺼내기 쉽고 문서마다 모양이 달라도 됩니다. 대신 같은 정보가 여러 문서에 반복될 수 있습니다.'],
      things: { app: [0, 0], db: [0, -280], docs: [-300, 0] }, labels: { db: '관계형 DB' }, links: [['app', 'db'], ['app', 'docs']],
      packets: [ask('app', 'docs', 0, '1번 주문'), answer('docs', 'app', 1.4, '문서 1장')],
      code: '{\n  "id": 1,\n  "customer": {\n    "name": "김민지", "city": "서울"\n  },\n  "book": "파도의 시간"\n}',
    },
    {
      kind: '개념', short: '고르기', title: '무엇으로 시작할까요?',
      body: ['<dl class="terms"><dt>관계형 DB</dt><dd>데이터끼리 연결되고 정확해야 할 때. 주문, 결제, 회원</dd><dt>문서 DB</dt><dd>한 덩어리로 읽고 쓰며 모양이 자주 바뀔 때. 상품 상세, 설정</dd><dt>키-값 DB</dt><dd>이름표로 아주 빠르게 꺼낼 때. 로그인 상태, 임시 저장</dd></dl>', '경계가 뚜렷하지는 않습니다. 관계형 DB도 문서를 담을 수 있고, 트랜잭션을 지원하는 문서 DB도 있습니다. 확신이 없다면 <strong>관계형 DB로 시작</strong>하는 편이 무난합니다.'],
      things: { app: [0, 0], db: [0, -280], docs: [-300, 0] }, labels: { db: '관계형 DB' }, links: [['app', 'db'], ['app', 'docs']],
      packets: [ask('app', 'db', 0, '주문'), answer('db', 'app', 1.4), ask('app', 'docs', 1.8, '상품 상세'), answer('docs', 'app', 3.2)],
    },
    {
      kind: '요약', short: '정리', title: '이제 DB와 대화할 수 있습니다',
      body: ['<dl class="terms"><dt>연결</dt><dd>앱이 드라이버로 SQL을 보냅니다. 비밀번호는 환경 변수에 둡니다</dd><dt>입력값</dt><dd>SQL에 이어 붙이지 말고 따로 보냅니다</dd><dt>선택</dt><dd>데이터가 어떻게 연결되고 쓰이는지 보고 고릅니다</dd></dl>', '파일에 적던 서점의 주문은 이제 표에 담기고, 서로 연결되고, 안전하게 저장됩니다. 작은 앱을 하나 골라 표부터 그려 보세요.'],
      ...LINE, packets: [0, 0.8, 1.6].flatMap((d) => [ask('customer', 'app', d, '검색'), ask('app', 'db', d + 1.1, 'SQL'), answer('db', 'app', d + 2.5), answer('app', 'customer', d + 3.6)]),
      trays: [trayOf('customers 고객', still(customers), -560)],
    },
  ],
};
