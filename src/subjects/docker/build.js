import { answer, ask } from '../../story.js';
import { legend, move, reveal, row, stack, still } from './kit.js';

const FIRST = 'FROM node:24-slim\nWORKDIR /app\nCOPY . .\nRUN npm ci --omit=dev\nCMD ["node", "server.js"]';
const BETTER = 'FROM node:24-slim\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nCMD ["node", "server.js"]';
// 층과 카드를 Dockerfile에서 바로 만든다. CMD는 실행 방법만 적을 뿐 파일 층을 만들지 않는다.
const orders = (file) => file.split('\n').filter((l) => !l.startsWith('CMD'));
const play = (file, change) => ({
  code: file,
  tiles: orders(file).map((l, i) => ({ cells: [l.split(' ')[0]], ...change(i) })),
  lines: orders(file).map((cells, i) => ({ cells: [cells], ...change(i) })),
});
const scene = ({ code, tiles, lines }, title) => ({ things: {}, trays: [stack('my-shop 이미지', [0, 0], tiles)], code, cards: [{ title, lines }] });
const again = (from) => (i) => ({ then: [i < from ? { at: 0.8 + i * 0.4, state: '', note: '재사용' } : { at: 0.8 + from * 0.4 + (i - from) * 0.9, state: 'checking', note: '다시 실행' }] });

const JOBS = ['Node.js가 든 이미지에서 시작', '작업할 폴더 정하기', '내 파일 복사하기', '라이브러리 설치'];
const first = play(FIRST, (i) => ({ at: 0.5 + i * 0.6, state: 'new' }));

