import { answer, ask } from '../../story.js';
import { along, fork, legend, marked, PAY, row, still, timeline, trip, via } from './kit.js';

const OUTSIDE = { ...row('browser', 'gateway', 'svc', 'pod'), labels: { browser: '손님', svc: '서점 서비스', pod: '서점 파드' }, zones: [{ label: '클러스터', at: [-100, -940, 100, -180], side: true }] };
const PATHS = { things: { browser: [0, 290], gateway: [0, 0], svcB: [-290, 0], svc: [0, -290] }, links: [['browser', 'gateway'], ['gateway', 'svcB'], ['gateway', 'svc']], labels: { browser: '손님', svcB: '서점 서비스', svc: '결제 서비스' } };

export const service = {
  id: 'service',
  title: '서비스와 바깥 연결',
  summary: '바뀌지 않는 주소, DNS 이름, 서비스의 종류, 게이트웨이',
  legend,
  steps: [
    {
      kind: '문제', short: '바뀌는 주소', title: '파드가 바뀌면 주소도 바뀝니다',
      body: ['서점 앱이 결제 파드의 IP 주소를 적어 두고 부릅니다. 새 버전을 배포하자 옛 파드는 사라지고, 새 파드가 <strong>다른 주소</strong>로 켜졌습니다.', '서점 앱은 이제 없는 주소에 계속 말을 겁니다. 파드는 언제든 바뀌므로, 파드의 주소를 직접 적어 두면 안 됩니다.'],
      ...fork('app', 'pod', 'podB'), labels: { pod: '옛 결제 파드', podB: '새 결제 파드' },
      packets: [ask('app', 'pod', 0, '결제'), answer('pod', 'app', 1.2, '성공'), { ...ask('app', 'pod', 4, '결제'), stop: 0.7 }], off: { pod: 2.6, podB: [-9, 3.2] },
      notes: [{ on: 'app', at: 4.8, text: '연결 실패!', tone: 'bad' }],
      cards: [{ title: '결제 파드의 주소 (예)', cols: ['파드', '주소'], lines: [{ cells: ['옛 파드', '10.1.2.7'], then: [{ at: 2.6, state: 'lost', note: '사라짐' }] }, { cells: ['새 파드', '10.1.3.4'], at: 3.2, state: 'new', note: '새 주소' }] }],
    },
    {
      kind: '해결', short: '서비스', title: '바뀌지 않는 이름과 주소를 앞에 둡니다',
      body: ['<strong>서비스</strong>(Service)는 셀렉터로 고른 파드들 앞에 두는, 바뀌지 않는 이름과 주소입니다. 서점 앱은 서비스만 부르고, 서비스가 <strong>준비된 파드</strong> 가운데 하나로 보냅니다.', '파드가 바뀌면 보낼 곳의 목록도 자동으로 바뀝니다. 가게의 대표 전화번호와 같아서, 직원이 바뀌어도 번호는 그대로입니다. 예시의 <code>port</code>는 서비스가 요청을 받는 번호, <code>targetPort</code>는 파드의 앱이 받는 번호입니다.'],
      ...PAY, packets: [...via('app', 'pod', 0, '결제 1'), ...via('app', 'podB', 1.4, '결제 2')],
      code: 'kind: Service\nmetadata:\n  name: payment\nspec:\n  selector: { app: payment }\n  ports:\n    - port: 80\n      targetPort: 3000',
      cards: [{ title: 'payment 서비스가 보낼 곳', cols: ['파드', '주소'], lines: marked([[['결제 파드 1', '10.1.2.7'], 2.2, '결제 1 받음'], [['결제 파드 2', '10.1.3.4'], 3.6, '결제 2 받음']]) }],
    },
    {
      kind: '개념', short: 'DNS 이름', title: '이름만 알면 찾아갑니다',
      body: ['서비스를 만들면 클러스터 안의 <strong>DNS</strong>에 그 이름이 등록됩니다. DNS는 이름을 물으면 주소를 알려 주는 곳입니다. 앱이 <code>http://payment</code>라고 부르면, DNS가 결제 서비스의 주소(그림의 <code>10.96.0.20</code>)를 알려 줍니다.', '다른 네임스페이스에 있다면 <code>payment.prod</code>처럼 구역 이름을 붙입니다. 주소를 외울 일이 없습니다.'],
      ...fork('app', 'dns', 'svc'), labels: { svc: '결제 서비스', dns: '클러스터 DNS' },
      packets: [ask('app', 'dns', 0, 'payment?'), answer('dns', 'app', 1.3, '10.96.0.20'), ask('app', 'svc', 2.6, '결제'), answer('svc', 'app', 3.9, '성공')],
      cards: [{ title: '부르는 이름', cols: ['어디에서', '이름'], lines: still(['같은 구역', 'payment'], ['다른 구역', 'payment.prod']) }],
    },
    {
      kind: '개념', short: '서비스의 정체', title: '서비스라는 서버는 없습니다',
      body: ['그림에는 상자로 그렸지만, 서비스는 돌고 있는 프로그램이 아닙니다. 노드마다 심어 둔 <strong>“이 주소로 온 것은 저 파드로”라는 규칙</strong>입니다.', '보통 노드마다 도는 <strong>kube-proxy</strong>라는 프로그램이 이 규칙을 적습니다. 요청이 출발하는 노드에서 바로 목적지가 서비스의 주소에서 파드의 주소로 바뀝니다. 중간에 거치는 서버가 없으니, 그 서버가 멈춰 모두 막히는 일도 없습니다.'],
      ...row('app', 'podB'), labels: { podB: '결제 파드 2' }, packets: [ask('app', 'podB', 1.8, '결제'), answer('podB', 'app', 3, '성공')],
      notes: [{ on: 'app', at: 0.4, until: 1.8, text: '규칙으로 주소 바꿈' }],
      cards: [{ title: '노드에 적힌 규칙', cols: ['서비스 주소', '바꿀 파드 주소'], lines: [{ cells: ['10.96.0.20', '10.1.2.7'] }, { cells: ['10.96.0.20', '10.1.3.4'], then: [{ at: 1, state: 'new', note: '이번에 고름' }] }] }],
    },
    {
      kind: '개념', short: '서비스의 종류', title: '어디까지 열어 둘지 고릅니다',
      body: ['서비스를 어디까지 열지는 <code>type</code>에 적습니다. 적지 않으면 <code>ClusterIP</code>이고, <strong>클러스터 안에서만</strong> 부를 수 있습니다. 앱끼리 부를 때는 이것으로 충분합니다.', '<code>NodePort</code>는 모든 노드에서 같은 번호의 포트를 바깥에 엽니다. <code>LoadBalancer</code>는 클라우드에 부탁해, 바깥 요청을 받아 나눠 주는 로드 밸런서를 하나 만듭니다. 서비스마다 하나씩 생겨 <strong>비용이 늘기 쉽습니다</strong>.'],
      things: {}, trays: [{ label: '여는 범위', at: [0, 0], lines: ['안에서만', '노드 포트', '바깥 주소'].map((name, i) => ({ cells: [name], at: 0.4 + i * 0.8, state: 'new' })) }],
      cards: [{ title: 'type에 적는 값', cols: ['종류', '부르는 곳'], lines: timeline([[['ClusterIP', '클러스터 안'], 0.4, '기본값'], [['NodePort', '노드 주소:포트'], 1.2], [['LoadBalancer', '바깥 주소 하나'], 2]]) }],
    },
    {
      kind: '해결', short: '게이트웨이', title: '바깥 손님은 문 하나로 들어옵니다',
      body: ['서비스마다 바깥 주소를 여는 대신, 문을 하나 두고 <strong>주소와 경로를 보고</strong> 알맞은 서비스로 보냅니다. HTTPS 인증서도 이 문에서 한꺼번에 다룹니다.', '이 문이 <strong>게이트웨이</strong>(Gateway)이고, 어느 경로를 어느 서비스로 보낼지는 <code>HTTPRoute</code>에 적습니다. 그림에서는 <code>/pay</code>로 온 요청을 결제 서비스(<code>payment</code>)로, 나머지를 서점 서비스(<code>shop</code>)로 보냅니다. 서비스 뒤의 파드는 그림에서 뺐습니다.'],
      ...PATHS, packets: [...along(['browser', 'gateway', 'svcB'], 0, '/books'), ...along(['browser', 'gateway', 'svc'], 1.6, '/pay')],
      code: 'kind: HTTPRoute\nspec:\n  parentRefs:\n    - name: shop-gateway\n  rules:\n    - matches:\n        - path: { value: /pay }\n      backendRefs:\n        - { name: payment, port: 80 }',
      cards: [{ title: '길 안내', cols: ['경로', '서비스'], lines: marked([[['/ (나머지)', 'shop'], 2.2, '/books 받음'], [['/pay', 'payment'], 3.8, '/pay 받음']]) }],
    },
    {
      kind: '개념', short: 'Ingress', title: '먼저 나온 Ingress도 자주 만납니다',
      body: ['<strong>인그레스</strong>(Ingress)는 게이트웨이보다 먼저 나온 같은 목적의 오브젝트입니다. 지금도 쓸 수 있고 없앨 계획도 없지만, <strong>새 기능은 더하지 않습니다</strong>. 공식 문서는 게이트웨이를 권합니다.', '둘 다 적기만 해서는 움직이지 않습니다. 그 내용을 읽고 실제로 요청을 받아 보내는 <strong>컨트롤러를 따로 설치</strong>해야 합니다. 게이트웨이는 쿠버네티스에 처음부터 들어 있는 종류가 아니라서, 이런 종류가 있다고 알려 주는 정의(CRD)부터 더해야 하는 클러스터도 있습니다.'],
      things: {}, trays: [{ label: '필요한 것', at: [0, 0], lines: ['규칙', '컨트롤러'].map((name, i) => ({ cells: [name], at: 0.4 + i, state: 'new' })) }],
      cards: [{ title: '바깥 요청을 받는 두 방법', cols: ['', 'Ingress', 'Gateway'], lines: still(['새 기능', '더하지 않음', '계속 나옴'], ['길 안내', 'Ingress', 'HTTPRoute'], ['컨트롤러', '따로 설치', '따로 설치']) }],
    },
    {
      kind: '요약', short: '정리', title: '파드는 바뀌어도 주소는 그대로입니다',
      body: ['<dl class="terms"><dt>서비스</dt><dd>준비된 파드로 보내 주는, 바뀌지 않는 이름과 주소</dd><dt>클러스터 DNS</dt><dd>서비스의 이름을 주소로 바꿉니다</dd><dt>ClusterIP와 LoadBalancer</dt><dd>안에서만 부르는 주소와, 바깥에 여는 주소</dd><dt>게이트웨이</dt><dd>바깥 요청을 경로에 따라 나눠 보냅니다</dd></dl>', '손님이 들어왔습니다. 이제 설정과 주문 데이터를 어디에 둘지 정합니다.'],
      ...OUTSIDE, packets: trip(['browser', 'gateway', 'svc', 'pod'], 0, '주문', '완료'),
    },
  ],
};
