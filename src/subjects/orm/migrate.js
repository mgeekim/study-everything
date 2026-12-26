import { answer, ask } from '../../story.js';
import { APPLY, file, flow, legend, MAKE, marked, PLACES, RUN, still, timeline } from './kit.js';

const books = [[1, '파도의 시간'], [2, '작은 서점의 밤'], [3, '별을 읽는 법']];
const ids = (at, y, lines) => ({ label: at, at: [0, y], back: y !== 0, lines });

export const migrate = {
  id: 'migrate',
  title: '표를 안전하게 바꾸기',
  summary: '마이그레이션 파일을 만들고 적용하고, 데이터를 지키며 바꾸는 방법',
  legend,
  steps: [
    {
      kind: '문제', short: '손으로 바꾼 표', title: '내 DB에만 있는 열이 생깁니다',
      body: ['책의 재고를 보여 주려고 내 DB에 접속해 <code>stock</code> 열을 직접 더했습니다. 내 컴퓨터에서는 잘 됩니다.', '코드를 서버에 올리자 오류가 납니다. 운영 DB에는 그 열이 없기 때문입니다. 무엇을 언제 바꿨는지 <strong>아무 데도 적혀 있지 않아</strong>, 동료의 DB와 운영 DB는 저마다 달라집니다.'],
      ...PLACES, packets: [ask('laptop', 'db', 0, '열 추가'), answer('db', 'laptop', 1.2, '됨'), ask('server', 'docs', 2.8, '재고?'), answer('docs', 'server', 4, '오류')],
      cards: [{ title: 'stock 열이 있나요?', lines: marked([['내 DB', 1, '있음'], ['운영 DB', 3.8, '없음', 'bad']]) }],
    },
    {
      kind: '해결', short: '마이그레이션', title: '바꾸는 방법을 파일로 남깁니다',
      body: ['<strong>마이그레이션</strong>은 표를 바꾸는 방법을 적은 파일입니다. 그 파일로 표를 바꾸는 일도 마이그레이션이라고 부릅니다. 요리법과 같아서, 같은 파일을 차례로 실행하면 어느 DB든 <strong>같은 모양</strong>이 됩니다.', '파일이니 Git에 남고, 동료가 읽어 볼 수 있고, 운영 DB에도 똑같이 실행할 수 있습니다. DB를 손으로 바꾸는 일은 이제 그만둡니다.'],
      ...PLACES, packets: [file('laptop', 'db', 0, '열 추가'), answer('db', 'laptop', 1.2, '됨'), file('server', 'docs', 1.6, '열 추가'), ask('server', 'docs', 2.8, '재고?'), answer('docs', 'server', 4, '5권')],
      cards: [{ title: 'stock 열이 있나요?', lines: marked([['내 DB', 1, '있음'], ['운영 DB', 2.6, '있음']]) }],
    },
    {
      kind: '개념', short: '만들기', title: '도구가 달라진 만큼 SQL을 써 줍니다',
      body: ['스키마에 <code>stock</code> 열을 적고, 마이그레이션 파일을 만드는 명령을 실행합니다. 도구는 폴더에 적어 둔 <strong>지난번 스키마의 모양</strong>과 지금 모양을 비교해, 달라진 만큼만 SQL로 써 줍니다. 코드의 SQL은 <code>books</code> 표에 기본값이 0인 <code>stock</code> 열을 더하라는 뜻입니다.', '이때 DB는 건드리지 않습니다. 파일만 생깁니다. 이 파일은 DB에 실행하기 전에 <strong>꼭 읽어 봅니다</strong>. 도구는 모양의 차이만 알 뿐, 내가 무엇을 하려고 바꿨는지는 모르기 때문입니다.'],
      ...MAKE, packets: [ask('laptop', 'registry', 0, '만들기'), file('registry', 'file', 2.2, 'SQL')],
      notes: [{ on: 'registry', at: 1, until: 2.2, text: '차이 찾기' }],
      code: 'ALTER TABLE "books" ADD COLUMN\n  "stock" integer DEFAULT 0 NOT NULL;',
      cards: [{ title: 'books의 모양', cols: ['열', '지난번', '지금'], lines: [...still(['title', '있음', '있음'], ['price', '있음', '있음']), { cells: ['stock', '없음', '있음'], then: [{ at: 1.4, state: 'new', note: '추가' }] }] }],
    },
    {
      kind: '개념', short: '적용하기', title: '아직 안 한 것만 차례로 실행합니다',
      body: ['적용은 만들어 둔 파일의 SQL을 DB에 실행하는 일입니다. 적용 명령을 실행하면 도구가 DB에 <strong>어디까지 했는지</strong> 먼저 묻습니다. 어떤 파일을 이미 실행했는지가 DB 안에 적혀 있기 때문입니다. 남은 파일만 순서대로 실행하고 기록을 더합니다.', '그래서 같은 명령을 두 번 실행해도 안전합니다. PostgreSQL에서는 도중에 실패하면 이번에 하던 변경을 모두 되돌립니다. 반쯤 바뀐 표가 남지 않습니다.'],
      ...RUN, packets: [ask('laptop', 'registry', 0, '적용'), ask('registry', 'db', 1.1, '어디까지?'), answer('db', 'registry', 2.2, '1개 했음'), file('registry', 'db', 3.5, '남은 SQL'), answer('db', 'registry', 4.8, '됨'), answer('registry', 'laptop', 5.9, '완료')],
      cards: [{ title: 'DB 안의 적용 기록', lines: [{ cells: ['1. books 만들기'], state: 'new', note: '적용됨' }, { cells: ['2. stock 더하기'], then: [{ at: 3.2, state: 'checking', note: '남음' }, { at: 4.5, state: 'new', note: '적용됨' }] }] }],
    },
    {
      kind: '개념', short: '명령 정리', title: '고치고, 만들고, 읽고, 적용합니다',
      body: ['표를 바꿀 때마다 스키마를 고치고, 마이그레이션 파일을 만들고, 읽어 보고, DB에 적용합니다. 카드의 명령 앞에는 각각 <code>npx prisma</code>와 <code>npx drizzle-kit</code>을 붙입니다. “읽어 보기” 줄은 명령이 아니라 열어 볼 파일입니다.', 'Prisma는 스키마를 고친 뒤 <code>contract emit</code>으로 타입까지 새로 만들어야 합니다. 마이그레이션의 이름은 <code>--name add_stock</code>처럼 <strong>무엇을 바꾸는지</strong> 알 수 있게 붙입니다. Prisma 7에서는 <code>migrate dev</code>가 만들기와 적용을 한꺼번에 했습니다.'],
      ...flow('네 걸음', '명령', ['할 일', 'prisma', 'drizzle-kit'], [['고침', '타입 만들기', 'contract emit', '필요 없음'], ['만듦', '파일 만들기', 'migration plan', 'generate'], ['읽음', '읽어 보기', 'migration.ts', '.sql 파일'], ['적용', '적용하기', 'db migrate', 'migrate']]),
    },
    {
      kind: '개념', short: '바로 맞추기', title: '파일 없이 DB를 맞추는 지름길도 있습니다',
      body: ['스키마를 이리저리 바꿔 보는 중이라면 매번 파일을 만들기 번거롭습니다. Prisma의 <code>db update</code>와 Drizzle의 <code>push</code>는 파일을 남기지 않고 <strong>DB를 스키마에 바로</strong> 맞춥니다.', '편하지만 무엇을 바꿨는지 기록이 남지 않습니다. 혼자 쓰는 연습용 DB에서만 쓰고, 모양이 정해지면 마이그레이션 파일을 만듭니다. <strong>운영 DB에는 쓰지 않습니다.</strong>'],
      ...APPLY, packets: [ask('laptop', 'db', 0, '바로 맞춤'), answer('db', 'laptop', 1.4, '맞춤')],
      cards: [{ title: '두 가지 방법', cols: ['', '마이그레이션', '바로 맞추기'], lines: still(['파일', '남음', '안 남음'], ['되짚어 보기', '됨', '안 됨'], ['쓰는 곳', '모든 DB', '혼자 쓰는 DB']) }],
    },
    {
      kind: '문제', short: '필수 열 추가', title: '이미 있는 책의 재고는 몇 권일까요',
      body: ['꼭 있어야 하는 열을 새로 더할 때, 표에 이미 책이 있으면 문제가 됩니다. 이미 있는 1, 2, 3번 책의 재고를 <strong>무엇으로 채울지</strong> 정하지 않았기 때문입니다.', 'Drizzle은 기본값을 적지 않은 마이그레이션을 적용하면 실패합니다. 스키마에 <code>.default(0)</code>을 적어 두면 이미 있는 책의 재고가 0으로 채워집니다. Prisma는 임시로 0을 넣고 경고를 보여 줍니다. 진짜 재고는 0이 아닐 수 있으니, 채울 값을 직접 정하려면 만들기 명령에 <code>--backfill Book.stock</code>을 붙입니다.', '책이 하나도 없는 DB에서는 드러나지 않으니, 내 DB에도 책을 몇 권 넣어 두세요.'],
      things: {}, trays: [ids('이미 있는 책', 0, books.map(([id]) => ({ cells: [id], then: [{ at: 0.6, state: 'checking' }] })))],
      cards: [{ title: '필수인 stock 열을 더하면', cols: ['방법', '있던 책의 재고'], lines: timeline([[['Drizzle, 기본값 없음', '정할 수 없음'], 1, '실패', 'bad'], [['Drizzle, default(0)', '0'], 2, '적용됨'], [['Prisma', '임시 값 0'], 3, '경고', 'checking']]) }],
    },
    {
      kind: '문제', short: '이름 바꾸기', title: '도구에는 지우고 새로 만든 것처럼 보입니다',
      body: ['열 이름을 <code>price</code>에서 <code>amount</code>로 고쳤습니다. 도구에는 “price가 없어지고 amount가 생겼다”로도 보입니다. 그렇게 보고 만든 SQL을 실행하면 <code>price</code> 열이 통째로 없어져 <strong>가격이 모두 지워집니다</strong>.', '그래서 두 도구 모두 물어봅니다. Drizzle은 터미널에서 새 열인지 이름을 바꾼 것인지 고르게 하고, Prisma는 멈춘 뒤 <code>--rename</code>을 붙이라고 알려 줍니다. 만든 파일에 열을 지우라는 뜻인 <code>DROP COLUMN</code>이 있으면 꼭 멈춰서 다시 봅니다.'],
      things: {}, trays: [ids('지우고 새로', -210, books.map(([id], i) => ({ cells: [id], then: [{ at: 0.8 + i * 0.2, state: 'lost' }] }))), ids('이름만 바꿈', 0, books.map(([id], i) => ({ cells: [id], then: [{ at: 2 + i * 0.2, state: 'new' }] })))],
      code: 'npx prisma migration plan \\\n  --name rename_price \\\n  --rename Book.price:Book.amount',
      cards: [{ title: '1번 책의 가격', cols: ['만들어진 SQL', 'amount 열의 값'], lines: timeline([[['DROP, ADD COLUMN', '사라짐'], 1, '', 'bad'], [['RENAME COLUMN', '12000'], 2.2]]) }],
    },
    {
      kind: '해결', short: '넓히고 좁히기', title: '운영 중에는 여러 번에 나눠 바꿉니다',
      body: ['이름만 안전하게 바꿔도 문제는 남습니다. DB가 바뀐 순간부터 새 앱이 올라올 때까지, <strong>옛 앱은 없어진 이름</strong>을 찾다가 오류를 냅니다.', '그래서 열을 잠시 둘로 늘렸다가(넓히기) 다시 하나로 줄입니다(좁히기). 새 열 <code>amount</code>를 먼저 더하고, 한동안 앱이 두 열에 같은 값을 쓰다가, 옛 열 <code>price</code>를 쓰는 앱이 없어지면 그 열을 지웁니다. 어느 순간에도 옛 앱과 새 앱이 모두 돌아갑니다. 손님이 없는 시간에 잠깐 멈춰도 되는 서비스라면 한 번에 바꾸는 편이 간단합니다.'],
      ...flow('다섯 걸음', 'price를 amount로', ['할 일', '바꾸는 것'], [['더함', 'amount 열 더하기', 'DB'], ['둘 다', '두 열에 함께 쓰기', '앱'], ['채움', '옛 값 옮기기', 'DB'], ['새것', 'amount만 쓰기', '앱'], ['지움', 'price 열 지우기', 'DB']]),
    },
    {
      kind: '요약', short: '정리', title: '모든 변경은 파일을 거칩니다',
      body: ['<dl class="terms"><dt>만들기</dt><dd>지난 모양과 견줘 SQL 파일을 씁니다</dd><dt>적용하기</dt><dd>DB의 기록을 보고 남은 것만 실행합니다</dd><dt>바로 맞추기</dt><dd>혼자 쓰는 DB에서만 씁니다</dd><dt>읽어 보기</dt><dd>채울 값과 지워질 값을 확인합니다</dd></dl>', '표가 생겼습니다. 이제 코드에서 책과 주문을 읽고 써 봅시다.'],
      ...RUN, packets: [ask('laptop', 'registry', 0, '적용'), ask('registry', 'db', 1.1, '어디까지?'), answer('db', 'registry', 2.2, '1개 했음'), file('registry', 'db', 3.5, '남은 SQL'), answer('db', 'registry', 4.8, '됨')],
    },
  ],
};