export const build = {
  id: 'build',
  title: '이미지 만들기',
  summary: 'Dockerfile을 쓰고, 층과 캐시로 빠르게 만드는 방법',
  legend,
  steps: [
    {
      kind: '개념', short: 'Dockerfile', title: '이미지 만드는 순서를 적습니다',
      body: ['<strong>Dockerfile</strong>은 이미지를 만드는 조리법입니다. 위에서부터 한 줄씩 실행하고, 결과를 층으로 쌓습니다.', '<code>FROM</code>은 출발점이 될 이미지입니다. Node.js를 직접 설치하지 않고, 이미 들어 있는 이미지를 가져옵니다.', '마지막 <code>CMD</code>는 만들 때 실행되지 않습니다. 컨테이너를 <strong>켤 때</strong> 실행할 명령을 적어 둔 것입니다.'],
      ...scene({ ...first, lines: reveal(JOBS, 0.5, 0.6) }, '한 줄씩 하는 일'),
    },
    {
      kind: '개념', short: 'build', title: '조리법으로 이미지를 만듭니다',
      body: ['<code>docker build</code>가 Dockerfile을 읽어 이미지를 만듭니다. <code>-t</code>는 이름과 태그를 붙입니다.', '마지막의 점(<code>.</code>)도 꼭 필요합니다. <strong>지금 폴더</strong>의 파일을 재료로 쓰라는 뜻입니다. Dockerfile은 이 재료만 복사할 수 있습니다.'],
      things: { laptop: [0, 0], engine: [0, -280] }, links: [['laptop', 'engine']], trays: [stack('my-shop 이미지', [-300, -300], first.tiles.map((l, i) => ({ ...l, at: 1.4 + i * 0.6 })))],
      packets: [move('laptop', 'engine', 0, '지금 폴더'), answer('engine', 'laptop', 4, '완성')],
      code: 'docker build -t my-shop:1.0 .',
      cards: [{ title: '내 컴퓨터의 이미지', cols: ['이름', '태그'], lines: [{ cells: ['my-shop', '1.0'], at: 3.8, state: 'new', note: '만들어짐' }] }],
    },
    {
      kind: '개념', short: '캐시', title: '바뀌지 않은 층은 새로 만들지 않습니다',
      body: ['같은 이미지를 한 번 더 만들면 금방 끝납니다. 명령과 재료가 그대로인 층은 새로 만들지 않고 지난번 결과를 <strong>그대로 가져다 쓰기</strong> 때문입니다. 이것이 <strong>캐시</strong>입니다.', '여러 이미지가 같은 층을 쓰면, 그 층은 내 컴퓨터에 하나만 저장하고, 레지스트리에서도 한 번만 받습니다.'],
      ...scene(play(FIRST, (i) => ({ then: [{ at: 0.8 + i * 0.3, state: 'new', note: '재사용' }] })), '바뀐 것이 없을 때'),
    },
    {
      kind: '문제', short: '매번 설치', title: '한 줄만 고쳐도 라이브러리를 다시 설치합니다',
      body: ['<code>server.js</code>를 한 줄 고쳤습니다. <code>COPY . .</code>은 지금 폴더의 파일을 이미지의 작업 폴더로 모두 복사하는 줄입니다. 복사할 파일이 바뀌었으니 이 층부터 새로 만들어야 합니다.', '한 층이 바뀌면 <strong>그 위의 층도 모두</strong> 다시 만듭니다. Dockerfile에서는 그 아래에 적힌 줄들입니다. 그래서 라이브러리는 그대로인데도 설치를 처음부터 다시 합니다.'],
      ...scene(play(FIRST, again(2)), 'server.js를 고친 뒤'),
    },
    {
      kind: '해결', short: '순서 바꾸기', title: '자주 바뀌는 것을 뒤에 둡니다',
      body: ['먼저 라이브러리 목록인 <code>package*.json</code>만 복사해 설치하고, 코드는 그다음에 복사합니다.', '이제 코드를 고쳐도 설치 층은 캐시를 씁니다. 다시 하는 일은 <strong>코드 복사뿐</strong>입니다. 라이브러리 목록이 바뀔 때만 새로 설치합니다.'],
      ...scene(play(BETTER, again(4)), 'server.js를 고친 뒤'),
    },
    {
      kind: '해결', short: '.dockerignore', title: '넣지 말아야 할 것은 뺍니다',
      body: ['<code>COPY . .</code>은 폴더의 모든 파일을 담습니다. 비밀번호가 든 <code>.env</code>까지 들어가면, 이미지를 받은 사람이 꺼내 볼 수 있습니다.', '<code>.dockerignore</code>에 적은 파일은 <strong>재료에서 빠집니다</strong>. 큰 폴더를 빼면 만드는 속도도 빨라집니다.'],
      ...row('laptop', 'engine'), packets: [move('laptop', 'engine', 1.8, '필요한 것만')],
      code: '# .dockerignore\nnode_modules\n.git\n.env',
      cards: [{ title: '지금 폴더', lines: [['server.js', 0], ['package.json', 0], ['node_modules', 1], ['.git', 1], ['.env', 1]].map(([text, out], i) => ({ text, then: [{ at: 0.4 + i * 0.25, ...(out ? { state: 'lost', note: '제외' } : { state: 'new', note: '담음' }) }] })) }],
    },
    {
      kind: '해결', short: '작게 만들기', title: '만들 때 쓴 도구는 담지 않습니다',
      body: ['코드를 웹 화면 파일로 바꾸는 도구는 이미지를 만들 때만 필요하고, 앱을 실행할 때는 쓰지 않습니다. <code>FROM</code>을 두 번 써서 <strong>만드는 단계</strong>와 <strong>실행할 단계</strong>를 나눕니다.', '<code>COPY --from=build</code>는 <code>AS build</code>로 이름 붙인 앞 단계에서 결과물만 가져옵니다. 최종 이미지에는 웹 서버와 결과 파일만 남아 작고, 불필요한 도구가 없어 더 안전합니다. 이것을 <strong>멀티 스테이지 빌드</strong>라고 합니다.'],
      things: {},
      trays: [
        stack('만드는 단계', [130, -190], [...still('Node.js', '라이브러리', '원본 코드'), { cells: ['결과물'], at: 0.8, state: 'new' }]),
        stack('최종 이미지', [0, 0], [{ cells: ['nginx'], at: 1.6 }, { cells: ['결과물'], at: 2.4, state: 'new' }]),
      ],
      code: 'FROM node:24 AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:1.28\nCOPY --from=build /app/dist \\\n  /usr/share/nginx/html',
    },
    {
      kind: '요약', short: '정리', title: '좋은 Dockerfile의 습관',
      body: ['<dl class="terms"><dt>순서</dt><dd>자주 바뀌는 것일수록 뒤에 둡니다</dd><dt>.dockerignore</dt><dd>비밀값과 불필요한 파일을 뺍니다</dd><dt>멀티 스테이지</dt><dd>실행에 필요한 것만 최종 이미지에 담습니다</dd><dt>태그</dt><dd>출발 이미지의 버전을 적어 둡니다</dd></dl>', '이제 이미지를 만들 수 있습니다. 다음에는 컨테이너를 바깥세상과 연결합니다.'],
      ...row('laptop', 'engine', 'shop'), labels: { shop: 'my-shop' }, packets: [move('laptop', 'engine', 0, 'build'), answer('engine', 'laptop', 1.4, '이미지'), ask('laptop', 'engine', 2.8, 'run'), ask('engine', 'shop', 4, '시작')],
    },
  ],
};
