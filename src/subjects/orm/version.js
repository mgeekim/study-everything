import { answer, ask } from '../../story.js';
import { DEPLOY, DESK, file, fork, legend, marked, row, timeline } from './kit.js';

// 민지가 10시에, 준호가 11시에 만들었고 준호의 것이 먼저 들어갔다
const branch = (last) => [{ label: '만든 시각', at: [0, 0], lines: [{ cells: ['9시'], state: 'new' }, { cells: ['10시'], then: [last] }, { cells: ['11시'], then: [{ at: 0.8, state: 'new' }] }] }];

export const version = {
  id: 'version',
  title: '버전 관리와 배포',
  summary: '함께 커밋할 것, 갈라진 브랜치, 배포 순서, 되돌리기, 이미 있는 DB',
  legend,
  steps: [
    {
      kind: '개념', short: '함께 커밋', title: '스키마와 마이그레이션은 한 묶음입니다',
      body: ['표를 바꾸는 작업은 <strong>스키마, 마이그레이션 폴더, 그것을 쓰는 코드</strong>를 한 커밋(변경을 묶어 남긴 기록)이나 한 풀 리퀘스트(합쳐도 되는지 동료에게 묻는 요청)에 담습니다. 하나라도 빠지면 다른 사람의 컴퓨터에서 돌아가지 않습니다.', '도구가 만든 파일도 올립니다. Prisma의 <code>contract.json</code>과 <code>contract.d.ts</code>, 마이그레이션 폴더의 <code>snapshots</code>, 그리고 Drizzle의 <code>meta</code> 폴더입니다. 다음 마이그레이션을 만들 때 비교할 지난 모양이 <code>snapshots</code>와 <code>meta</code>에 있습니다.'],
      ...row('laptop', 'hub'), labels: { hub: 'Git 저장소' }, packets: [file('laptop', 'hub', 0.2, '스키마'), file('laptop', 'hub', 0.9, 'SQL'), file('laptop', 'hub', 1.6, '코드')],
      code: 'git add src migrations  # Prisma\ngit add src drizzle     # Drizzle\ngit commit -m "Add book stock"',
      cards: [{ title: 'Git에 올리나요?', lines: marked([['스키마 파일', 1.2, '올림'], ['마이그레이션 폴더 전체', 1.9, '올림'], ['표를 쓰는 코드', 2.6, '올림'], ['.env', 3.1, '올리지 않음', 'bad']]) }],
    },
    {
      kind: '개념', short: '적용 기록', title: 'DB마다 어디까지 적용했는지 적혀 있습니다',
      body: ['Git에는 마이그레이션 <strong>전부</strong>가 있고, DB마다 그중 <strong>어디까지 했는지</strong>가 적혀 있습니다. 그래서 내 DB에는 3번 파일까지, 운영 DB에는 2번 파일까지만 적용했어도 괜찮습니다. 운영 DB에는 남은 3번 파일만 실행하면 됩니다.', 'Drizzle은 DB의 <code>__drizzle_migrations</code> 표에 적습니다. Prisma는 <code>npx prisma migration status</code>로 남은 것을 보여 줍니다. 이 기록을 손으로 고치지 않습니다.'],
      things: { db: [0, 0], docs: [0, -290] }, links: [], labels: { db: '내 DB', docs: '운영 DB' },
      cards: [{ title: '마이그레이션', cols: ['파일', '내 DB', '운영 DB'], lines: timeline([[['1 init', '적용됨', '적용됨'], 0.4], [['2 add_stock', '적용됨', '적용됨'], 1], [['3 add_orders', '적용됨', '남음'], 1.6, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '동료의 변경', title: '받은 다음에는 적용까지 합니다',
      body: ['동료가 표를 바꿨습니다. <code>git pull</code>로 코드를 받았는데 화면에 오류가 납니다. 코드는 새것인데 <strong>내 DB는 아직 옛 모양</strong>이기 때문입니다.', '받은 뒤에 적용 명령을 한 번 실행하면 됩니다. 새 마이그레이션이 없으면 아무 일도 하지 않으니, 받을 때마다 습관처럼 실행해도 괜찮습니다. 자세한 과정은 “동료의 변경 받기” 레슨에서 따라갑니다.'],
      ...DESK, packets: [ask('laptop', 'hub', 0, 'pull'), file('hub', 'laptop', 1.2, '새 SQL'), file('laptop', 'db', 3.2, '적용'), answer('db', 'laptop', 4.4, '됨')],
      notes: [{ on: 'db', at: 2.2, until: 4.2, text: '아직 옛 모양', tone: 'bad' }],
      code: 'git pull\nnpx prisma db migrate     # Prisma\nnpx drizzle-kit migrate   # Drizzle',
    },
    {
      kind: '문제', short: '고친 파일', title: '이미 적용한 파일은 고치지 않습니다',
      body: ['1번 마이그레이션 파일을 운영 DB에 적용한 뒤, 오타를 발견해 <strong>그 파일을 고쳤습니다</strong>. 새 DB는 고친 내용으로 만들어지지만, 이미 적용한 DB는 그 파일을 다시 실행하지 않습니다. 같은 파일로 만든 두 DB의 모양이 달라집니다.', 'Prisma는 파일이 바뀐 것을 알아채고 적용을 멈춥니다. Drizzle 0.45는 <strong>아무 말 없이 성공</strong>이라고 합니다. 운영 DB나 동료의 DB에 한 번이라도 적용한 파일은 그대로 두고, 고치는 내용을 새 마이그레이션으로 더합니다.'],
      ...fork('file', 'db', 'docs'), labels: { file: '고친 1번 파일', db: '새 DB', docs: '운영 DB' }, packets: [file('file', 'db', 0.4, '고친 1번'), { ...file('file', 'docs', 1.8, '고친 1번'), stop: 0.6 }],
      notes: [{ on: 'docs', at: 2.4, text: '이미 했음', tone: 'bad' }],
      cards: [{ title: '고친 뒤 다시 적용하면', cols: ['도구', '반응'], lines: timeline([[['Prisma', '멈추고 알려 줌'], 2.6, '막힘', 'checking'], [['Drizzle 0.45', '성공이라고 함'], 3.2, 'DB는 그대로', 'bad']]) }],
    },
    {
      kind: '문제', short: '갈라진 브랜치', title: '먼저 만든 파일이 나중에 합쳐지면',
      body: ['9시에 만든 첫 마이그레이션은 이미 적용되어 있습니다. 그 뒤 민지는 10시에, 준호는 11시에 저마다의 브랜치(따로 떼어 작업하는 갈래)에서 마이그레이션을 만들었습니다. 준호의 것이 먼저 합쳐져 운영 DB에 적용되고, 민지의 것이 <strong>뒤늦게</strong> 들어왔습니다.', 'Drizzle 0.45는 마지막으로 적용한 파일보다 <strong>뒤에 만든 것만</strong> 실행합니다. 마지막으로 적용한 준호의 파일이 11시에 만든 것이라, 10시에 만든 민지의 파일은 건너뜁니다. 그러면서도 성공이라고 나오지만, 민지가 더하려던 저자 열은 생기지 않습니다. 합치기 전에 <code>npx drizzle-kit check</code>를 실행하면 기록이 갈라진 것을 알려 줍니다.'],
      things: {}, trays: branch({ at: 2.4, state: 'bad' }),
      cards: [{ title: '운영 DB', cols: ['만든 시각', '마이그레이션'], lines: [{ cells: ['9시', 'init'], state: 'new', note: '적용됨' }, { cells: ['10시', '민지: 저자 열'], then: [{ at: 2.4, state: 'bad', note: '건너뜀' }] }, { cells: ['11시', '준호: 도시 열'], then: [{ at: 0.8, state: 'new', note: '적용됨' }] }] }],
    },
    {
      kind: '해결', short: '다시 만들기', title: '합치기 전에 내 것을 새로 만듭니다',
      body: ['내가 민지라면, Drizzle에서는 팀이 함께 쓰는 <code>main</code> 브랜치의 최신 내용을 먼저 받고, <strong>아직 합치지 않은 내 마이그레이션만</strong> 지운 뒤 다시 만듭니다. 12시에 다시 만들면 준호의 11시 것보다 뒤에 만든 파일이 되어 빠지지 않고 실행됩니다. 스키마에 적은 내용은 그대로 둡니다.', 'Prisma 8은 순서 번호 대신, 표가 어떤 모양일 때 실행해 어떤 모양으로 바꾸는지를 파일에 적습니다. 갈라지면 민지가 바꾼 모양과 준호가 바꾼 모양에서 각각, 두 열이 모두 있는 모양으로 가는 마이그레이션을 하나씩 더합니다. 어느 갈래에서 출발하는지는 <code>migration plan --from</code>에 그 이름으로 적습니다.'],
      things: {}, trays: [{ label: '만든 시각', at: [0, 0], lines: [{ cells: ['9시'], state: 'new' }, { cells: ['10시'], then: [{ at: 0.8, state: 'lost' }] }, { cells: ['11시'], state: 'new' }, { cells: ['12시'], at: 1.8, state: 'checking', then: [{ at: 2.8, state: 'new' }] }] }],
      code: '# 내 브랜치에서 (Drizzle)\ngit fetch\ngit merge origin/main\n# 충돌하면 drizzle 폴더는 main의 것으로\nnpx drizzle-kit generate \\\n  --name add_author',
      cards: [{ title: '마이그레이션 폴더', cols: ['만든 시각', '마이그레이션'], lines: [{ cells: ['9시', 'init'], state: 'new', note: '적용됨' }, { cells: ['10시', '민지: 저자 열'], then: [{ at: 0.8, state: 'lost', note: '지움' }] }, { cells: ['11시', '준호: 도시 열'], state: 'new', note: '적용됨' }, { cells: ['12시', '민지: 저자 열'], at: 1.8, state: 'checking', note: '새로 만듦', then: [{ at: 2.8, state: 'new', note: '적용됨' }] }] }],
    },
    {
      kind: '개념', short: '배포 순서', title: '표를 먼저, 새 앱을 나중에',
      body: ['새 앱은 새 열을 찾습니다. 그래서 배포할 때는 <strong>운영 DB에 먼저 적용</strong>하고, 성공하면 새 앱을 올립니다. 실패하면 앱을 올리지 않고 멈춥니다. 열을 지울 때는 반대로, 그 열을 쓰지 않게 고친 앱을 먼저 올리고 열은 나중에 지웁니다.', '적용은 앱을 서버에 올리는 배포 도구가 <strong>한 곳에서 한 번</strong> 합니다. 앱이 켜질 때마다 적용하게 하면 서버 여러 대가 동시에 바꾸려 들 수 있습니다. 표를 바꿀 권한은 배포 도구에만 주고, 앱에는 읽고 쓰는 권한만 주면 더 안전합니다.'],
      ...DEPLOY, packets: [file('hub', 'server', 0, '코드, SQL'), file('server', 'docs', 2.2, '남은 SQL'), answer('docs', 'server', 3.6, '됨')],
      notes: [{ on: 'server', at: 1, until: 2.1, text: '시험하기' }],
      cards: [{ title: '배포할 때', cols: ['순서', '할 일'], lines: timeline([[['1', '시험과 타입 검사'], 1], [['2', '운영 DB에 적용'], 3.2], [['3', '새 앱 올리기'], 4.8]]) }],
    },
    {
      kind: '문제', short: '되돌리기', title: '코드는 돌아와도 데이터는 안 돌아옵니다',
      body: ['<code>price</code> 열을 지우는 마이그레이션을 실수로 운영 DB에 적용했습니다. 두 도구 모두 자동으로 되돌리는 명령이 없습니다. 그래서 열을 다시 더하는 <strong>새 마이그레이션</strong>을 만들어 적용합니다. 지난 커밋을 지우지 않고 반대로 바꾸는 새 커밋을 만드는 Git의 <code>revert</code>와 같은 방법입니다.', '열을 되살려도 그 안에 있던 <strong>값은 돌아오지 않습니다</strong>. 지우는 마이그레이션을 적용하기 전에는 백업이 있는지, 정말 되살릴 수 있는지 확인합니다.'],
      things: {}, trays: [{ label: '운영 DB의 기록', at: [0, 0], lines: [{ cells: ['1'], state: 'new' }, { cells: ['2'], then: [{ at: 0.8, state: 'bad' }] }, { cells: ['3'], at: 2, state: 'new' }] }],
      cards: [{ title: '1번 책의 price', cols: ['마이그레이션', '값'], lines: [{ cells: ['1 init', '12000'], state: 'new' }, { cells: ['2 price 지움', '열이 없음'], at: 0.8, state: 'bad' }, { cells: ['3 price 되살림', '비어 있음'], at: 2, state: 'checking', note: '백업으로 채워야 함' }] }],
    },
    {
      kind: '개념', short: '이미 있는 DB', title: 'DB를 읽어 스키마를 써 줍니다',
      body: ['이미 표가 있는 서비스에 ORM을 들일 수도 있습니다. 이때는 반대로 <strong>DB를 읽어 스키마 파일을 만듭니다</strong>. Prisma는 <code>contract infer</code>, Drizzle은 <code>pull</code>입니다.', '표는 이미 있으므로, 표를 만드는 첫 마이그레이션은 실행하지 않고 넘어가야 합니다. 그대로 실행하면 있는 표를 또 만들려다 실패합니다. Drizzle은 첫 SQL을 주석으로 바꿔 실행되지 않게 해 두고, Prisma는 <code>contract emit</code> 다음에 <code>db sign</code>을 실행해 지금 DB가 스키마와 같은 모양이라고 DB에 적어 둡니다. 운영 DB의 복사본에서 먼저 해 봅니다.'],
      ...row('file', 'registry', 'docs'), labels: { file: '스키마', registry: 'ORM 명령', docs: '원래 있던 DB' }, packets: [ask('registry', 'docs', 0.2, '표 모양?'), answer('docs', 'registry', 1.6, '표 3개'), file('registry', 'file', 3, '스키마')],
      cards: [{ title: '읽어 온 표', cols: ['DB의 표', 'Prisma, Drizzle 이름'], lines: timeline([[['books', 'Books, books'], 4], [['customers', 'Customers, customers'], 4.2], [['orders', 'Orders, orders'], 4.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '코드와 표는 늘 함께 바꿉니다',
      body: ['<dl class="terms"><dt>함께 커밋</dt><dd>스키마, 마이그레이션, 코드를 한 묶음으로</dd><dt>적용한 파일</dt><dd>고치지 않고 새 파일로 바로잡습니다</dd><dt>갈라진 브랜치</dt><dd>합치기 전에 순서를 바로잡습니다</dd><dt>배포</dt><dd>표를 먼저 바꾸고 새 앱을 올립니다</dd></dl>', '이제 변경 하나를 골라, 스키마부터 운영까지 두 도구의 명령을 나란히 견줘 봅시다.'],
      ...DEPLOY, packets: [file('hub', 'server', 0, '코드, SQL'), file('server', 'docs', 1.4, '남은 SQL'), answer('docs', 'server', 2.8, '됨')],
    },
  ],
};
