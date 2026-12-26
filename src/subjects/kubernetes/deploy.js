import { answer, ask } from '../../story.js';
import { legend, row, SERVE, stack, timeline, TWO, via } from './kit.js';

// 새 버전이 하나씩 켜지고, 그때마다 옛 버전이 하나씩 꺼진다
const SWAP = [0, 1, 2].map((i) => ({ up: 0.6 + i * 1.4, down: 1.5 + i * 1.4 }));
const versions = (old, now) => [{ label: '1.1', back: true, at: [0, -210], lines: now }, { label: '1.0', at: [0, 0], lines: old }];
const EARLY = [...via('customer', 'pod', 0, '주문 1'), ...via('customer', 'podB', 1.4, '주문 2')];

export const deploy = {
  id: 'deploy',
  title: '디플로이먼트',
  summary: '수를 지키고, 멈추지 않고 새 버전으로 바꾸고, 되돌립니다',
  legend,
  steps: [
    {
      kind: '해결', short: '디플로이먼트', title: '파드의 모양과 수를 맡깁니다',
      body: ['<strong>디플로이먼트</strong>(Deployment)에는 어떤 파드를 만들지 적은 틀(<code>template</code>)과 몇 개를 켜 둘지(<code>replicas</code>)를 적습니다. 노드가 죽어 파드가 사라지면 <strong>다른 노드에 새로</strong> 만듭니다.', '노드와 연결이 잠깐 끊긴 것일 수도 있어 바로 새로 만들지는 않습니다. 따로 정하지 않으면 5분쯤 기다립니다. 이제부터 그림의 “쿠버네티스”는 컨트롤 플레인과 kubelet을 합친 것입니다.'],
      ...TWO, zones: [], packets: [ask('k8s', 'pod', 0, '켜기'), ask('k8s', 'podB', 0.4, '켜기'), ask('k8s', 'pod', 4, '새로 켜기')], off: { pod: [2.2, 5] },
      notes: [{ on: 'pod', at: 2.2, until: 4.9, text: '노드가 죽음', tone: 'bad' }],
      code: 'kind: Deployment\nspec:\n  replicas: 2\n  selector:\n    matchLabels: { app: shop }\n  template: …  # 파드의 틀',
      cards: [{ title: '서점 파드', cols: ['원하는 수', '켜진 수'], lines: [{ cells: ['2', '0'], then: [{ at: 1.4, cells: ['2', '2'], state: 'new' }, { at: 2.2, cells: ['2', '1'], state: 'bad', note: '모자람' }, { at: 5, cells: ['2', '2'], state: 'new', note: '다른 노드에 새로' }] }] }],
    },
    {
      kind: '개념', short: '레플리카셋', title: '파드 수는 레플리카셋이 맞춥니다',
      body: ['디플로이먼트는 버전마다 <strong>레플리카셋</strong>(ReplicaSet)을 하나씩 만듭니다. 파드의 수를 맞추는 것은 레플리카셋이고, 디플로이먼트는 <strong>어느 버전을 몇 개로 할지</strong> 정합니다.', '이렇게 나눠 두어 옛 버전을 줄이면서 새 버전을 늘릴 수 있습니다. 레플리카셋을 직접 만들 일은 거의 없습니다.'],
      things: {}, trays: [stack('맡기는 순서', [0, 0], timeline([['파드', 1.6], ['레플리카셋', 1], ['디플로이먼트', 0.4]]))],
      cards: [{ title: '누가 무엇을 하나', cols: ['이름', '하는 일'], lines: timeline([[['디플로이먼트', '버전 바꾸기'], 0.4], [['레플리카셋', '수 맞추기'], 1], [['파드', '앱 돌리기'], 1.6]]) }],
    },
    {
      kind: '해결', short: '롤링 업데이트', title: '하나 켜고, 하나 끄기를 되풀이합니다',
      body: ['매니페스트의 이미지를 버전 1.0에서 1.1로 바꿔 보내도, 파드를 한꺼번에 바꾸지 않습니다. 새 파드를 켜고, 준비되면 옛 파드를 끕니다. 이것이 <strong>롤링 업데이트</strong>입니다.', '<code>maxSurge</code>는 원하는 수보다 잠시 더 켤 수 있는 파드 수, <code>maxUnavailable</code>은 원하는 수에서 모자라도 되는 파드 수입니다. 예시는 1과 0이라 3개 아래로 줄지 않고 4개까지만 켭니다. 적지 않으면 둘 다 원하는 수의 25%입니다. 바꾸는 동안 <strong>두 버전이 함께</strong> 손님을 받으므로, 섞여 있어도 문제가 없게 만들어야 합니다.'],
      things: {}, trays: versions(SWAP.map(({ down }, i) => ({ cells: [i + 1], then: [{ at: down, state: 'lost' }] })), SWAP.map(({ up }, i) => ({ cells: [i + 1], at: up, state: 'checking', then: [{ at: up + 0.7, state: 'new' }] }))),
      code: 'replicas: 3\nstrategy:\n  rollingUpdate:\n    maxSurge: 1\n    maxUnavailable: 0',
      cards: [{ title: '손님을 받는 파드', cols: ['1.0', '1.1', '합'], lines: [{ cells: ['3', '0', '3'], then: SWAP.flatMap(({ up, down }, i) => [{ at: up + 0.7, cells: [`${3 - i}`, `${i + 1}`, '4'], state: 'checking', note: '새 것 준비됨' }, { at: down, cells: [`${2 - i}`, `${i + 1}`, '3'], state: 'new', note: i === 2 ? '모두 1.1' : '옛 것 끔' }]) }] }],
    },
    {
      kind: '문제', short: '너무 이른 손님', title: '켜졌다고 준비된 것은 아닙니다',
      body: ['컨테이너는 켜졌지만 앱이 설정을 읽고 DB에 연결하는 데 몇 초가 걸립니다. 쿠버네티스는 따로 알려 주지 않으면 <strong>켜지자마자 준비된 것으로</strong> 봅니다.', '그사이에 온 주문은 실패합니다. 롤링 업데이트를 할 때마다 손님 몇 명이 오류를 봅니다. 그림의 “서비스”는 손님의 요청을 파드에 나눠 주는 곳으로, 다음 레슨에서 배웁니다.'],
      ...SERVE, packets: [...EARLY, answer('podB', 'svc', 3.8, '오류'), answer('svc', 'customer', 5, '오류')],
      notes: [{ on: 'podB', at: 0, until: 5, text: '아직 준비 중', tone: 'bad' }],
      cards: [{ title: '누가 받았나', cols: ['주문', '파드', '결과'], lines: timeline([[['1', '파드 1', '성공'], 2.2], [['2', '파드 2', '실패'], 3.8, '', 'bad']]) }],
    },
    {
      kind: '해결', short: '준비 확인', title: '준비됐다고 답한 파드에만 보냅니다',
      body: ['프로브는 앱의 상태를 확인하는 검사입니다. <strong>준비 프로브</strong>(<code>readinessProbe</code>)를 적어 두면 쿠버네티스가 정한 간격으로 앱에 “손님을 받아도 되나요?”라고 묻습니다. 된다는 답이 오기 전에는 그 파드에 요청을 보내지 않습니다.', '롤링 업데이트도 이 답을 보고 다음 파드로 넘어갑니다. 새 버전이 끝내 준비되지 않으면 <strong>거기서 멈추고</strong>, 옛 파드가 계속 손님을 받습니다.'],
      ...SERVE, packets: [...via('customer', 'pod', 0, '주문 1'), ...via('customer', 'pod', 1.4, '주문 2'), ...via('customer', 'podB', 4.2, '주문 3'), answer('podB', 'svc', 6.6, '성공')],
      notes: [{ on: 'podB', at: 0, until: 3.8, text: '아직 준비 중' }, { on: 'podB', at: 4, text: '준비됨' }],
      code: 'readinessProbe:\n  httpGet:\n    path: /ready\n    port: 3000\n  periodSeconds: 5',
      cards: [{ title: '누가 받았나', cols: ['주문', '파드', '결과'], lines: timeline([[['1', '파드 1', '성공'], 2.2], [['2', '파드 1', '성공'], 3.6], [['3', '파드 2', '성공'], 6.4, '준비된 뒤']]) }],
    },
    {
      kind: '해결', short: '되돌리기', title: '옛 레플리카셋을 다시 늘립니다',
      body: ['모두 1.1로 바꾼 뒤에야 1.1이 주문 금액을 틀리게 계산하는 것을 알았습니다. <code>kubectl rollout undo</code> 명령을 보내면 바로 앞 버전으로 <strong>다시 롤링 업데이트</strong>를 합니다.', '옛 버전의 레플리카셋을 지우지 않고, 파드 수만 0개로 줄여 남겨 두었기에 할 수 있습니다. 따로 정하지 않으면 옛 레플리카셋을 최근 것부터 10개까지 남겨 둡니다. DB의 구조까지 바꿨다면 <strong>그것은 되돌아가지 않습니다</strong>.'],
      things: {}, trays: versions([1, 2, 3].map((n, i) => ({ cells: [n], at: 1.6 + i * 0.7, state: 'new' })), [1, 2, 3].map((n, i) => ({ cells: [n], then: [{ at: 0.6, state: 'bad' }, { at: 2.1 + i * 0.7, state: 'lost' }] }))),
      code: 'kubectl rollout undo deployment/shop',
      cards: [{ title: '레플리카셋', cols: ['버전', '파드 수'], lines: [{ cells: ['1.1', '3'], then: [{ at: 0.6, state: 'bad', note: '계산이 틀림' }, { at: 3.5, cells: ['1.1', '0'], state: 'passed', note: '남겨 둠' }] }, { cells: ['1.0', '0'], then: [{ at: 1.6, state: 'checking', note: '늘리는 중' }, { at: 3.5, cells: ['1.0', '3'], state: 'new', note: '되돌림' }] }] }],
    },
    {
      kind: '개념', short: '다른 일꾼', title: '하는 일에 따라 맡길 곳이 다릅니다',
      body: ['디플로이먼트는 웹 서버처럼 <strong>늘 켜 두고, 어느 파드가 일해도 똑같은</strong> 앱에 씁니다.', '노드마다 하나씩 필요한 로그 수집기는 <strong>데몬셋</strong>에, 한 번 하고 끝나는 일은 <strong>잡</strong>(Job)에 맡깁니다. 매일 밤처럼 정해진 때마다 잡을 만들어 주는 것은 <strong>크론잡</strong>입니다. 저마다 자기 데이터를 가진 DB는 <strong>스테이트풀셋</strong>에 맡깁니다.'],
      things: {}, trays: [{ label: '할 일', at: [0, 0], lines: ['서버', '수집', '정산', 'DB'].map((name, i) => ({ cells: [name], at: 0.4 + i * 0.6, state: 'new' })) }],
      cards: [{ title: '무엇을 어디에', cols: ['할 일', '맡길 곳', '특징'], lines: timeline([[['웹 서버', '디플로이먼트', '똑같은 여럿'], 0.4], [['로그 수집', '데몬셋', '노드마다 하나'], 1], [['매일 밤 정산', '크론잡', '정한 때마다'], 1.6], [['DB', '스테이트풀셋', '저마다 자기 데이터'], 2.2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '멈추지 않고 바꿉니다',
      body: ['<dl class="terms"><dt>디플로이먼트</dt><dd>파드의 틀과 수를 맡기는 곳</dd><dt>레플리카셋</dt><dd>버전마다 하나씩, 파드의 수를 맞춥니다</dd><dt>롤링 업데이트</dt><dd>새 파드가 준비되는 만큼 옛 파드를 끕니다</dd><dt>준비 프로브</dt><dd>통과한 파드에만 손님을 보냅니다</dd></dl>', '파드가 바뀔 때마다 주소도 바뀝니다. 손님은 어떻게 찾아올까요? 다음 레슨의 서비스가 답입니다.'],
      ...row('laptop', 'k8s', 'pod'), labels: { pod: '서점 파드' }, packets: [ask('laptop', 'k8s', 0, '1.1로'), ask('k8s', 'pod', 1.3, '새로 켜기'), answer('pod', 'k8s', 2.8, '준비됨'), answer('k8s', 'laptop', 4, '바꿈')],
    },
  ],
};
