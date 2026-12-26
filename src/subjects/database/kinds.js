import { answer, ask } from '../../story.js';
import { fork, row, timeline } from '../kit.js';
import { APP_DB, legend, line, query, still } from './shop.js';

const BOTH = { ...fork('app', 'docs', 'db'), labels: { db: '관계형 DB' } };
const DOCS = row('app', 'docs');
const PRODUCTS = "CREATE TABLE products (name TEXT, pages INTEGER, size TEXT, volt INTEGER); INSERT INTO products VALUES ('파도의 시간', 320, NULL, NULL), ('서점 티셔츠', NULL, 'M', NULL), ('독서등', NULL, NULL, 220);";
const products = [['파도의 시간', 320, null, null], ['서점 티셔츠', null, 'M', null], ['독서등', null, null, 220]];

export const kinds = {
  id: 'kinds',
  title: '관계형과 비관계형',
  summary: '표에 담는 DB와 다른 모양으로 담는 DB, 얻는 것과 잃는 것, 고르는 기준',
  legend,
  steps: [
    {
      kind: '개념', short: '관계형', title: '표에 나눠 담고, 물을 때 합칩니다',
      body: ['지금까지 쓴 DB가 <strong>관계형 DB</strong>입니다. 모양이 정해진 표에 나눠 담고, 번호로 이어 두었다가 SQL로 합쳐 봅니다. MySQL, PostgreSQL, SQLite가 여기에 속합니다.', '이름 속의 “관계”(relation)는 표 사이의 선이 아니라, 원래 <strong>표 하나</strong>를 가리키는 수학 용어입니다. 함께 묶인 값들이 행 하나이고, 그런 행을 모은 표가 “관계”입니다.'],
      ...APP_DB, labels: { db: '관계형 DB' }, packets: query(2, 1.4), sql: 'SELECT orders.id, customers.name\nFROM orders\nJOIN customers\n  ON orders.customer_id = customers.id\nWHERE customers.id = 1;',
      cards: [{ title: '두 표를 합친 결과', cols: ['id', 'name'], lines: timeline([[[1, '김민지'], 2.4], [[2, '김민지'], 2.7]]), check: true }],
    },
    {
      kind: '문제', short: '제각각인 모양', title: '상품마다 적을 것이 다릅니다',
      body: ['서점이 옷과 독서등도 팔기 시작했습니다. 책에는 쪽수, 옷에는 크기, 독서등에는 전압이 필요합니다. 한 표에 담으니 <strong>빈칸이 가득합니다</strong>.', '상품 종류가 늘 때마다 열도 늘려야 합니다. 종류마다 표를 나눌 수도 있지만, 수백 가지라면 그것도 어렵습니다. 표가 늘 가장 편한 모양은 아닙니다.'],
      ...APP_DB, labels: { db: '관계형 DB' }, packets: [ask('app', 'db', 0, '상품 목록'), answer('db', 'app', 1.4, '상품 3개')], setup: PRODUCTS, sql: 'SELECT * FROM products;',
      cards: [{ title: 'products', cols: ['name', 'pages', 'size', 'volt'], lines: products.map((cells, i) => ({ cells, at: 2.4 + i * 0.3, state: 'checking' })), check: true }],
    },
    {
      kind: '개념', short: '비관계형', title: '표가 아닌 모양으로 담습니다',
      body: ['표 대신 다른 모양을 쓰는 DB를 묶어 <strong>비관계형 DB</strong>, 흔히 <strong>NoSQL</strong>이라고 부릅니다. “SQL만 있는 것은 아니다”(Not only SQL)로 풀이하곤 합니다.', '하나의 기술이 아니라 <strong>서로 다른 여러 종류</strong>의 이름입니다. 넓은 열 DB는 행마다 가진 열이 달라도 되고, 여러 서버에 나눠 많은 기록을 쌓는 데 씁니다. 나머지는 차례로 봅니다.'],
      ...line('종류', '흔한 네 가지', ['종류', '담는 모양', '예'], [['문서', ['문서', '한 장에 모아 담기', 'MongoDB']], ['키-값', ['키-값', '이름표와 값', 'Redis']], ['넓은 열', ['넓은 열', '행마다 다른 열', 'Cassandra']], ['그래프', ['그래프', '점과 선', 'Neo4j']]]),
    },
    {
      kind: '개념', short: '문서 DB', title: '함께 볼 것을 한 장에 담습니다',
      body: ['<strong>문서 DB</strong>는 주문 하나를 고객, 책까지 묶어 문서 한 장으로 저장합니다. 화면에 필요한 것이 한 장에 있어 <strong>합치지 않고 한 번에</strong> 꺼냅니다.', '문서마다 항목이 달라도 되므로 앞의 상품들도 빈칸 없이 담깁니다. 대신 모양이 맞는지는 앱이 챙겨야 할 때가 많습니다. 검사 규칙을 걸 수 있는 제품도 있습니다.'],
      ...DOCS, packets: [ask('app', 'docs', 0, '1번 주문'), answer('docs', 'app', 1.4, '문서 1장')],
      code: '{\n  "id": 1,\n  "customer": {\n    "name": "김민지", "city": "서울"\n  },\n  "book": "파도의 시간"\n}',
    },
    {
      kind: '개념', short: '키-값 DB', title: '이름표를 주면 값을 돌려줍니다',
      body: ['<strong>키-값 DB</strong>는 물품 보관함과 같습니다. 번호표(키)를 내밀면 안에 든 것(값)을 바로 줍니다. 그림에서는 로그인 정보의 키 <code>login:a81f</code>를 내밀어 “1번 고객”이라는 값을 받습니다. 하는 일이 단순하고, 메모리에 두는 제품이 많아 <strong>아주 빠릅니다</strong>.', '대신 “서울에 사는 사람은?”처럼 <strong>값의 내용으로</strong> 찾는 일에는 맞지 않습니다. 로그인 상태나 잠깐 쓸 계산 결과를 두기에 좋습니다.'],
      ...row('app', 'cache'), labels: { cache: '키-값 DB' }, packets: [ask('app', 'cache', 0, 'login:a81f'), answer('cache', 'app', 1.2, '1번 고객')],
      cards: [{ title: '보관함', cols: ['키', '값'], lines: [{ cells: ['login:a81f', '1번 고객'], then: [{ at: 1, state: 'new', note: '찾음' }] }, { cells: ['login:c07d', '3번 고객'] }, { cells: ['best:today', '별을 읽는 법'] }] }],
    },
    {
      kind: '개념', short: '그래프 DB', title: '이어진 것을 따라갑니다',
      body: ['<strong>그래프 DB</strong>는 사람이나 책을 점으로, “샀다” 같은 사이를 <strong>선으로</strong> 저장합니다. “민지와 같은 책을 산 사람은?”은 선을 따라가면 나옵니다.', '관계형 DB도 JOIN으로 답할 수 있습니다. 다만 “친구의 친구의 친구”처럼 <strong>여러 번 건너가는</strong> 질문이 많으면 그래프가 쓰기 쉽습니다. 추천이나 사기 거래 찾기에 씁니다.'],
      ...row('minji', 'file', 'junho'), labels: { file: '별을 읽는 법' }, packets: [ask('minji', 'file', 0.2, '산 책은?'), ask('file', 'junho', 1.5, '산 사람은?')],
      cards: [{ title: '저장된 선', cols: ['누가', '한 일', '무엇을'], lines: [{ cells: ['민지', '샀다', '별을 읽는 법'], then: [{ at: 1.2, state: 'new', note: '1. 산 책' }] }, { cells: ['준호', '샀다', '별을 읽는 법'], then: [{ at: 2.5, state: 'new', note: '2. 찾음' }] }] }],
    },
    {
      kind: '문제', short: '반복의 대가', title: '한 장에 담으면 고칠 곳이 늘어납니다',
      body: ['민지가 이름을 바꿨습니다. 관계형 DB라면 고객 표의 한 행만 고치면 됩니다. 문서 DB에는 주문 문서마다 이름이 들어 있어 <strong>모두 찾아 고쳐야</strong> 합니다.', '하나를 빠뜨리면 서로 다른 이름이 남습니다. 그래서 자주 바뀌고 여러 곳에서 쓰는 값은 문서에도 <strong>번호만</strong> 적어 두기도 합니다. 읽기 쉬움과 고치기 쉬움을 맞바꾸는 셈입니다.'],
      ...DOCS, packets: [ask('app', 'docs', 0, '이름 변경'), answer('docs', 'app', 1.8, '1장 고침')],
      cards: [{ title: '주문 문서 속의 이름', cols: ['문서', 'name'], lines: [{ cells: ['주문 1', '김민지'], then: [{ at: 1.2, cells: ['주문 1', '김민서'], state: 'new', note: '고침' }] }, { cells: ['주문 2', '김민지'], then: [{ at: 2.8, state: 'bad', note: '빠뜨림' }] }] }],
    },
    {
      kind: '개념', short: '여러 대', title: '서버를 늘려 나눠 담기',
      body: ['데이터가 한 대에 담기지 않으면 고객 번호 같은 기준으로 <strong>여러 서버에 나눕니다</strong>. 비관계형 DB에는 처음부터 이렇게 쓰도록 만든 것이 많습니다. 한 고객의 일은 한 서버에서 끝나 빠릅니다.', '하지만 “주문이 모두 몇 건?”은 여러 서버에 물어 답을 더해야 합니다. 관계형 DB도 나눌 수 있지만, 서버를 넘나드는 JOIN과 트랜잭션이 까다롭습니다. 대부분의 서비스는 <strong>한 대로도 오래</strong> 버팁니다.'],
      ...fork('app', 'serverB', 'server'), labels: { serverB: 'DB 서버 1', server: 'DB 서버 2' },
      packets: [ask('app', 'serverB', 0, '1번 고객 주문?'), answer('serverB', 'app', 1.2, '2건'), ask('app', 'serverB', 2.6, '모두 몇 건?'), ask('app', 'server', 2.6, '모두 몇 건?'), answer('serverB', 'app', 3.8, '3건'), answer('server', 'app', 3.8, '1건')],
      cards: [{ title: '물어본 서버', cols: ['질문', '서버', '답'], lines: timeline([[['1번 고객의 주문', '1대', '2건'], 2.2], [['모두의 주문', '2대', '3 + 1 = 4건'], 4.8, '모아서 계산', 'checking']]) }],
    },
    {
      kind: '개념', short: '고르기', title: '무엇으로 시작할까요?',
      body: ['주문, 결제, 회원처럼 <strong>서로 이어지고 정확해야 하는</strong> 데이터는 관계형이 어울립니다. 한 덩어리로 읽고 쓰며 모양이 제각각인 상품 상세나 설정은 문서 DB가 편합니다.', '경계가 뚜렷하지는 않습니다. 관계형 DB도 문서를 담을 수 있고, 트랜잭션을 지원하는 문서 DB도 있습니다. 둘을 함께 쓰기도 합니다. 확신이 없다면 <strong>관계형 DB로 시작</strong>하는 편이 무난합니다.'],
      ...BOTH, packets: [ask('app', 'db', 0, '주문'), answer('db', 'app', 1.4, '주문 1건'), ask('app', 'docs', 1.8, '상품 상세'), answer('docs', 'app', 3.2, '문서 1장')],
      cards: [{ title: '견주어 보기', cols: ['', '관계형', '문서 DB'], lines: still([['모양', '미리 정함', '저마다 다름'], ['함께 읽기', 'JOIN으로 합침', '한 장에 담음'], ['고치기', '한 곳', '여러 장일 수도'], ['새 질문', '답하기 쉬움', '문서 모양에 달림']]) }],
    },
    {
      kind: '요약', short: '정리', title: '담는 모양이 다를 뿐입니다',
      body: ['<dl class="terms"><dt>관계형 DB</dt><dd>모양이 정해진 표에 나눠 담고 SQL로 합칩니다</dd><dt>문서 DB</dt><dd>함께 볼 것을 한 장에 담습니다</dd><dt>키-값 DB</dt><dd>이름표로 아주 빠르게 꺼냅니다</dd><dt>그래프 DB</dt><dd>점과 선을 따라 찾습니다</dd></dl>', '무엇이 더 좋은지가 아니라 <strong>어떤 질문을 자주 하는지</strong>로 고릅니다. 이제 앱에서 DB를 실제로 써 봅니다.'],
      ...BOTH, packets: [ask('app', 'db', 0, '주문'), answer('db', 'app', 1.4, '주문 1건'), ask('app', 'docs', 1.8, '상품 상세'), answer('docs', 'app', 3.2, '문서 1장')],
    },
  ],
};
