import { answer, ask } from '../../story.js';
import { legend, row, SERVE, timeline, TWO, via } from './kit.js';

export const operate = {
  id: 'operate',
  title: '튼튼하게 운영하기',
  summary: '생존 확인, 자원의 몫, 자동 확장, 안전한 종료, 권한, GitOps',
  legend,
  steps: [
    {
      kind: '해결', short: '생존 확인', title: '켜져 있지만 멈춘 앱을 다시 켭니다',
      body: ['앱이 죽지는 않았는데 엉켜서 아무 답도 못 할 때가 있습니다. <strong>생존 프로브</strong>(<code>livenessProbe</code>)가 거듭 실패하면 kubelet이 컨테이너를 다시 켭니다.', '준비 프로브가 실패하면 그 파드에 <strong>요청만 안 보내고</strong>, 생존 프로브가 실패하면 컨테이너를 <strong>다시 켭니다</strong>. 생존 프로브로 DB 연결까지 확인하지는 마세요. DB가 잠깐 느려지기만 해도 멀쩡한 앱까지 모두 다시 켜집니다.'],
      ...row('kubelet', 'pod'), labels: { pod: '서점 파드' }, packets: [ask('kubelet', 'pod', 0, '살아 있나요?'), ask('kubelet', 'pod', 1.4, '살아 있나요?'), ask('kubelet', 'pod', 2.8, '살아 있나요?'), ask('kubelet', 'pod', 4.4, '다시 켜기')], off: { pod: [4.3, 5.4] },
      notes: [{ on: 'pod', at: 0, until: 4.2, text: '엉켜서 답 없음', tone: 'bad' }],
      cards: [{ title: '생존 확인 (연속 3번 실패하면)', cols: ['차례', '답'], lines: timeline([[['1', '없음'], 1.3, '', 'checking'], [['2', '없음'], 2.7, '', 'checking'], [['3', '없음'], 4.1, '다시 켜기로', 'bad']]) }],
    },
    {
      kind: '개념', short: '자원의 몫', title: '맡아 둘 양과 넘지 못할 양을 적습니다',
      body: ['<code>requests</code>는 컨테이너가 쓸 몫으로 노드에 미리 <strong>맡아 두는 양</strong>입니다. 스케줄러는 실제 사용량이 아니라, 노드에 있는 파드들의 이 값을 더해 자리가 남는지 봅니다. <code>limits</code>는 컨테이너가 <strong>넘지 못하는 양</strong>입니다.', 'CPU는 한도를 넘으려 하면 앱이 느려지고, 메모리는 한도를 넘으면 컨테이너가 강제로 꺼집니다(<code>OOMKilled</code>). 메모리 한도를 적지 않으면 한 앱이 노드의 메모리를 다 써서 같은 노드의 다른 앱까지 위험해집니다. <code>250m</code>은 CPU 하나의 1000분의 250, 곧 0.25개입니다. 그림의 블록은 하나가 메모리 <code>256Mi</code>, 노드 메모리의 4분의 1입니다.'],
      things: {}, trays: [{ label: '노드 메모리 1GB', at: [0, 0], lines: ['서점', '서점', '결제', '빈자리'].map((name, i) => ({ cells: [name], at: i < 3 ? 0.4 + i * 0.5 : -9, state: i < 3 ? 'new' : '' })) }],
      code: 'resources:\n  requests:\n    cpu: 250m\n    memory: 256Mi\n  limits:\n    memory: 512Mi',
      cards: [{ title: '한도를 넘으면', cols: ['자원', '결과'], lines: timeline([[['CPU', '느려짐'], 2.2, '', 'checking'], [['메모리', '꺼지고 다시 켜짐'], 2.8, 'OOMKilled', 'bad']]) }],
    },
    {
      kind: '해결', short: '자동 확장', title: '바쁜 만큼 파드의 수를 바꿉니다',
      body: ['<strong>HPA</strong>(HorizontalPodAutoscaler)는 CPU 사용률 같은 숫자를 보고 파드 수를 바꿉니다. 목표가 50%인데 파드 2개가 100%로 바쁘면, 지금 파드 수 2 × 지금 사용률 100 ÷ 목표 50 = <strong>4개</strong>로 늘립니다. 여기서 100%는 <code>requests</code>로 맡아 둔 CPU를 다 쓴다는 뜻입니다.', '한가해지면 줄이되, 손님이 다시 몰릴 수 있어 5분쯤 지켜본 뒤 줄입니다. 노드에 자리가 없으면 새 파드는 켜지지 못하고 기다립니다. <strong>노드를 늘리는 일</strong>은 HPA가 아니라 따로 두는 노드 자동 확장 기능이 맡습니다.'],
      things: {}, trays: [{ label: '서점 파드', at: [0, 0], lines: [1, 2, 3, 4].map((n, i) => (i < 2 ? { cells: [n], then: [{ at: 0.8, state: 'bad' }, { at: 3, state: 'new' }] } : { cells: [n], at: 2 + (i - 2) * 0.4, state: 'new' })) }],
      code: 'kubectl autoscale deployment shop \\\n  --cpu=50% --min=2 --max=10',
      cards: [{ title: '목표: CPU 50%', cols: ['때', 'CPU', '파드'], lines: timeline([[['몰리기 전', '45%', '2개'], 0, '', ''], [['몰림', '100%', '2개'], 0.8, '두 배로 바쁨', 'bad'], [['늘린 뒤', '50%', '4개'], 3, '목표에 맞음']]) }],
    },
    {
      kind: '해결', short: '안전한 종료', title: '하던 주문은 마치고 끕니다',
      body: ['파드를 끌 때 쿠버네티스는 앱에 <strong>끝낼 준비를 하라는 신호</strong>(<code>SIGTERM</code>)를 보내고, 동시에 서비스가 요청을 보낼 파드 목록에서 뺍니다. 앱은 새 주문을 받지 않고 하던 일을 마친 뒤 스스로 꺼져야 합니다.', '따로 정하지 않으면 30초를 기다리고, 그래도 꺼지지 않으면 <strong>강제로 끕니다</strong>. 목록에서 빠지는 데 잠깐 걸려 그사이 주문이 더 올 수 있으므로, 신호를 받고도 몇 초는 새 주문을 더 받아 주는 앱이 많습니다.'],
      ...SERVE, things: { k8s: [-290, 290], ...SERVE.things }, links: [...SERVE.links, ['k8s', 'pod']],
      packets: [...via('customer', 'pod', 0, '주문 1'), ask('k8s', 'pod', 2.2, '끝낼 준비'), answer('pod', 'svc', 3.8, '완료'), answer('svc', 'customer', 5, '완료'), ...via('customer', 'podB', 3.4, '주문 2')], off: { pod: 5.2 },
      notes: [{ on: 'pod', at: 3.2, until: 5, text: '하던 일 마치는 중' }],
      cards: [{ title: '서점 파드 1', lines: timeline([['주문 1을 받음', 2.2], ['SIGTERM을 받고 목록에서 빠짐', 3.2, '', 'checking'], ['주문 1을 마침', 4.8], ['스스로 꺼짐', 5.2, '', 'passed']]) }],
    },
    {
      kind: '개념', short: '흩어 두기', title: '한 노드에 모아 두지 않습니다',
      body: ['파드가 둘이어도 <strong>같은 노드에</strong> 있으면 그 노드가 죽을 때 함께 사라집니다. <code>topologySpreadConstraints</code>라는 설정을 적으면 파드를 노드나 데이터 센터마다 고르게 흩어 둡니다.', '노드를 점검하려고 비울 때도 한꺼번에 사라질 수 있습니다. <strong>PDB</strong>(PodDisruptionBudget)에 “적어도 하나는 켜 둬”라고 적어 두면, 그 수를 지키며 차례로 비웁니다. 이 약속은 점검처럼 <strong>계획된 작업에서만</strong> 지켜지고, 갑작스러운 고장은 막지 못합니다.'],
      ...TWO, packets: [ask('k8s', 'pod', 0, '켜기'), ask('k8s', 'podB', 0.4, '켜기')], off: { pod: 2.4 },
      notes: [{ on: 'pod', at: 2.4, text: '노드가 죽음', tone: 'bad' }],
      cards: [{ title: '노드 A가 죽으면', cols: ['둔 방법', '남은 파드'], lines: timeline([[['둘 다 노드 A', '0개'], 3, '주문을 못 받음', 'bad'], [['A와 B에 하나씩', '1개'], 3.6, '계속 받음']]) }],
    },
    {
      kind: '개념', short: '권한', title: '필요한 일만 할 수 있게 합니다',
      body: ['<strong>RBAC</strong>는 누가, 어느 구역에서, 무엇에, 어떤 일을 할 수 있는지 적는 규칙입니다. 할 수 있는 일을 <strong>역할</strong>(Role)에 적고, 그 역할을 사람이나 앱에 줍니다. 예시의 <code>viewer</code>는 <code>prod</code> 구역의 파드를 보기만 할 수 있는 역할입니다.', '적지 않은 일은 할 수 없습니다. 급하다고 모두에게 관리자 권한(<code>cluster-admin</code>)을 주면 실수 한 번에 클러스터 전체를 지울 수 있습니다.'],
      ...row('laptop', 'api'), labels: { laptop: '개발자' }, packets: [ask('laptop', 'api', 0, '파드 보기'), answer('api', 'laptop', 1.2, '목록'), ask('laptop', 'api', 2.6, '파드 삭제'), answer('api', 'laptop', 3.9, '거절')],
      code: 'kind: Role\nmetadata:\n  namespace: prod\n  name: viewer\nrules:\n  - apiGroups: [""]\n    resources: [pods]\n    verbs: [get, list, watch]',
      cards: [{ title: 'viewer 역할로 할 수 있는 일', cols: ['일', '되나요?'], lines: timeline([[['파드 보기', '됨'], 1.1], [['파드 삭제', '안 됨'], 3.7, '역할에 없음', 'bad']]) }],
    },
    {
      kind: '해결', short: 'GitOps', title: '저장소에 적힌 대로 클러스터를 맞춥니다',
      body: ['저마다 <code>kubectl</code>로 고치면 지금 모습이 왜 이런지 아무도 모르게 됩니다. YAML을 Git에 두고, 클러스터 안의 관리 도구(Argo CD, Flux 등)가 <strong>저장소를 보고 맞추게</strong> 합니다. 이 방식을 <strong>GitOps</strong>라고 합니다.', '배포도 되돌리기도 YAML을 고쳐 Git에 커밋하는 일이 됩니다. 그래서 누가 언제 왜 바꿨는지 기록이 남습니다. 첫 레슨의 조정 고리가 <strong>저장소와 클러스터 사이</strong>에서도 도는 셈입니다.'],
      ...row('file', 'manager', 'api'), labels: { file: 'Git 저장소' }, packets: [ask('manager', 'file', 0, '바뀐 것?'), answer('file', 'manager', 1.2, '1.1로'), ask('manager', 'api', 2.6, '1.1로 맞추기'), answer('api', 'manager', 3.8, '접수됨')],
      cards: [{ title: '서점 앱의 버전', cols: ['저장소', '클러스터'], lines: [{ cells: ['1.1', '1.0'], then: [{ at: 2.2, state: 'checking', note: '다름' }, { at: 4.8, cells: ['1.1', '1.1'], state: 'new', note: '같음' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '고장을 막기보다 견디게 합니다',
      body: ['<dl class="terms"><dt>생존 프로브</dt><dd>멈춘 앱을 다시 켭니다</dd><dt>requests와 limits</dt><dd>맡아 두는 양과 넘지 못하는 양</dd><dt>HPA</dt><dd>바쁜 만큼 파드의 수를 바꿉니다</dd><dt>RBAC</dt><dd>할 수 있는 일만 적어 줍니다</dd></dl>', '새벽 3시에 서점 앱이 죽어도 이제 서점은 열려 있습니다. <code>kind</code>나 <code>minikube</code>라는 도구로 내 컴퓨터에 작은 클러스터를 켜 보세요.'],
      ...TWO, packets: [ask('k8s', 'pod', 2.4, '새로 켜기')], off: { pod: [0.8, 3.4] },
      notes: [{ on: 'pod', at: 0.8, until: 3.3, text: '멈춤!', tone: 'bad' }],
    },
  ],
};
