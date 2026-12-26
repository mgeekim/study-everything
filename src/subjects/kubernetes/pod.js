import { answer, ask } from '../../story.js';
import { fork, legend, node, notify, row, still, timeline } from './kit.js';

const POD = `apiVersion: v1
kind: Pod
metadata:
  name: shop
spec:
  containers:
    - name: shop
      image: my-shop:1.0`;
// 레이블(app, env)을 차례로 견줘 둘 다 맞는 파드만 고른다. 블록과 카드가 함께 쓴다
const LABELS = [['1', 'shop', 'prod'], ['2', 'shop', 'dev'], ['3', 'payment', 'prod'], ['4', 'shop', 'prod']].map((cells, i) => {
  const picked = cells[1] === 'shop' && cells[2] === 'prod';
  return { cells, then: [{ at: 0.6 + i * 0.6, state: 'checking' }, { at: 1.1 + i * 0.6, state: picked ? 'new' : 'passed', note: picked ? '고름' : '' }] };
});

export const pod = {
  id: 'pod',
  title: '파드와 YAML',
  summary: '파드의 속, 매니페스트, apply, 레이블, 네임스페이스, 파드의 일생',
  legend,
  steps: [
    {
      kind: '개념', short: '파드의 속', title: '한 파드의 컨테이너는 주소를 함께 씁니다',
      body: ['파드마다 IP 주소가 하나씩 있습니다. 같은 파드의 컨테이너는 이 주소를 함께 쓰므로, 자기 자신을 가리키는 이름인 <code>localhost</code>로 서로 부릅니다. 원하면 폴더도 함께 씁니다.', '앱을 돕는 컨테이너를 곁에 두기도 합니다. 앱이 남긴 기록(로그)을 모아 보내는 컨테이너가 흔한 예이고, 이런 컨테이너를 <strong>사이드카</strong>라고 합니다. 앱과 DB처럼 <strong>수를 따로 늘릴 것</strong>은 한 파드에 담지 않습니다.'],
      ...row('shop', 'store'), labels: { shop: '서점 앱', store: '로그 수집' }, zones: [{ label: '파드 10.1.2.7', at: [-90, -370, 90, 90], side: true }],
      packets: [ask('shop', 'store', 0.4, 'localhost'), answer('store', 'shop', 1.8, '받음')],
      cards: [{ title: '한 파드 안에서', cols: ['', '컨테이너끼리'], lines: still(['IP 주소', '함께 씀'], ['켜지는 노드', '늘 같음'], ['파일', '정한 폴더만 함께']) }],
    },
    {
      kind: '개념', short: '매니페스트', title: '원하는 상태를 YAML로 적습니다',
      body: ['파드처럼 쿠버네티스에 적어 두는 것 하나하나를 <strong>오브젝트</strong>라 하고, 그 내용을 적은 파일을 <strong>매니페스트</strong>라고 합니다. 보통 “이름: 값”을 줄마다 적는 YAML이라는 형식으로 씁니다.', '어떤 오브젝트든 모양이 비슷합니다. <code>kind</code>는 종류, <code>metadata</code>는 이름과 꼬리표, <code>spec</code>은 <strong>원하는 상태</strong>입니다. 지금 상태는 쿠버네티스가 <code>status</code>에 채웁니다.'],
      ...row('laptop', 'api'), packets: [ask('laptop', 'api', 0.3, 'pod.yaml'), answer('api', 'laptop', 1.7, '접수됨')],
      code: POD,
    },
    {
      kind: '개념', short: 'apply', title: '같은 파일을 여러 번 보내도 괜찮습니다',
      body: ['<code>kubectl apply</code>는 “이 파일의 모습으로 맞춰 줘”라는 부탁입니다. 없으면 만들고, 다르면 <strong>다른 부분만</strong> 고치고, 같으면 그대로 둡니다.', '“하나 더 켜”라는 명령은 두 번 보내면 둘이 켜집니다. “3개여야 해”는 몇 번을 보내도 3개입니다. 그래서 파일을 Git 저장소에 넣고 <strong>언제든 다시</strong> 보낼 수 있습니다.'],
      ...row('laptop', 'api'), packets: [ask('laptop', 'api', 0, '앱 2개'), answer('api', 'laptop', 1.2, 'created'), ask('laptop', 'api', 2.6, '앱 2개'), answer('api', 'laptop', 3.8, 'unchanged'), ask('laptop', 'api', 5.2, '앱 3개'), answer('api', 'laptop', 6.4, 'configured')],
      code: 'kubectl apply -f shop.yaml',
      cards: [{ title: 'apply의 대답', cols: ['파일 내용', '대답', '뜻'], lines: timeline([[['앱 2개', 'created', '새로 만듦'], 2.2], [['앱 2개', 'unchanged', '이미 같음'], 4.8, '', 'passed'], [['앱 3개', 'configured', '다른 부분만 고침'], 7.4]]) }],
    },
    {
      kind: '개념', short: '레이블', title: '꼬리표를 붙이고, 꼬리표로 고릅니다',
      body: ['파드는 수시로 사라지고 새로 생겨서 이름으로 가리키기 어렵습니다. 대신 <code>app: shop</code> 같은 <strong>레이블</strong>을 붙입니다.', '“<code>app: shop</code>이 붙은 것 모두”처럼 고르는 조건은 <strong>셀렉터</strong>입니다. 뒤에 나올 디플로이먼트와 서비스는 모두 셀렉터로 자기 파드를 찾습니다. 그림에서는 서점 앱(<code>app=shop</code>)이면서 운영용(<code>env=prod</code>)인 파드만 고릅니다. <code>dev</code>는 개발용입니다.'],
      things: {}, trays: [{ label: '파드', at: [0, 0], lines: LABELS }],
      code: 'kubectl get pods -l app=shop,env=prod',
      cards: [{ title: '레이블이 둘 다 맞는 파드', cols: ['파드', 'app', 'env'], lines: LABELS }],
    },
    {
      kind: '개념', short: '네임스페이스', title: '한 클러스터를 구역으로 나눕니다',
      body: ['<strong>네임스페이스</strong>는 오브젝트를 나눠 담는 구역입니다. 구역이 다르면 이름이 같아도 됩니다. 개발용(<code>dev</code>)과 운영용(<code>prod</code>), 또는 팀마다 나눕니다.', '구역마다 권한과 쓸 수 있는 자원의 양을 따로 정할 수 있습니다. 하지만 구역을 나눴다고 다른 구역의 파드와 <strong>통신이 막히지는 않습니다</strong>. 막으려면 누가 누구와 통신해도 되는지 적는 네트워크 정책을 따로 둡니다.'],
      ...fork('api', 'pod', 'podB'), labels: { pod: 'shop', podB: 'shop' }, zones: [node('dev', [-290, 0]), node('prod', [0, -290])],
      packets: [ask('api', 'pod', 0.3, 'dev의 shop'), ask('api', 'podB', 1.7, 'prod의 shop')],
      code: 'kubectl get pods -n dev\nkubectl get pods -n prod',
      cards: [{ title: '이름이 같아도 다른 파드', cols: ['구역', '이름', '이미지'], lines: timeline([[['dev', 'shop', 'my-shop:1.1'], 1.3], [['prod', 'shop', 'my-shop:1.0'], 2.7]]) }],
    },
    {
      kind: '개념', short: '파드의 일생', title: '기다리고, 돌고, 끝납니다',
      body: ['파드는 놓일 노드가 정해지고 이미지를 받기를 기다리는 <code>Pending</code>에서 시작해, 컨테이너가 켜지면 <code>Running</code>이 됩니다. 한 번 일하고 끝나는 파드는 성공하면 <code>Succeeded</code>, 실패하면 <code>Failed</code>가 됩니다.', '컨테이너가 죽으면 kubelet이 <strong>같은 파드 안에서</strong> 다시 켭니다. 파드가 사라진 것은 아니어서 상태는 <code>Running</code> 그대로이고, 다시 켠 횟수가 늘어납니다. 계속 죽으면 10초, 20초, 40초로 간격을 늘려 가며 다시 켭니다. 이렇게 기다리는 동안 <code>CrashLoopBackOff</code>라고 표시됩니다.'],
      ...row('kubelet', 'pod'), labels: { pod: '서점 파드' }, packets: [ask('kubelet', 'pod', 0.4, '켜기'), ask('kubelet', 'pod', 3.2, '다시 켜기')], off: { pod: [2.4, 4.2] },
      notes: [{ on: 'pod', at: 2.4, until: 4.1, text: '앱이 죽음', tone: 'bad' }],
      cards: [{ title: '서점 파드', cols: ['상태', '다시 켠 횟수'], lines: [{ cells: ['Pending', '0'], state: 'checking', then: [{ at: 1.4, cells: ['Running', '0'], state: 'new' }, { at: 2.4, cells: ['Running', '0'], state: 'bad', note: '컨테이너가 죽음' }, { at: 4.2, cells: ['Running', '1'], state: 'new', note: '다시 켜짐' }] }] }],
    },
    {
      kind: '문제', short: '홀로 둔 파드', title: '파드만 만들면 돌아오지 않습니다',
      body: ['컨테이너가 죽으면 kubelet이 다시 켜지만, <strong>노드가 죽으면</strong> kubelet도 함께 멈춥니다. 직접 만든 파드는 다른 노드로 옮겨 가지 않고 그대로 사라집니다.', '파드는 고쳐 쓰는 것이 아니라 <strong>버리고 새로 만드는</strong> 것입니다. 그러니 “몇 개여야 한다”를 지켜보다가 모자라면 새로 만들어 줄 것이 필요합니다. 다음 레슨의 디플로이먼트가 그 일을 합니다.'],
      ...row('api', 'pod'), labels: { pod: '서점 파드' }, zones: [node('노드 A', [0, -280])], packets: [ask('api', 'pod', 0.3, '파드 하나')], off: { pod: 2.2 },
      notes: [{ on: 'pod', at: 2.2, text: '노드가 죽음!', tone: 'bad' }],
      cards: [{ title: '노드 A가 죽은 뒤', cols: ['만든 방법', '결과'], lines: timeline([[['파드를 직접 만듦', '사라짐'], 2.8, '', 'bad'], [['디플로이먼트로 만듦', '다른 노드에 새로 생김'], 3.6]]) }],
    },
    {
      kind: '요약', short: '정리', title: '적고, 붙이고, 고릅니다',
      body: ['<dl class="terms"><dt>매니페스트와 apply</dt><dd>원하는 상태를 적은 파일과, 그 모습으로 맞추는 명령</dd><dt>레이블과 셀렉터</dt><dd>붙이는 꼬리표와, 꼬리표로 고르는 조건</dd><dt>네임스페이스</dt><dd>이름과 권한을 나누는 구역</dd><dt>파드</dt><dd>고치지 않고 버리고 새로 만듭니다</dd></dl>', '파드의 수를 지켜 줄 디플로이먼트를 다음 레슨에서 만납니다.'],
      ...row('laptop', 'api', 'kubelet', 'pod'), labels: { pod: '서점 파드' }, packets: [ask('laptop', 'api', 0, 'pod.yaml'), notify('api', 'kubelet', 1.4, '배정된 파드'), ask('kubelet', 'pod', 2.8, '켜기')],
    },
  ],
};
