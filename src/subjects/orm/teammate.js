import { answer, ask } from '../../story.js';
import { APPLY, DESK, file, legend, marked, row, timeline } from './kit.js';

const mine = (at) => ({ title: '내 DB의 books', cols: ['id', 'title', 'author'], lines: [['1', '파도의 시간'], ['2', '작은 서점의 밤']].map((cells) => ({ cells: [...cells, '열 없음'], then: [{ at, cells: [...cells, null], state: 'new' }] })) });

export const teammate = {
  id: 'teammate',
  title: '동료의 변경 받기',
  summary: '다른 사람이 바꾼 스키마를 내 DB에 반영하고, 어긋났을 때 바로잡는 방법',
  legend,
  steps: [
    {
      kind: '문제', short: '받은 직후', title: '코드를 받았더니 앱이 멈췄습니다',
      body: ['준호가 책에 저자 열을 더하고 저장소에 올렸습니다. 나는 <code>git pull</code>로 받아 앱을 켰는데, 책 목록에서 “<strong>author 열이 없다</strong>”는 오류가 납니다.', '준호의 코드는 저자를 찾는데 내 DB에는 그 열이 없습니다. Git은 <strong>파일만</strong> 옮겨 줄 뿐, 내 컴퓨터의 DB는 건드리지 않습니다.'],
      ...row('laptopB', 'hub', 'laptop', 'db'), labels: { laptopB: '준호 컴퓨터', hub: 'Git 저장소', db: '내 DB' },
      packets: [file('laptopB', 'hub', 0, '저자 열'), ask('laptop', 'hub', 1.2, 'pull'), file('hub', 'laptop', 2.4, '저자 열'), ask('laptop', 'db', 3.8, '저자?'), answer('db', 'laptop', 5, '오류')],
    },
    {
      kind: '개념', short: '따라온 것', title: '바꾸는 방법은 이미 와 있습니다',
      body: ['다행히 필요한 것은 모두 받았습니다. 준호가 만든 <strong>마이그레이션 파일</strong>이 함께 왔기 때문입니다. 나는 스키마를 고치거나 SQL을 새로 만들지 않고, 받은 파일을 내 DB에 적용하기만 합니다.', 'Prisma 8은 스키마의 번역본(<code>contract.json</code> 등)도 Git으로 오므로 새로 만들지 않아도 됩니다. <strong>Prisma 7의 Client는 오지 않습니다.</strong> 7을 쓴다면 <code>npx prisma generate</code>도 실행해야 합니다.'],
      ...row('hub', 'laptop'), labels: { hub: 'Git 저장소' }, packets: [ask('laptop', 'hub', 0, 'pull'), file('hub', 'laptop', 1.2, '스키마'), file('hub', 'laptop', 1.8, 'SQL')],
      cards: [{ title: 'git pull로 오나요?', lines: marked([['스키마', 2.2, '옴'], ['마이그레이션 파일', 2.8, '옴'], ['Prisma 8의 번역본', 3, '옴'], ['Prisma 7의 Client', 3.4, '안 옴', 'bad'], ['내 DB의 표', 3.6, '그대로', 'bad']]) }],
    },
    {
      kind: '해결', short: 'Prisma로', title: '받고, 남은 것을 보고, 적용합니다',
      body: ['<code>migration status</code>는 받은 파일 가운데 내 DB에 <strong>아직 안 한 것</strong>을 보여 줍니다. 준호의 <code>add_author</code>가 남아 있습니다. <code>db migrate</code>를 실행하면 그것만 적용됩니다.', '<code>npm install</code>은 준호가 꾸러미를 더했을 때를 위한 것입니다. Prisma 7이라면 코드의 마지막 두 줄 대신 <code>npx prisma migrate dev</code>와 <code>npx prisma generate</code>를 실행합니다.'],
      ...DESK, packets: [ask('laptop', 'hub', 0, 'pull'), file('hub', 'laptop', 1.2, '저자 열'), ask('laptop', 'db', 2.4, '남은 것?'), answer('db', 'laptop', 3.5, '1개'), file('laptop', 'db', 4.7, '저자 열'), answer('db', 'laptop', 5.9, '됨')],
      code: 'git pull\nnpm install\nnpx prisma migration status\nnpx prisma db migrate',
      cards: [{ title: '내 DB의 적용 기록', lines: [...timeline([['init', 0, '적용됨'], ['add_stock', 0, '적용됨'], ['add_orders', 0, '적용됨']]), { cells: ['add_author'], at: 2.2, state: 'checking', note: '남음', then: [{ at: 5.7, state: 'new', note: '적용됨' }] }] }],
    },
    {
      kind: '해결', short: 'Drizzle로', title: '받고, 적용합니다',
      body: ['Drizzle은 실행할 명령이 하나 적습니다. <code>drizzle-kit migrate</code>가 내 DB의 기록을 보고 준호의 파일만 적용합니다. <strong><code>generate</code>는 실행하지 않습니다.</strong> 그것은 내가 스키마를 바꿨을 때 쓰는 명령입니다.', '명령 도구인 drizzle-kit은 버전 번호가 Drizzle과 따로 매겨집니다. Drizzle 0.45와 함께 쓰는 drizzle-kit 0.31에는 남은 것을 보여 주는 명령이 없고, 적용할 것이 없어도 똑같이 “성공”이라고 나옵니다. 무엇이 왔는지는 <code>drizzle</code> 폴더에 새로 생긴 <code>.sql</code> 파일로 확인합니다.'],
      ...DESK, packets: [ask('laptop', 'hub', 0, 'pull'), file('hub', 'laptop', 1.2, '저자 열'), file('laptop', 'db', 2.6, '저자 열'), answer('db', 'laptop', 3.8, '됨')],
      code: 'git pull\nnpm install\nnpx drizzle-kit migrate',
      cards: [{ title: 'drizzle 폴더와 내 DB', lines: [...timeline([['0000_init', 0, '적용됨'], ['0001_add_stock', 0, '적용됨'], ['0002_add_orders', 0, '적용됨']]), { cells: ['0003_add_author'], at: 2.2, state: 'checking', note: '새로 옴', then: [{ at: 3.6, state: 'new', note: '적용됨' }] }] }],
    },
    {
      kind: '개념', short: '내 데이터', title: '열만 늘고, 넣어 둔 책은 그대로입니다',
      body: ['적용해도 내 DB에 넣어 둔 책은 사라지지 않습니다. 저자 열이 생기고, 원래 있던 책의 저자는 <strong>비어 있습니다</strong>(NULL). 준호의 DB에 있던 데이터는 오지 않습니다. 마이그레이션은 표의 모양만 옮깁니다.', '단, 받은 파일이 열을 지우는 내용이면 내 데이터도 지워집니다. 적용하기 전에 받은 SQL을 한 번 읽어 보세요.'],
      ...APPLY, packets: [file('laptop', 'db', 0, '저자 열'), answer('db', 'laptop', 1.4, '됨')],
      cards: [mine(1.2)],
    },
    {
      kind: '개념', short: '나도 고치던 중', title: '동료 것을 먼저, 내 것은 그다음에',
      body: ['나도 출판사 열을 더하려고 스키마를 고치던 중이었습니다. 이때는 <strong>내 마이그레이션을 만들기 전에</strong> 준호의 것을 먼저 받습니다. 고치던 것을 <code>git stash</code>로 잠시 치워 두고, 받아서 적용한 뒤 다시 꺼냅니다.', '그런 다음 만들기 명령을 실행하면, 저자 열이 있는 모양과 견줘 <strong>출판사 열만</strong> 담긴 파일이 나옵니다. 이미 내 마이그레이션까지 만들었다면 “버전 관리와 배포” 레슨의 “다시 만들기”를 따릅니다.'],
      things: {}, trays: [{ label: '적용할 순서', at: [0, 0], lines: [{ cells: ['지금 표'], state: 'new' }, { cells: ['저자'], at: 1.4, state: 'new' }, { cells: ['출판사'], at: 3, state: 'checking', then: [{ at: 4, state: 'new' }] }] }],
      code: 'git stash          # 내 것 치우기\ngit pull\nnpx drizzle-kit migrate  # 준호 것\ngit stash pop      # 내 것 꺼내기\nnpx drizzle-kit generate \\\n  --name add_publisher\nnpx drizzle-kit migrate  # 내 것',
      cards: [{ title: 'Prisma 8에서는', cols: ['할 일', '명령'], lines: timeline([[['준호 것 적용', 'db migrate'], 1.4], [['코드 만들기', 'contract emit'], 2.4], [['내 것 만들기', 'migration plan'], 3], [['내 것 적용', 'db migrate'], 4]]) }],
    },
    {
      kind: '문제', short: '어긋난 내 DB', title: '손댄 DB에는 적용이 안 될 수 있습니다',
      body: ['며칠 전 나는 연습 삼아 <strong>바로 맞추기</strong>(<code>push</code>, <code>db update</code>)로 내 DB에 열을 하나 넣어 두었습니다. 마이그레이션 기록에는 없는 변경입니다. 이제 준호의 파일을 적용하면 어긋날 수 있습니다.', '카드는 실제로 나온 반응입니다. 내가 넣어 둔 것이 준호와 <strong>같은 저자 열</strong>이면, Drizzle은 그 열을 또 만들려다 실패하고 Prisma 8은 문제없이 넘어갑니다. 메모처럼 <strong>다른 열</strong>이면, Drizzle은 그 열이 있는 줄 모른 채 저자 열을 더하고 Prisma 8은 기록에 없는 모양이라며 적용을 거절합니다. 오류가 났다고 받은 파일을 고치지는 않습니다. 파일이 아니라 내 DB가 어긋난 것입니다.'],
      ...APPLY, packets: [file('laptop', 'db', 1, '저자 열'), answer('db', 'laptop', 2.4, '실패')],
      notes: [{ on: 'db', at: 0.2, text: '이미 손댐', tone: 'bad' }],
      cards: [{ title: '준호의 저자 열을 적용하면', cols: ['내가 넣어 둔 열', 'Prisma 8', 'Drizzle'], lines: timeline([[['저자 (같은 열)', '넘어감', '실패'], 2.2, '', 'bad'], [['메모 (다른 열)', '거절', '적용, 메모도 남음'], 3, '', 'bad']]) }],
    },
    {
      kind: '해결', short: '비우고 다시', title: '내 DB는 언제든 다시 만들 수 있습니다',
      body: ['내 DB에는 연습용 데이터만 있으니 <strong>지우고 새로 만드는 것</strong>이 가장 확실합니다. 빈 DB에 적용 명령을 실행하면 첫 파일부터 준호의 파일까지 네 개가 차례로 실행되어 모두와 같은 모양이 됩니다.', '넣어 둔 책은 사라집니다. 연습용 책과 손님을 넣는 스크립트를 저장소에 함께 두면, 그것을 실행해 금방 다시 채울 수 있습니다. 이렇게 처음에 채워 넣는 데이터를 <strong>시드</strong>라고 합니다. 지우기 전에 <code>.env</code>의 주소가 내 DB인지 꼭 확인하세요. 운영 DB에는 절대 쓰지 않는 방법입니다.'],
      ...APPLY, packets: [ask('laptop', 'db', 0, '지우기'), ask('laptop', 'db', 1.4, '새로 만들기'), file('laptop', 'db', 2.8, 'SQL 4개'), answer('db', 'laptop', 4, '됨'), ask('laptop', 'db', 5.2, '시드')],
      code: 'dropdb shop      # 내 DB만!\ncreatedb shop\nnpx prisma db migrate     # Prisma\nnpx drizzle-kit migrate   # Drizzle',
      cards: [{ title: '내 DB', cols: ['', '상태'], lines: [{ cells: ['표', '어긋남'], state: 'bad', then: [{ at: 1, cells: ['표', '없음'], state: 'checking' }, { at: 3.8, cells: ['표', '모두와 같음'], state: 'new' }] }, { cells: ['책', '2권'], then: [{ at: 1, cells: ['책', '없음'], state: 'checking' }, { at: 6.2, cells: ['책', '시드로 채움'], state: 'new' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: 'pull 다음에는 적용까지 한 묶음입니다',
      body: ['<dl class="terms"><dt>받기</dt><dd>git pull은 파일만 옮깁니다</dd><dt>적용</dt><dd>받은 파일을 실행하고, 새로 만들지 않습니다</dd><dt>Prisma 7</dt><dd>generate로 Client도 새로 만듭니다</dd><dt>어긋난 내 DB</dt><dd>파일을 고치지 말고 내 DB를 다시 만듭니다</dd></dl>', '어떤 표를 만들고 데이터를 어떻게 나눠 담을지는 “데이터베이스” 주제에서 이어 보세요.'],
      ...DESK, packets: [ask('laptop', 'hub', 0, 'pull'), file('hub', 'laptop', 1.2, '저자 열'), file('laptop', 'db', 2.6, '저자 열'), answer('db', 'laptop', 3.8, '됨')],
    },
  ],
};
