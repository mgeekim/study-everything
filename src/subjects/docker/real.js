import { answer, ask } from '../../story.js';
import { fork, legend, move, row, stack, still } from './kit.js';

const SHIP = row('laptop', 'hub', 'server');
const REPO = 'registry.example.com/my-shop';

export const real = {
  id: 'real',
  title: '실제로 쓰기',
  summary: '레지스트리로 옮기고, 안전하게 실행하고, 서버를 늘립니다',
  legend,
  steps: [
    {
      kind: '개념', short: 'push와 pull', title: '레지스트리를 거쳐 서버로 갑니다',
      body: ['내 컴퓨터에서 만든 이미지를 <strong>레지스트리</strong>에 올리고(<code>push</code>), 서버가 받아 갑니다(<code>pull</code>).', '올리기 전에 <code>docker tag</code>로 이미지 이름 앞에 레지스트리 주소를 붙입니다. Docker는 이 주소를 보고 어디에 올릴지 압니다. 레지스트리에 이미 있는 층은 다시 보내지 않으므로, 두 번째부터는 <strong>바뀐 층만</strong> 오갑니다.', '회사 앱이라면 로그인한 사람만 볼 수 있는 비공개 저장소를 씁니다.'],
      ...SHIP, packets: [move('laptop', 'hub', 0, 'push'), move('hub', 'server', 1.8, 'pull')],
      code: `docker tag my-shop:1.0 \\\n  ${REPO}:1.0\ndocker push \\\n  ${REPO}:1.0\n\n# 서버에서\ndocker pull \\\n  ${REPO}:1.0`,
      cards: [{ title: 'my-shop:1.0이 있는 곳', lines: [{ text: '내 컴퓨터', state: 'new', note: '있음' }, { text: '레지스트리', then: [{ at: 1, state: 'new', note: '있음' }] }, { text: '서버', then: [{ at: 2.8, state: 'new', note: '있음' }] }] }],
    },
    {
      kind: '문제', short: 'latest 함정', title: 'latest는 “가장 새 것”이 아닙니다',
      body: ['태그를 적지 않으면 <code>latest</code>가 붙습니다. 그저 <strong>기본 이름</strong>일 뿐, 최신 버전이라는 보장은 없습니다.', '같은 <code>latest</code>라도 언제 받았느냐에 따라 내용이 다를 수 있습니다. 문제가 생겨도 어느 버전인지 알기 어렵습니다.', '배포할 때는 <code>1.1</code>처럼 <strong>구분되는 태그</strong>를 쓰고, 이미 쓴 태그를 다른 이미지에 또 붙이지 마세요.'],
      ...fork('hub', 'shop', 'spare'), labels: { shop: '서버 A의 앱', spare: '서버 B의 앱' },
      packets: [move('hub', 'shop', 0, 'latest'), move('hub', 'spare', 2.4, 'latest')],
      notes: [{ on: 'spare', at: 3.6, text: '내용이 다름', tone: 'bad' }],
      cards: [{ title: 'my-shop:latest', cols: ['받은 곳', '실제 내용'], lines: [{ cells: ['서버 A (월요일)', '1.0'], at: 1 }, { cells: ['서버 B (금요일)', '1.1'], at: 3.4, state: 'bad', note: '다름' }] }],
    },
    {
      kind: '해결', short: '바꾸고 되돌리기', title: '새 버전으로 바꾸고, 안 되면 되돌립니다',
      body: ['1.1로 바꿨더니 오류가 납니다. 1.0 이미지가 남아 있으니 <strong>이전 태그로 다시 켜면</strong> 앱은 곧 예전처럼 돌아갑니다.', '컨테이너를 고치는 것이 아니라 <strong>통째로 교체</strong>합니다. 이 방식에서는 바꾸는 동안 앱이 잠깐 멈춥니다. 코드의 80은 브라우저가 <code>http</code> 주소로 접속할 때 기본으로 쓰는 포트입니다.', 'DB 구조까지 바꿨다면 이미지만 되돌려서는 부족할 수 있습니다. 예전 앱이 바뀐 DB와 맞지 않을 수 있기 때문입니다.'],
      ...row('server', 'shop'), labels: { shop: 'shop' }, packets: [ask('server', 'shop', 0, '1.1'), answer('shop', 'server', 1.6, '오류'), ask('server', 'shop', 3.2, '1.0'), answer('shop', 'server', 4.8, '정상')], off: { shop: [2.8, 4.2] },
      code: `docker rm -f shop\ndocker run -d --name shop -p 80:3000 \\\n  ${REPO}:1.0`,
      cards: [{ title: '서버의 shop', cols: ['태그', '상태'], lines: [{ cells: ['1.0', '실행 중'], then: [{ at: 1, state: 'bad', note: '문제', cells: ['1.1', '오류'] }, { at: 4.2, state: 'new', note: '되돌림', cells: ['1.0', '실행 중'] }] }] }],
    },
    {
      kind: '문제', short: '비밀값', title: '이미지에 넣은 비밀은 지워지지 않습니다',
      body: ['비밀번호 파일을 복사했다가 다음 줄에서 지웠습니다. 지우는 줄은 위에 새 층을 쌓아 파일을 가릴 뿐입니다. 복사할 때 만든 <strong>아래층에는 그대로</strong> 남아 있어, 이미지를 받은 사람이 꺼낼 수 있습니다.', '비밀값은 이미지에 담지 말고 <strong>실행할 때</strong> 넘깁니다. 이미 올렸다면 비밀번호부터 바꾸세요.'],
      things: {}, trays: [stack('my-shop 이미지', [0, 0], [...still('Node.js'), { cells: ['COPY'], then: [{ at: 1, state: 'checking' }, { at: 2.6, state: 'bad' }] }, { cells: ['RUN rm'], at: 1.8 }])],
      code: '# 이렇게 하지 마세요\nCOPY .env .\nRUN rm .env\n\n# 실행할 때 넘기기\ndocker run --env-file .env my-shop:1.0',
      cards: [{ title: '.env가 보이나요?', cols: ['보는 곳', '결과'], lines: [{ cells: ['컨테이너 안', '안 보임'], at: 1.8, state: 'passed' }, { cells: ['이미지 아래층', '남아 있음'], at: 2.6, state: 'bad', note: '노출됨' }] }],
    },
    {
      kind: '해결', short: '권한 줄이기', title: '관리자 권한으로 실행하지 않습니다',
      body: ['따로 정하지 않으면 컨테이너의 앱은 보통 관리자(<code>root</code>)로 실행됩니다. 앱이 뚫렸을 때 할 수 있는 일이 그만큼 많아집니다.', '<code>USER</code>로 <strong>일반 사용자</strong>를 정하세요. Node.js 공식 이미지에는 <code>node</code> 사용자가 준비되어 있습니다.', '컨테이너는 완벽한 벽이 아닙니다. 출처가 분명한 이미지를 쓰고, <code>FROM</code>에 적은 출발 이미지도 꾸준히 새로 받아 내 이미지를 다시 만드세요.'],
      ...row('server', 'shop'), labels: { shop: 'shop' }, packets: [ask('server', 'shop', 0.4, '실행')],
      code: 'FROM node:24-slim\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nUSER node\nCMD ["node", "server.js"]',
      cards: [{ title: '컨테이너 안에서 할 수 있는 일', cols: ['일', 'root', 'node'], lines: [['앱 실행', '가능', '가능'], ['시스템 파일 고치기', '가능', '막힘'], ['프로그램 설치', '가능', '막힘']].map((cells, i) => ({ cells, at: 1.4 + i * 0.4, state: i ? 'new' : '' })) }],
    },
    {
      kind: '해결', short: '다시 켜기', title: '꺼지면 다시 켜고, 메모리는 제한합니다',
      body: ['<code>--restart unless-stopped</code>는 앱이 죽거나 서버가 다시 켜졌을 때 컨테이너를 <strong>자동으로 다시 켭니다</strong>. 내가 직접 멈춘 것은 켜지 않습니다. 서버가 켜질 때 Docker도 함께 시작되어 있어야 합니다.', '<code>--memory</code>는 컨테이너가 쓸 수 있는 메모리를 제한합니다. <code>512m</code>은 512MB까지라는 뜻입니다. 한 앱의 문제로 서버 전체가 느려지는 일을 줄여 줍니다.'],
      ...row('server', 'shop'), labels: { shop: 'shop' }, packets: [ask('server', 'shop', 2.4, '다시 켜기'), answer('shop', 'server', 3.8, '정상')], off: { shop: [1.2, 3.4] },
      notes: [{ on: 'shop', at: 1.2, until: 3.4, text: '멈춤!', tone: 'bad' }],
      code: 'docker run -d --name shop \\\n  --restart unless-stopped \\\n  --memory 512m \\\n  -p 80:3000 my-shop:1.0',
      cards: [{ title: 'shop의 상태', lines: [{ text: 'shop', note: '실행 중', then: [{ at: 1.2, state: 'bad', note: '오류로 멈춤' }, { at: 3.4, state: 'new', note: '자동으로 다시 켜짐' }] }] }],
    },
    {
      kind: '개념', short: '여러 서버', title: '서버가 여러 대가 되면',
      body: ['손님이 늘어 컨테이너를 여러 서버에 나눠 켜야 합니다. 어느 서버에 켤지, 서버가 죽으면 어디로 옮길지 사람이 정하기는 어렵습니다.', '이 일을 맡는 도구를 <strong>오케스트레이션</strong> 도구라고 하고, <strong>쿠버네티스</strong>(Kubernetes)가 대표적입니다.', '다만 쿠버네티스는 배울 것과 관리할 것이 많습니다. 서버 한 대로 충분하다면 Compose로 시작해도 괜찮습니다. 자세한 내용은 쿠버네티스 주제에서 이어집니다.'],
      ...fork('manager', 'shop', 'spare'), labels: { shop: '서버 A의 앱', spare: '서버 B의 앱' },
      packets: [ask('manager', 'shop', 0, '상태?'), ask('manager', 'spare', 0, '상태?'), answer('shop', 'manager', 1.2, '정상'), answer('spare', 'manager', 1.2, '정상'), ask('manager', 'spare', 2.8, '하나 더')], off: { shop: 2.2 },
      cards: [{ title: '켜 둘 앱: 2개', cols: ['서버', '실행 중'], lines: [{ cells: ['A', '1개'], then: [{ at: 2.2, state: 'bad', note: '고장', cells: ['A', '0개'] }] }, { cells: ['B', '1개'], then: [{ at: 3.8, state: 'new', note: '늘림', cells: ['B', '2개'] }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '만들고, 올리고, 실행합니다',
      body: ['<dl class="terms"><dt>옮기기</dt><dd>구분되는 태그를 붙여 레지스트리로 옮깁니다</dd><dt>비밀값</dt><dd>이미지에 넣지 않고 실행할 때 넘깁니다</dd><dt>실행</dt><dd>일반 사용자로, 메모리를 제한하고, 자동으로 다시 켜지게 합니다</dd><dt>되돌리기</dt><dd>이전 태그로 다시 켭니다</dd></dl>', '“내 컴퓨터에서는 되는데요”로 시작한 서점은 이제 어디서나 같은 모습으로 켜집니다. 가지고 있는 작은 앱에 Dockerfile을 하나 써 보세요.'],
      ...SHIP, packets: [move('laptop', 'hub', 0, 'push'), move('hub', 'server', 1.4, 'pull')],
    },
  ],
};
