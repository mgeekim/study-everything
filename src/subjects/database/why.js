import { answer, ask, write } from '../../story.js';

const SHOP = { customer: [0, 0], app: [0, -280] };
const TWO = { minji: [-290, -280], junho: [0, 0], app: [0, -280] };
const STORE = [0, -560];
const TWO_LINKS = [['minji', 'app'], ['junho', 'app']];
const OLD = [{ text: '1번 파도의 시간' }, { text: '2번 별을 읽는 법' }];

// 4단계: 원하는 주문이 나올 때까지 한 줄씩 훑는다
const LOOK = 2.4, EACH = 0.55;
const many = ['1번 파도의 시간', '2번 별을 읽는 법', '3번 고양이 사전', '4번 새벽 산책', '… 99,995줄 …', '100,000번 작은 서점의 밤'];
const found = LOOK + many.length * EACH;

// things: 물체의 바닥 위치. cards의 lines에서 at은 줄이 나타나는 시각, then은 그 뒤의 변화.
const steps = [
  {
    kind: '문제', short: '파일에 저장', title: '주문을 파일에 적어 둡니다',
    body: ['온라인 서점을 열었습니다. 주문이 들어올 때마다 앱이 <code>orders.txt</code>에 한 줄씩 적습니다.', '손님이 많지 않을 때는 이것으로 충분해 보입니다.'],
    things: { ...SHOP, file: STORE }, links: [['customer', 'app'], ['app', 'file']],
    packets: [ask('customer', 'app', 0, '주문'), write('app', 'file', 1.1), ask('customer', 'app', 2.6, '주문'), write('app', 'file', 3.7)],
    cards: [{ title: 'orders.txt', lines: [{ text: '1번 파도의 시간', at: 2.1, state: 'new', note: '추가됨' }, { text: '2번 별을 읽는 법', at: 4.7, state: 'new', note: '추가됨' }] }],
  },
  {
    kind: '문제', short: '동시 주문', title: '두 사람이 동시에 주문하면',
    body: ['앱이 민지와 준호의 주문을 함께 처리합니다. 두 작업 모두 파일을 <strong>통째로 읽어</strong> “주문이 2줄 있다”고 알고 있습니다.', '민지의 주문이 먼저 저장됐지만, 준호의 작업이 <strong>자기가 읽었던 2줄</strong>에 한 줄을 더해 파일 전체를 덮어씁니다. 민지의 주문은 오류도 없이 사라집니다.'],
    things: { ...TWO, file: STORE }, links: [...TWO_LINKS, ['app', 'file']],
    packets: [
      ask('minji', 'app', 0, '민지'), ask('junho', 'app', 0.3, '준호'),
      ask('app', 'file', 1.4, '읽기'), ask('app', 'file', 1.8, '읽기'),
      answer('file', 'app', 2.9, '2줄'), answer('file', 'app', 3.3, '2줄'),
      write('app', 'file', 4.6, '민지'), write('app', 'file', 6.2, '준호'),
    ],
    notes: [{ on: 'app', at: 4.3, until: 5.9, text: '둘 다 “2줄”로 알고 있음' }, { on: 'file', at: 7.2, text: '전체를 덮어씀!', tone: 'bad' }],
    cards: [{ title: 'orders.txt', lines: [...OLD, { text: '3번 민지의 주문', at: 5.6, state: 'new', note: '추가됨', then: [{ at: 7.2, state: 'lost', note: '사라짐' }] }, { text: '3번 준호의 주문', at: 7.2, state: 'new', note: '추가됨' }] }],
  },
  {
    kind: '문제', short: '저장 중 꺼짐', title: '저장하다가 꺼지면',
    body: ['파일에 쓰는 도중 앱이 갑자기 꺼졌습니다. 마지막 줄은 앞부분만 저장됐습니다.', '다시 켜도 앱은 이 줄이 원래 무엇이었는지 알 수 없습니다. 고치는 방법도 앱을 만드는 사람이 직접 준비해야 합니다.'],
    things: { ...SHOP, file: STORE }, links: [['customer', 'app'], ['app', 'file']],
    packets: [ask('customer', 'app', 0, '주문'), write('app', 'file', 1.1), { ...write('app', 'file', 1.6), stop: 0.5 }],
    off: { app: 2.1 },
    notes: [{ on: 'app', at: 2.1, text: '꺼짐!', tone: 'bad' }],
    cards: [{ title: 'orders.txt', lines: [...OLD, { text: '3번 고양이 사', at: 2.1, state: 'bad', note: '반만 저장됨' }] }],
  },
  {
    kind: '문제', short: '느린 찾기', title: '주문이 많아지면 찾기도 어렵습니다',
    body: ['주문이 10만 줄로 늘었습니다. 「작은 서점의 밤」 주문을 찾으려면 앱이 파일을 <strong>첫 줄부터 차례로</strong> 읽어야 합니다.', '찾을 때마다 같은 일을 반복하고, 줄이 늘수록 더 오래 걸립니다.'],
    things: { ...SHOP, file: STORE }, links: [['customer', 'app'], ['app', 'file']],
    packets: [ask('customer', 'app', 0, '찾아 줘'), ask('app', 'file', 1.1, '읽기'), answer('file', 'app', found + 0.3), answer('app', 'customer', found + 1.4)],
    notes: [{ on: 'file', at: LOOK, until: found, text: '첫 줄부터 한 줄씩' }],
    cards: [{
      title: 'orders.txt',
      lines: many.map((text, i) => ({
        text,
        then: [{ at: LOOK + i * EACH, state: 'checking', note: '확인 중' }, i === many.length - 1 ? { at: found, state: 'new', note: '찾음' } : { at: LOOK + (i + 1) * EACH, state: 'passed', note: '아님' }],
      })),
    }],
  },
  {
    kind: '해결', short: 'DB 등장', title: '데이터를 맡는 프로그램을 둡니다',
    body: ['이제 앱은 파일을 직접 고치지 않습니다. <strong>데이터베이스(DB)</strong>에 “이 주문을 추가해 줘”라고 부탁하고, 저장이 끝났다는 답을 받습니다.', '저장 도중에 문제가 생겨도 DB는 <strong>끝까지 저장하거나, 아예 저장하지 않은 상태</strong>로 되돌립니다. 반만 남은 줄은 생기지 않습니다.'],
    things: { ...SHOP, db: STORE }, links: [['customer', 'app'], ['app', 'db']],
    packets: [ask('customer', 'app', 0, '주문'), ask('app', 'db', 1.1, '추가해 줘'), answer('db', 'app', 2.8, '저장됨'), answer('app', 'customer', 3.9)],
    cards: [{ title: 'DB에 저장된 주문', lines: [...OLD, { text: '3번 고양이 사전', at: 2.5, state: 'new', note: '추가됨' }] }],
  },
  {
    kind: '해결', short: '다시 동시 주문', title: '같은 상황, 다른 결과',
    body: ['민지와 준호가 다시 동시에 주문했습니다. 앱은 파일을 통째로 바꾸는 대신, 주문마다 <strong>“한 줄 추가해 줘”</strong>라고 부탁합니다.', 'DB는 거의 동시에 온 두 부탁이 서로를 덮어쓰지 않게 기록합니다. 두 주문이 모두 남습니다.'],
    things: { ...TWO, db: STORE }, links: [...TWO_LINKS, ['app', 'db']],
    packets: [
      ask('minji', 'app', 0, '민지'), ask('junho', 'app', 0.3, '준호'),
      ask('app', 'db', 1.4, '민지'), ask('app', 'db', 1.8, '준호'),
      answer('db', 'app', 3.1, '민지 저장됨'), answer('db', 'app', 4.1, '준호 저장됨'),
      answer('app', 'minji', 4.2), answer('app', 'junho', 5.2),
    ],
    notes: [{ on: 'db', at: 2.5, until: 4.1, text: '차례로 기록' }],
    cards: [{ title: 'DB에 저장된 주문', lines: [...OLD, { text: '3번 민지의 주문', at: 2.8, state: 'new', note: '추가됨' }, { text: '4번 준호의 주문', at: 3.8, state: 'new', note: '추가됨' }] }],
  },
  {
    kind: '개념', short: 'DB의 정체', title: '그래서 DB란 무엇인가요?',
    body: ['<strong>데이터베이스(DB)</strong>는 여러 곳에서 함께 쓰려고 정리해 모아 둔 데이터입니다.', '그 데이터를 저장하고, 찾고, 지키는 프로그램이 <strong>DBMS</strong>(데이터베이스 관리 시스템)입니다. MySQL, PostgreSQL, SQLite가 DBMS입니다.', '평소에는 둘을 합쳐 그냥 “DB”라고 부릅니다. 앱은 항상 DBMS를 거쳐 데이터를 다룹니다.'],
    things: { app: [0, -280], dbms: STORE, db: [250, -560], zone: STORE }, labels: { db: '모아 둔 데이터' }, links: [['app', 'dbms'], ['dbms', 'db']],
    packets: [ask('app', 'dbms', 0, '찾아 줘'), ask('dbms', 'db', 1.3, '찾기'), answer('db', 'dbms', 2.6), answer('dbms', 'app', 3.8, '결과')],
  },
  {
    kind: '요약', short: '정리', title: 'DB가 해 주는 일',
    body: ['<dl><dt>동시에 저장하면 사라지던 주문</dt><dd>추가 부탁이 서로를 덮어쓰지 않습니다.</dd><dt>반만 저장된 줄</dt><dd>끝까지 저장되거나, 아예 저장되지 않습니다.</dd><dt>처음부터 훑던 검색</dt><dd>필요한 것만 부탁하면 찾아 줍니다.</dd></dl>', 'DB는 데이터를 맡아 저장하고, 찾고, 지켜 줍니다. 덕분에 앱은 서점 일에 집중할 수 있습니다.'],
    things: { ...SHOP, db: STORE }, links: [['customer', 'app'], ['app', 'db']],
    packets: [0, 0.7, 1.4].flatMap((d) => [ask('customer', 'app', d, '주문'), ask('app', 'db', d + 1.1, '저장'), answer('db', 'app', d + 2.7), answer('app', 'customer', d + 3.8)]),
  },
];

export const why = {
  id: 'why',
  title: 'DB란 무엇이고 왜 필요한가',
  summary: '파일에 주문을 적던 서점이 데이터베이스를 쓰게 되기까지',
  legend: { ask: '요청', answer: '응답', write: '파일에 쓰기' },
  steps,
};
