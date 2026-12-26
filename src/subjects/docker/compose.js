import { answer, ask } from '../../story.js';
import { legend, row } from './kit.js';

const YAML = `services:
  web:
    build: .
    ports:
    - "8080:3000"
    environment:
      DB_HOST: db
  db:
    image: postgres:17
    env_file: db.env
    volumes:
    - db-data:/var/lib/postgresql/data

volumes:
  db-data:`;
const SHOP = { ...row('shop', 'store', 'volume'), labels: { shop: 'web', store: 'db', volume: 'db-data' }, zones: [{ label: 'Compose 네트워크', at: [-90, -370, 90, 90] }] };
const steps = (rows, title = '진행 상황') => [{ title, cols: ['대상', '상태'], lines: rows.map(([name, before, ...then]) => ({ cells: [name, before], then: then.map(([at, state, text, note = '']) => ({ at, state, note, cells: [name, text] })) })) }];

export const compose = {
  id: 'compose',
  title: 'Compose로 한 번에',
  summary: '여러 컨테이너를 파일 하나에 적고 함께 켭니다',
  legend,
  steps: [
    {
      kind: '문제', short: '긴 명령', title: '서점 하나 켜는 데 명령이 네 개입니다',
      body: ['네트워크를 만들고, 볼륨을 만들고, DB를 켜고, 앱을 켜야 합니다. 순서와 옵션을 모두 외워야 합니다.', '옵션 하나만 빠뜨려도 앱이 DB에 연결되지 못합니다. 동료에게도 이 과정을 <strong>말로 설명</strong>해야 합니다.'],
      ...SHOP, zones: [{ label: 'shop-net 네트워크', at: [-90, -370, 90, 90] }], packets: [{ ...ask('shop', 'store', 2.8, 'db?'), stop: 0.3 }],
      notes: [{ on: 'shop', at: 3.1, text: '연결 실패!', tone: 'bad' }],
      cards: [{ title: '손으로 한 일', lines: [['네트워크 만들기', 'new', '완료'], ['볼륨 만들기', 'new', '완료'], ['DB 켜기', 'new', '완료'], ['앱 켜기 (--network 빠뜨림)', 'bad', '실수']].map(([text, state, note], i) => ({ text, at: 0.4 + i * 0.6, state, note })) }],
    },
    {
      kind: '해결', short: 'compose.yaml', title: '필요한 것을 파일 하나에 적습니다',
      body: ['<strong>Docker Compose</strong>는 <code>compose.yaml</code>에 적은 대로 컨테이너들을 준비합니다. <code>services</code> 아래에 적은 <code>web</code>과 <code>db</code>를 서비스라고 하고, 서비스마다 컨테이너가 켜집니다.', '앞에서 명령에 붙이던 옵션을 여기에 적습니다. <code>ports</code>는 <code>-p</code>, <code>volumes</code>는 <code>-v</code>, <code>environment</code>는 <code>-e</code>와 같습니다. 네트워크는 적지 않아도 <strong>자동으로</strong> 만들어지고, 서비스 이름이 주소가 됩니다.'],
      ...SHOP, packets: [ask('shop', 'store', 0.6, 'db:5432'), ask('store', 'volume', 1.8, '저장'), answer('store', 'shop', 3, '연결됨')],
      code: YAML,
    },
    {
      kind: '해결', short: 'up', title: '한 줄로 모두 켭니다',
      body: ['<code>docker compose up -d</code>가 파일을 읽어, 아직 없는 네트워크·볼륨·컨테이너를 만들고 모두 켭니다.', '파일을 코드와 함께 저장소에 넣어 두면, 동료도 <strong>같은 한 줄</strong>로 똑같은 환경을 만듭니다. 비밀값이 든 <code>db.env</code>는 저장소에 올리지 않습니다.'],
      things: { laptop: [0, 280], engine: [0, 0], shop: [-290, 0], store: [0, -290] }, labels: { shop: 'web', store: 'db' }, links: [['laptop', 'engine'], ['engine', 'shop'], ['engine', 'store']],
      packets: [ask('laptop', 'engine', 0, 'up'), ask('engine', 'store', 2, '시작'), ask('engine', 'shop', 2.4, '시작'), answer('engine', 'laptop', 3.8, '완료')],
      code: 'docker compose up -d',
      cards: steps([['네트워크', '없음', [1.2, 'new', '만듦']], ['db-data', '없음', [1.6, 'new', '만듦']], ['db', '없음', [3, 'new', '실행 중']], ['web', '없음', [3.4, 'new', '실행 중']]]),
    },
    {
      kind: '문제', short: '너무 빠른 앱', title: 'DB가 준비되기 전에 앱이 말을 겁니다',
      body: ['두 컨테이너가 함께 켜졌지만, DB는 켜진 뒤에도 준비할 시간이 필요합니다. 앱이 그사이에 연결하려다 실패해 멈췄습니다.', '<code>depends_on</code>은 먼저 켤 서비스를 적는 자리입니다. 여기에 이름만 적으면 <strong>켜는 순서</strong>만 정해집니다. 준비가 끝날 때까지 기다려 주지는 않습니다.'],
      ...SHOP, packets: [ask('shop', 'store', 0.8, '연결'), answer('store', 'shop', 2, '아직 안 돼요')], off: { shop: 3.1 },
      notes: [{ on: 'store', at: 0, until: 3.8, text: '준비 중…' }, { on: 'shop', at: 3.1, text: '멈춤!', tone: 'bad' }],
      code: 'services:\n  web:\n    depends_on:\n      - db',
      cards: steps([['db', '켜짐, 준비 중', [3.8, 'new', '준비됨']], ['web', '켜짐', [3.1, 'bad', '멈춤']]], '컨테이너 상태'),
    },
    {
      kind: '해결', short: '준비 확인', title: '준비됐는지 물어보고 켭니다',
      body: ['<code>healthcheck</code>에는 “준비됐니?”를 확인할 명령과 간격을 적습니다. 여기서는 <code>pg_isready</code>로 DB가 접속을 받는지 5초마다 확인합니다. <code>service_healthy</code>는 <strong>그 확인을 통과한 뒤</strong> 앱을 켜라는 뜻입니다.', '운영 중에도 DB 연결은 끊길 수 있습니다. 앱에도 연결을 다시 시도하는 코드를 두는 것이 좋습니다.'],
      ...SHOP, packets: [ask('shop', 'store', 3.6, '연결'), answer('store', 'shop', 4.8, '연결됨')], off: { shop: [-9, 3] },
      notes: [{ on: 'store', at: 0, until: 2.4, text: '준비 중…' }],
      code: 'services:\n  web:\n    depends_on:\n      db:\n        condition: service_healthy\n  db:\n    healthcheck:\n      test: pg_isready -U postgres\n      interval: 5s',
      cards: steps([['db', '준비 중', [2.4, 'new', '준비됨']], ['web', '기다리는 중', [3, 'new', '실행 중']]], '컨테이너 상태'),
    },
    {
      kind: '개념', short: '고친 뒤', title: '바뀐 것만 새로 만듭니다',
      body: ['코드를 고쳤다면 <code>docker compose up -d</code>에 <code>--build</code>를 붙입니다. 그러면 이미지를 다시 만들고, <strong>달라진 컨테이너만</strong> 교체합니다. 그대로인 <code>db</code>는 계속 켜져 있습니다.', '로그는 <code>docker compose logs web</code>, 상태는 <code>docker compose ps</code>로 봅니다.'],
      ...SHOP, packets: [ask('shop', 'store', 3.4, '연결'), answer('store', 'shop', 4.6, '연결됨')], off: { shop: [1.6, 3] },
      code: 'docker compose up -d --build',
      cards: steps([['web 이미지', '이전 코드', [1.2, 'new', '새 코드']], ['web', '실행 중', [1.6, 'checking', '교체 중'], [3, 'new', '실행 중', '새 컨테이너']], ['db', '실행 중', [1.6, '', '실행 중', '그대로']]]),
    },
    {
      kind: '문제', short: 'down과 -v', title: '정리할 때는 -v를 조심하세요',
      body: ['<code>docker compose down</code>은 컨테이너와 네트워크를 지우고, 볼륨은 <strong>남겨 둡니다</strong>. 다시 <code>up</code>하면 주문이 그대로 있습니다.', '<code>-v</code>를 붙이면 <strong>볼륨까지 지워집니다</strong>. 연습용 데이터를 비울 때는 편하지만, 진짜 데이터가 있다면 되돌릴 수 없습니다.'],
      ...SHOP, off: { shop: 1, store: 1.3, volume: 3 }, notes: [{ on: 'volume', at: 3, text: '데이터 삭제!', tone: 'bad' }],
      code: 'docker compose down\ndocker compose down -v  # 볼륨까지 삭제',
      cards: [{ title: '남는 것과 지워지는 것', cols: ['대상', 'down', 'down -v'], lines: [{ cells: ['컨테이너', '삭제', '삭제'], then: [{ at: 1, state: 'passed' }] }, { cells: ['네트워크', '삭제', '삭제'], then: [{ at: 1.3, state: 'passed' }] }, { cells: ['볼륨', '남음', '삭제'], then: [{ at: 3, state: 'bad', note: '주의' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '파일 하나, 명령 하나',
      body: ['<dl class="terms"><dt>compose.yaml</dt><dd>필요한 컨테이너와 옵션을 적습니다</dd><dt>up -d --build</dt><dd>이미지를 다시 만들고 달라진 컨테이너만 교체합니다</dd><dt>healthcheck</dt><dd>준비됐는지 확인합니다. 앱은 통과한 뒤에 켜게 합니다</dd><dt>down</dt><dd>컨테이너와 네트워크를 지웁니다. -v를 붙이면 볼륨까지 지웁니다</dd></dl>', 'Compose는 컴퓨터 한 대에서 여러 컨테이너를 다룰 때 알맞습니다.'],
      ...SHOP, packets: [ask('shop', 'store', 0, 'db:5432'), ask('store', 'volume', 1.1, '저장'), answer('store', 'shop', 2.4, '완료')],
    },
  ],
};
