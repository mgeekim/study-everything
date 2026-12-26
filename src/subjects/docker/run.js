import { answer, ask } from '../../story.js';
import { legend, move, NAMES, row, stack, still, TWINS } from './kit.js';

const PS = ['NAMES', 'IMAGE', 'STATUS'];
const one = (then) => [{ cells: ['shop-1', 'my-shop:1.0', 'Up'], then }];

export const run = {
  id: 'run',
  title: '컨테이너 다루기',
  summary: '켜고, 살펴보고, 멈추고, 지우는 기본 명령',
  legend,
  steps: [
    {
      kind: '개념', short: '틀과 실행', title: '이미지 하나로 컨테이너 여러 개',
      body: ['<strong>이미지</strong>는 바뀌지 않는 틀이고, <strong>컨테이너</strong>는 그 틀로 실행한 것입니다. 같은 이미지로 여러 개를 켤 수 있습니다.', '<code>docker run</code>이 컨테이너를 만들고 켭니다. <code>-d</code>는 터미널을 차지하지 않고 뒤에서 계속 실행하라는 뜻이고, <code>--name</code>은 이름을 붙입니다.', '<code>my-shop:1.0</code>은 우리가 만들었다고 가정한 이미지입니다. 만드는 방법은 다음 레슨에서 봅니다.'],
      ...TWINS, labels: NAMES, packets: [ask('engine', 'shop', 0.2, '시작'), ask('engine', 'spare', 1.7, '시작')],
      code: 'docker run -d --name shop-1 my-shop:1.0\ndocker run -d --name shop-2 my-shop:1.0',
      cards: [{ title: '실행 중인 컨테이너', cols: PS, lines: [{ cells: ['shop-1', 'my-shop:1.0', 'Up'], at: 1.2, state: 'new' }, { cells: ['shop-2', 'my-shop:1.0', 'Up'], at: 2.7, state: 'new' }] }],
    },
    {
      kind: '개념', short: 'run의 순서', title: '명령 한 줄이 하는 일',
      body: ['이미지가 내 컴퓨터에 없으면 Docker가 레지스트리에서 먼저 받습니다. 한 번 받은 이미지는 남아 있어, 다음에는 바로 시작합니다. 컨테이너를 켜면 그 컨테이너의 고유 번호인 컨테이너 ID를 알려 줍니다.', '<code>nginx</code>는 널리 쓰는 웹 서버입니다. 콜론 뒤의 <code>1.28</code>은 버전을 나타내는 <strong>태그</strong>입니다.'],
      things: { ...row('laptop', 'engine', 'shop').things, hub: [-290, -280] }, links: [['laptop', 'engine'], ['engine', 'shop'], ['engine', 'hub']], labels: { shop: 'web' },
      packets: [ask('laptop', 'engine', 0, 'run'), ask('engine', 'hub', 1.5, 'nginx:1.28'), move('hub', 'engine', 2.7, '이미지'), ask('engine', 'shop', 4.6, '시작'), answer('engine', 'laptop', 5.8, '컨테이너 ID')],
      code: 'docker run -d --name web nginx:1.28',
      cards: [{ title: 'Docker가 하는 일', lines: [['이미지가 있는지 확인', 1, '없음'], ['레지스트리에서 받기', 3.7, '받음'], ['컨테이너 만들기', 4.3, '만듦'], ['컨테이너 시작', 5.6, '실행 중']].map(([text, at, note]) => ({ text, then: [{ at, state: 'new', note }] })) }],
    },
    {
      kind: '개념', short: '목록 보기', title: '무엇이 켜져 있는지 봅니다',
      body: ['<code>docker ps</code>는 <strong>실행 중인</strong> 컨테이너만 보여 줍니다. 멈춘 것까지 보려면 <code>-a</code>를 붙입니다. 상태가 <code>Up</code>이면 실행 중, <code>Exited</code>면 멈춘 것입니다.', '컨테이너는 안에서 돌던 주 프로그램이 끝나면 함께 멈춥니다. 방금 켠 컨테이너가 목록에 없다면 <code>-a</code>로 확인해 보세요.'],
      ...TWINS, labels: NAMES, packets: [ask('engine', 'shop', 0, '상태?'), ask('engine', 'spare', 0, '상태?'), answer('shop', 'engine', 1.1, 'Up'), answer('spare', 'engine', 1.1, 'Exited')], off: { spare: -9 },
      code: 'docker ps -a',
      cards: [{ title: '모든 컨테이너', cols: PS, lines: [{ cells: ['shop-1', 'my-shop:1.0', 'Up'], at: 2.1, state: 'new' }, { cells: ['shop-2', 'my-shop:1.0', 'Exited'], at: 2.3, state: 'passed', note: '멈춤' }] }],
    },
    {
      kind: '개념', short: '멈추고 켜기', title: '멈춰도 컨테이너는 남아 있습니다',
      body: ['<code>stop</code>은 먼저 앱에 “하던 일을 정리하고 끝내라”는 신호를 보냅니다. 앱이 10초쯤(기본값) 지나도 끝나지 않으면 강제로 끝냅니다.', '멈춘 컨테이너는 사라지지 않습니다. <code>start</code>로 <strong>같은 컨테이너</strong>를 다시 켭니다. 반면 <code>run</code>은 매번 새 컨테이너를 만듭니다.'],
      ...row('engine', 'shop'), labels: NAMES, packets: [ask('engine', 'shop', 0, 'stop'), ask('engine', 'shop', 3, 'start')], off: { shop: [1.5, 4] },
      code: 'docker stop shop-1\ndocker start shop-1',
      cards: [{ title: '모든 컨테이너', cols: PS, lines: one([{ at: 1.5, state: 'passed', note: '멈춤', cells: ['shop-1', 'my-shop:1.0', 'Exited'] }, { at: 4, state: 'new', note: '다시 켜짐', cells: ['shop-1', 'my-shop:1.0', 'Up'] }]) }],
    },
    {
      kind: '문제', short: '지우면', title: '컨테이너를 지우면 바뀐 파일도 사라집니다',
      body: ['컨테이너는 이미지 위에 얇은 <strong>쓰기 층</strong>을 하나 얹습니다. 실행 중에 만든 <code>orders.txt</code> 같은 파일은 여기에 쌓이고, 이미지는 그대로입니다.', '<code>rm</code>으로 컨테이너를 지우면 쓰기 층도 지워집니다. 새로 만든 컨테이너는 이미지의 처음 모습으로 시작합니다. <code>-f</code>는 실행 중이어도 지우라는 뜻입니다.'],
      things: {},
      trays: [stack('shop-1 컨테이너', [0, 0], [...still('OS 파일', 'Node.js', '앱 코드'), { cells: ['쓰기 층'], at: 0.8, state: 'new', then: [{ at: 2.8, state: 'lost' }] }])],
      code: 'docker rm -f shop-1\ndocker run -d --name shop-1 my-shop:1.0',
      cards: [{ title: '컨테이너 안의 파일', cols: ['파일', '있는 곳'], lines: [{ cells: ['server.js', '이미지'] }, { cells: ['orders.txt', '쓰기 층'], at: 0.8, state: 'new', note: '만들어짐', then: [{ at: 2.8, state: 'lost', note: '사라짐' }] }] }],
    },
    {
      kind: '해결', short: '들여다보기', title: '문제가 생기면 안을 봅니다',
      body: ['<code>logs</code>는 앱이 화면에 출력한 글을 보여 줍니다. 컨테이너가 왜 멈췄는지 볼 때 가장 먼저 확인합니다.', '<code>exec</code>는 실행 중인 컨테이너 안에서 명령을 하나 더 실행합니다. <code>sh</code>를 실행하면 안에 들어간 것처럼 파일을 둘러볼 수 있습니다. <code>-it</code>는 키보드로 명령을 주고받겠다는 뜻입니다.', '안에서 직접 고친 것은 컨테이너를 지울 때 함께 사라집니다. 계속 남길 변경이라면 원래 코드를 고쳐 이미지를 다시 만드세요.'],
      ...row('laptop', 'engine', 'shop'), labels: NAMES, packets: [ask('laptop', 'engine', 0, 'logs'), ask('engine', 'shop', 1.1, 'logs'), answer('shop', 'engine', 2.2), answer('engine', 'laptop', 3.3, '로그')],
      code: 'docker logs shop-1\ndocker exec -it shop-1 sh',
      cards: [{ title: 'shop-1의 로그', lines: [{ text: '서점 앱을 시작합니다', at: 4.3 }, { text: '3000번 포트에서 대기 중', at: 4.6 }, { text: 'DB에 연결할 수 없습니다', at: 4.9, state: 'bad', note: '원인' }] }],
    },
    {
      kind: '요약', short: '정리', title: '자주 쓰는 명령',
      body: ['<dl class="terms"><dt>docker run</dt><dd>이미지로 새 컨테이너를 만들고 켭니다</dd><dt>docker ps -a</dt><dd>멈춘 것까지 모두 봅니다</dd><dt>docker stop / start</dt><dd>멈추고, 같은 것을 다시 켭니다</dd><dt>docker rm</dt><dd>컨테이너를 지웁니다. 쓰기 층도 사라집니다</dd><dt>docker logs / exec</dt><dd>출력을 보고, 안에서 명령을 실행합니다</dd></dl>', '컨테이너는 언제든 지우고 새로 만들 수 있어야 합니다. 그래서 남겨야 할 데이터는 컨테이너 안에만 두지 않습니다.'],
      ...TWINS, labels: NAMES, packets: [ask('engine', 'shop', 0, 'stop'), ask('engine', 'spare', 0.6, 'logs'), answer('spare', 'engine', 1.8), ask('engine', 'shop', 3, 'start')], off: { shop: [1.2, 4] },
    },
  ],
};
