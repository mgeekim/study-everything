import { answer, ask } from '../../story.js';
import { file, flow, fork, legend, row, still, timeline } from './kit.js';

const TOOL = { registry: 'ORM 명령' };
const DEPLOY = { ...fork('server', 'hub', 'docs'), labels: { server: '배포 도구', hub: 'Git 저장소', docs: '운영 DB' } };

export const compare = {
  id: 'compare',
  title: '두 도구 나란히 보기',
  summary: '스키마를 고친 뒤 운영 DB에 적용할 때까지, Prisma와 Drizzle의 명령 비교',
  legend,
  steps: [
    {
      kind: '개념', short: '전체 지도', title: 'Prisma에는 한 걸음이 더 있습니다',
      body: ['책에 <strong>저자 열</strong>을 더해 운영 DB까지 보내는 길입니다. 이 레슨은 이 변경 하나를 두 도구로 나란히 따라갑니다.', '순서는 거의 같고, 다른 곳은 두 번째입니다. Prisma는 스키마를 고칠 때마다 앱이 쓸 <strong>코드를 만드는 명령</strong>을 실행합니다. Drizzle에는 그 걸음이 없습니다. 카드의 명령 앞에는 <code>npx prisma</code>와 <code>npx drizzle-kit</code>을 붙입니다.'],
      ...flow('순서', '저자 열을 더할 때', ['할 일', 'Prisma 8', 'Drizzle'], [['스키마', '1 스키마 고치기', '파일 수정', '파일 수정'], ['코드', '2 코드 만들기', 'contract emit', '없음'], ['SQL', '3 SQL 만들기', 'migration plan', 'generate'], ['내 DB', '4 내 DB에 적용', 'db migrate', 'migrate'], ['커밋', '5 커밋', 'git', 'git'], ['운영', '6 운영에 적용', 'db migrate', 'migrate']], 0.6),
    },
    {
      kind: '개념', short: '1 스키마', title: '두 도구 모두 한 줄을 더합니다',
      body: ['첫 걸음은 같습니다. 스키마 파일에 저자 열을 한 줄 적습니다. 이미 있는 책에는 저자가 없으니 <strong>비어도 되는 열</strong>로 더합니다.', 'Prisma는 물음표를 붙이고, Drizzle은 <code>.notNull()</code>을 적지 않습니다. 지금 바뀐 것은 이 파일뿐입니다. 앱의 타입, SQL, DB가 따라오는지는 다음 걸음부터 갈립니다.'],
      ...row('laptop', 'file'), labels: { file: '스키마' }, packets: [file('laptop', 'file', 0.2, '저자 열')],
      code: '// Prisma: contract.prisma\nauthor String?\n\n// Drizzle: schema.ts\nauthor: text(),',
      cards: [{ title: '저자 열을 아는 곳', cols: ['', 'Prisma', 'Drizzle'], lines: [{ cells: ['스키마', '앎', '앎'], at: 1.2, state: 'new' }, ...still(['앱의 타입', '아직', '앎'], ['DB', '아직', '아직'])] }],
    },
    {
      kind: '개념', short: '2 코드 만들기', title: 'Prisma는 앱이 읽을 파일을 만듭니다',
      body: ['<code>contract.prisma</code>는 전용 문법이라 타입스크립트가 읽지 못합니다. 그래서 <code>contract emit</code>으로 앱이 읽을 <code>contract.json</code>과 <code>contract.d.ts</code>를 만듭니다. <strong>번역본</strong>을 새로 뽑는 것과 같습니다.', 'Drizzle의 스키마는 처음부터 타입스크립트라서 앱이 그대로 읽습니다.', '<strong>Prisma 8에서 이 걸음이 달라졌습니다.</strong> 7까지는 <code>prisma generate</code>로 조회 기능까지 담긴 코드인 <strong>Prisma Client</strong>를 만들었습니다. 8은 조회 기능을 라이브러리에 두고, 표의 모양을 적은 번역본만 만듭니다. 스키마를 고칠 때마다 명령을 실행해야 하는 것은 같습니다.'],
      things: {}, trays: [
        { label: 'Drizzle', at: [0, -230], back: true, lines: [{ cells: ['스키마'], at: 0.4, state: 'new' }, { cells: ['앱'], at: 1, state: 'new' }] },
        { label: 'Prisma', at: [0, 0], lines: [{ cells: ['스키마'], at: 0.4, state: 'new' }, { cells: ['번역본'], at: 1.6, state: 'checking' }, { cells: ['앱'], at: 2.2, state: 'new' }] },
      ],
      code: '# Prisma\nnpx prisma contract emit\n\n# Drizzle: 실행할 명령 없음',
      cards: [{ title: '앱이 읽는 것', cols: ['도구', '파일'], lines: timeline([[['Drizzle', 'schema.ts 그대로'], 1], [['Prisma 8', 'contract.json, .d.ts'], 2.2]]) }],
    },
    {
      kind: '개념', short: '3 SQL 만들기', title: '명령은 달라도 나오는 SQL은 같습니다',
      body: ['지난 모양과 견줘 달라진 만큼 SQL을 만듭니다. 두 도구가 만든 SQL은 사실상 같습니다. 이 걸음에서는 <strong>DB에 접속하지 않습니다</strong>.', '다른 점은 무엇을 읽느냐입니다. Drizzle은 <code>schema.ts</code>를 바로 읽지만, Prisma는 앞에서 만든 <strong>번역본</strong>을 읽습니다. 그래서 <code>contract emit</code>을 빠뜨리면 “바뀐 것이 없다”고 나옵니다.'],
      ...row('laptop', 'registry', 'file'), labels: { ...TOOL, file: '마이그레이션' }, packets: [ask('laptop', 'registry', 0, '만들기'), file('registry', 'file', 1.4, 'SQL')],
      code: '# Prisma\nnpx prisma migration plan \\\n  --name add_author\n# Drizzle\nnpx drizzle-kit generate \\\n  --name add_author',
      cards: [{ title: '만들어진 SQL', lines: timeline([['ALTER TABLE "books"', 2.4], ['ADD COLUMN "author" text;', 2.6]]) }],
    },
    {
      kind: '개념', short: '4 내 DB', title: '내 DB에 먼저 적용해 봅니다',
      body: ['만든 파일을 읽어 본 뒤 내 DB에 적용합니다. 두 도구 모두 <strong>적용 기록</strong>을 보고 남은 파일만 실행합니다. 그런 다음 앱을 켜서 저자가 저장되고 보이는지 확인합니다.', '어느 DB에 적용할지는 <code>DATABASE_URL</code>이 정합니다. 지금은 <code>.env</code>에 적힌 내 DB입니다. 이 값이 운영 DB를 가리키고 있으면 같은 명령이 운영 DB를 바꾸므로, 내 컴퓨터의 <code>.env</code>에는 운영 주소를 적지 않습니다.'],
      ...row('laptop', 'registry', 'db'), labels: { ...TOOL, db: '내 DB' }, packets: [ask('laptop', 'registry', 0, '적용'), ask('registry', 'db', 1.1, '어디까지?'), answer('db', 'registry', 2.2, '1개 남음'), file('registry', 'db', 3.4, 'SQL'), answer('db', 'registry', 4.6, '됨'), answer('registry', 'laptop', 5.7, '완료')],
      code: '# Prisma\nnpx prisma db migrate\n\n# Drizzle\nnpx drizzle-kit migrate',
      cards: [{ title: '저자 열을 아는 곳', cols: ['', 'Prisma', 'Drizzle'], lines: [...still(['스키마', '앎', '앎'], ['앱의 타입', '앎', '앎']), { cells: ['내 DB', '아직', '아직'], then: [{ at: 4.4, cells: ['내 DB', '앎', '앎'], state: 'new' }] }, ...still(['운영 DB', '아직', '아직'])] }],
    },
    {
      kind: '개념', short: '5 커밋', title: '만들어진 파일까지 모두 올립니다',
      body: ['여기까지 생긴 파일을 한 커밋에 담습니다. 카드는 저자 열 하나를 더했을 때 <strong>실제로 바뀐 파일</strong>입니다. Prisma 쪽이 더 많은 것은 번역본도 올리기 때문입니다.', 'Prisma 7의 Client는 반대입니다. 시작 설정이 <code>.gitignore</code>에 적어 두어 Git에 올라가지 않습니다. 그래서 받은 사람과 배포 도구가 각자 <code>generate</code>로 만들어야 합니다.'],
      ...row('laptop', 'hub'), labels: { hub: 'Git 저장소' }, packets: [file('laptop', 'hub', 0.2, '스키마'), file('laptop', 'hub', 0.9, '번역본'), file('laptop', 'hub', 1.6, 'SQL')],
      cards: [{ title: '커밋에 담긴 것', cols: ['', 'Prisma 8', 'Drizzle'], lines: timeline([[['스키마', 'contract.prisma', 'schema.ts'], 1.2], [['번역본', 'contract.json 등', '없음'], 1.9], [['SQL', 'migrations/app', '0003_….sql'], 2.6], [['지난 모양', 'snapshots', 'meta'], 2.8]]) }],
    },
    {
      kind: '개념', short: '6 운영', title: '운영에서는 만들지 않고 적용만 합니다',
      body: ['합쳐진 코드를 받은 배포 도구가 운영 DB에 적용합니다. 명령은 내 DB에 쓴 것과 같고, <code>DATABASE_URL</code>만 운영 DB를 가리킵니다. 운영에서 SQL을 <strong>새로 만들지 않습니다</strong>. 내 DB에서 확인한 그 파일을 실행합니다.', '적용에 성공하면 새 앱을 올립니다. 그 사이 옛 앱도 계속 돌아갑니다. 비어도 되는 열이 하나 늘었을 뿐이기 때문입니다. Prisma 8은 이때 표 모양이 다르다는 경고를 로그에 남깁니다.'],
      ...DEPLOY, packets: [file('hub', 'server', 0, '코드, SQL'), ask('server', 'docs', 1.4, '어디까지?'), answer('docs', 'server', 2.6, '1개 남음'), file('server', 'docs', 3.8, 'SQL'), answer('docs', 'server', 5, '됨')],
      code: '# DATABASE_URL = 운영 DB\nnpm ci\nnpx prisma db migrate     # Prisma\nnpx drizzle-kit migrate   # Drizzle\n# 성공하면 새 앱 올리기',
      cards: [{ title: '운영 DB', lines: [{ cells: ['저자 열'], then: [{ at: 1.4, state: 'checking', note: '없음' }, { at: 4.8, state: 'new', note: '생김' }] }, { cells: ['새 앱'], then: [{ at: 6.2, state: 'new', note: '올림' }] }] }],
    },
    {
      kind: '문제', short: '빠뜨리면', title: '성공이라고 나와도 안 된 것일 수 있습니다',
      body: ['걸음 하나를 빠뜨렸을 때 실제로 나온 반응입니다. 조심할 것은 <strong>오류가 나지 않는 두 줄</strong>입니다. 할 일이 없다고 여기고 조용히 끝나기 때문입니다.', 'Prisma에서 <code>contract emit</code>을 빠뜨리면 만들 것이 없다고 하고, Drizzle에서 <code>generate</code>를 빠뜨리면 적용에 성공했다고 합니다. 적용을 빠뜨리면 둘 다 앱이 조회할 때 “그런 열이 없다”는 오류가 납니다. 새 마이그레이션 파일이 생겼는지 눈으로 확인하세요.'],
      things: {}, trays: [{ label: '빠뜨린 걸음', at: [0, 0], lines: ['코드', 'SQL', '적용'].map((c, i) => ({ cells: [c], at: 0.4 + i * 0.9, state: i < 2 ? 'checking' : 'bad' })) }],
      cards: [{ title: '이렇게 나옵니다', cols: ['빠뜨린 것', '도구의 반응'], lines: timeline([[['Prisma: contract emit', '바뀐 것 없음'], 0.4, '조용함', 'checking'], [['Drizzle: generate', '적용 성공'], 1.3, '조용함', 'checking'], [['둘 다: 적용', '열이 없음'], 2.2, '오류', 'bad']]) }],
    },
    {
      kind: '개념', short: 'Prisma 7', title: '7에서는 generate를 따로 실행합니다',
      body: ['지금 쓰는 프로젝트가 Prisma 7이라면 명령이 다릅니다. <code>migrate dev</code>가 SQL을 만들고 내 DB에 적용하는 일까지 <strong>한 번에</strong> 합니다. 운영에서는 만들지 않고 적용만 하는 <code>migrate deploy</code>를 씁니다.', 'Client는 <code>generate</code>로 만듭니다. 6까지는 <code>migrate dev</code>가 이것도 해 주었지만 <strong>7부터는 하지 않습니다</strong>. 빠뜨리면 DB에는 열이 있는데 앱은 모르는 상태가 됩니다. 배포할 때도 앱을 빌드하기 전에 <code>generate</code>를 실행합니다.'],
      ...flow('순서', 'npx prisma …', ['할 일', 'Prisma 7', 'Prisma 8'], [['코드', '코드', 'generate', 'contract emit'], ['SQL', 'SQL', 'migrate dev', 'migration plan'], ['내 DB', '내 DB', '(위와 함께)', 'db migrate'], ['운영', '운영 DB', 'migrate deploy', 'db migrate']]),
    },
    {
      kind: '요약', short: '정리', title: '고치고, 만들고, 확인하고, 보냅니다',
      body: ['<dl class="terms"><dt>코드 만들기</dt><dd>Prisma에만 있습니다. 7에서는 generate입니다</dd><dt>SQL 만들기</dt><dd>내 컴퓨터에서만 하고 읽어 봅니다</dd><dt>적용</dt><dd>내 DB와 운영 DB에 같은 파일을 씁니다</dd><dt>주소</dt><dd>DATABASE_URL이 어느 DB인지 정합니다</dd></dl>', '지금까지는 내가 표를 바꿨습니다. 다음에는 동료가 바꾼 표를 내 DB에 반영해 봅시다.'],
      ...DEPLOY, packets: [file('hub', 'server', 0, '코드, SQL'), file('server', 'docs', 1.4, 'SQL'), answer('docs', 'server', 2.8, '됨')],
    },
  ],
};
