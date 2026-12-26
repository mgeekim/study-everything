import { answer, ask } from '../../story.js';
import { fork, legend, marked, row, stack, still, timeline, TWO } from './kit.js';

const TEAM = { things: { laptop: [0, 280], ...TWO.things }, links: [['laptop', 'k8s'], ...TWO.links], labels: TWO.labels, zones: TWO.zones };

export const why = {
  id: 'why',
  title: '왜 쿠버네티스인가',
  summary: '원하는 상태, 조정 고리, 클러스터, 파드, Compose와의 차이',
  legend,
  steps: [
    {
      kind: '문제', short: '한밤의 고장', title: '서버가 죽으면 사람이 일어나야 합니다',
      body: ['온라인 서점의 컨테이너를 서버 두 대에 나눠 켰습니다. 새벽 3시에 서버 A가 죽었습니다. 누군가 알아채고, 자리가 남은 서버를 찾아, 앱을 <strong>손으로 다시 켜야</strong> 합니다.', '서버가 열 대, 앱이 서른 개라면 이런 일이 날마다 생깁니다. 새 버전으로 바꾸거나 수를 늘릴 때도 서버마다 들어가 명령을 칩니다.'],
      ...fork('laptop', 'serverB', 'server'), labels: { serverB: '서버 A', server: '서버 B' },
      packets: [ask('laptop', 'serverB', 0.8, '괜찮나요?'), ask('laptop', 'server', 3, '앱 켜기'), answer('server', 'laptop', 4.2, '켜짐')], off: { serverB: 0.4 },
      notes: [{ on: 'serverB', at: 0.4, text: '멈춤!', tone: 'bad' }, { on: 'laptop', at: 1.9, until: 3, text: '새벽 3시' }],
      cards: [{ title: '사람이 하는 일', lines: marked([['고장 알아채기', 1.8, '늦음', 'bad'], ['자리 있는 서버 찾기', 2.8, '손으로', 'checking'], ['앱 다시 켜기', 4, '손으로', 'checking']]) }],
    },
    {
      kind: '해결', short: '원하는 상태', title: '할 일이 아니라 결과를 적습니다',
      body: ['<strong>쿠버네티스</strong>(Kubernetes)에는 “서버 A에 켜라”고 시키지 않습니다. “서점 앱을 <strong>2개 켜 둬</strong>”라고 원하는 상태를 알려 줍니다. K와 s 사이가 여덟 글자라 <strong>k8s</strong>라고도 씁니다.', '어디에 켤지, 죽으면 어떻게 할지는 쿠버네티스가 정합니다. 앱이 죽어도 수가 모자란 것을 알아채고 새로 켭니다. 그림의 노드는 서버 한 대, 파드는 그 안에서 도는 앱 하나로 보면 됩니다. 둘 다 곧 자세히 배웁니다.'],
      ...TEAM, packets: [ask('laptop', 'k8s', 0, '2개 켜 둬'), ask('k8s', 'pod', 1.3, '켜기'), ask('k8s', 'podB', 1.3, '켜기'), ask('k8s', 'pod', 4.4, '새로 켜기')], off: { pod: [3.4, 5.4] },
      notes: [{ on: 'pod', at: 3.4, until: 5.3, text: '멈춤!', tone: 'bad' }],
      cards: [{ title: '서점 앱', cols: ['원하는 수', '켜진 수'], lines: [{ cells: ['2', '0'], at: 1, then: [{ at: 2.3, cells: ['2', '2'], state: 'new', note: '같음' }, { at: 3.4, cells: ['2', '1'], state: 'bad', note: '모자람' }, { at: 5.4, cells: ['2', '2'], state: 'new', note: '다시 같음' }] }] }],
    },
    {
      kind: '개념', short: '조정 고리', title: '보고, 비교하고, 고치기를 되풀이합니다',
      body: ['쿠버네티스는 원하는 상태와 지금 상태를 계속 견줍니다. 다르면 같아지도록 고칩니다. 이 일을 <strong>조정</strong>(reconciliation)이라 하고, 끝없이 되풀이하므로 조정 고리라고도 부릅니다. 그림에서는 앱이 3개여야 하는데 2번 앱이 죽자 4번 앱을 새로 켭니다.', '방 온도를 22도로 맞춘 에어컨과 같습니다. 왜 더워졌는지는 몰라도 됩니다. <strong>차이만 보고</strong> 움직이므로, 어떤 고장이든 같은 방법으로 원하는 상태로 되돌립니다.'],
      things: {}, trays: [{ label: '켜진 앱', at: [0, 0], lines: [{ cells: [1] }, { cells: [2], then: [{ at: 0.8, state: 'lost' }] }, { cells: [3] }, { cells: [4], at: 3, state: 'new' }] }],
      cards: [{ title: '원하는 수: 3개', cols: ['차례', '하는 일'], lines: timeline([[['보기', '켜진 앱은 2개'], 1.4, '', 'checking'], [['비교하기', '3 - 2 = 1개 모자람'], 2.1, '', 'checking'], [['고치기', '하나 더 켜기'], 3, '같아짐'], [['다시 보기', '차이 없음'], 3.8, '되풀이']]) }],
    },
    {
      kind: '개념', short: '클러스터', title: '여러 서버를 하나처럼 묶습니다',
      body: ['쿠버네티스로 묶은 서버의 무리를 <strong>클러스터</strong>라고 합니다. 앱이 실제로 도는 서버는 <strong>노드</strong>입니다.', '무엇을 어디에 켤지 정하는 두뇌는 <strong>컨트롤 플레인</strong>입니다. 우리는 컨트롤 플레인에만 말하고, 노드에 직접 들어가지 않습니다. 그림의 “쿠버네티스”가 이 두뇌입니다.'],
      ...fork('k8s', 'serverB', 'server'), labels: { serverB: '노드 A', server: '노드 B' },
      packets: [ask('k8s', 'serverB', 0.2, '앱 켜기'), ask('k8s', 'server', 0.6, '앱 켜기'), answer('serverB', 'k8s', 2, '켜짐'), answer('server', 'k8s', 2.4, '켜짐')],
      cards: [{ title: '클러스터', cols: ['이름', '맡은 일'], lines: still(['컨트롤 플레인', '기억하고 정하기'], ['노드', '앱을 실제로 돌리기']) }],
    },
    {
      kind: '개념', short: '파드', title: '컨테이너를 감싼 가장 작은 단위입니다',
      body: ['쿠버네티스는 컨테이너를 직접 다루지 않고 <strong>파드</strong>(Pod)에 담아 다룹니다. 파드는 늘 같은 노드에서 함께 켜지고 함께 사라지는 컨테이너의 묶음입니다.', '보통 파드 하나에 <strong>컨테이너 하나</strong>를 담습니다. 앱을 셋으로 늘린다는 것은 같은 파드를 셋 만든다는 뜻입니다.'],
      things: {}, trays: [stack('담긴 순서', [0, 0], timeline([['노드', 0.4], ['파드', 1], ['컨테이너', 1.6]]))],
      cards: [{ title: '바깥에서 안으로', cols: ['이름', '무엇'], lines: timeline([[['노드', '서버 한 대'], 0.4], [['파드', '함께 움직이는 묶음'], 1], [['컨테이너', 'Docker로 만든 앱'], 1.6]]) }],
    },
    {
      kind: '개념', short: 'Compose와 차이', title: '서버 한 대가 아니라 여러 대에 켭니다',
      body: ['Docker의 <strong>Compose</strong>는 컴퓨터 한 대에서 여러 컨테이너를 함께 켭니다. 그 컴퓨터가 꺼지면 모두 멈춥니다.', '쿠버네티스는 여러 서버에 나눠 켜고, 한 대가 죽으면 다른 곳에 새로 켭니다. <strong>이미지는 그대로</strong> 씁니다. Docker로 만든 이미지를 쿠버네티스에서도 돌릴 수 있습니다.'],
      things: {}, trays: [
        { label: '쿠버네티스', back: true, at: [0, -210], lines: [['서버 A'], ['서버 B'], ['서버 C']].map(([n], i) => ({ cells: [n], then: i ? [{ at: 2, state: 'new' }] : [{ at: 1, state: 'lost' }] })) },
        { label: 'Compose', at: [0, 0], lines: [{ cells: ['서버 A'], then: [{ at: 1, state: 'lost' }] }] },
      ],
      cards: [{ title: '서버 A가 꺼지면', cols: ['', '서버', '결과'], lines: timeline([[['Compose', '한 대', '모두 멈춤'], 1, '', 'bad'], [['쿠버네티스', '여러 대', '남은 서버에서 이어짐'], 2]]) }],
    },
    {
      kind: '개념', short: '필요한 때', title: '모든 앱에 필요하지는 않습니다',
      body: ['쿠버네티스는 배울 것도, 돌볼 것도 많습니다. 서버 한 대로 충분하고 잠깐 멈춰도 괜찮다면 <strong>더 단순한 방법</strong>이 낫습니다.', '여러 서버에 앱이 여럿이고, 자주 배포하고, 멈추면 안 될 때는 배우고 돌보는 수고를 들일 만합니다. 앞으로 볼 내용은 모두 이런 문제에 대한 답입니다.'],
      ...row('laptop', 'server'), labels: { server: '서버 한 대' }, packets: [ask('laptop', 'server', 0.4, 'compose up'), answer('server', 'laptop', 1.8, '켜짐')],
      notes: [{ on: 'server', at: 2.8, text: '이걸로 충분할 수도' }],
      cards: [{ title: '무엇이 알맞을까 (흔한 예)', cols: ['상황', '방법'], lines: still(['내 컴퓨터에서 개발', 'Compose'], ['작은 서비스, 서버 한 대', 'Compose'], ['앱이 여럿, 서버가 여럿', '쿠버네티스']) }],
    },
    {
      kind: '요약', short: '정리', title: '결과를 적으면 맞춰 줍니다',
      body: ['<dl class="terms"><dt>원하는 상태</dt><dd>시킬 일이 아니라, 되어 있어야 할 모습을 적습니다</dd><dt>조정</dt><dd>지금 상태와 견주어 차이를 없앱니다</dd><dt>클러스터</dt><dd>컨트롤 플레인과 노드의 무리</dd><dt>파드</dt><dd>컨테이너를 감싼 가장 작은 단위</dd></dl>', '두뇌라고 부른 컨트롤 플레인 안에는 무엇이 있을까요? 다음 레슨에서 열어 봅니다.'],
      ...TEAM, packets: [ask('laptop', 'k8s', 0, '2개 켜 둬'), ask('k8s', 'pod', 1.3, '켜기'), ask('k8s', 'podB', 1.3, '켜기')],
    },
  ],
};
