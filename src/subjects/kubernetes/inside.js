import { answer, ask } from '../../story.js';
import { legend, marked, notify, row, timeline } from './kit.js';

const DOOR = { things: { laptop: [0, 280], api: [0, 0], etcd: [-290, 0] }, links: [['laptop', 'api'], ['api', 'etcd']] };
const TRIP = { things: { laptop: [0, 280], api: [0, 0], kubelet: [-290, 0], scheduler: [0, -290] }, links: [['laptop', 'api'], ['api', 'kubelet'], ['api', 'scheduler']] };
const NODE = { ...row('api', 'kubelet', 'pod'), labels: { pod: '서점 파드' }, zones: [{ label: '노드', at: [-92, -652, 92, -188], side: true }] };

export const inside = {
  id: 'inside',
  title: '클러스터의 속',
  summary: 'API 서버, etcd, 스케줄러, 컨트롤러, kubelet이 나눠 맡는 일',
  legend,
  steps: [
    {
      kind: '개념', short: 'API 서버', title: '모든 부탁이 지나는 하나의 문입니다',
      body: ['사람도, 쿠버네티스의 다른 부품도 모두 <strong>API 서버</strong>에 말합니다. 부품끼리 직접 부탁하지 않습니다.', 'API 서버는 부탁한 이가 누구인지, 그가 해도 되는 일인지, 내용이 맞는지 <strong>검사한 뒤</strong> 저장소인 etcd에 적습니다. 우리는 <code>kubectl</code>이라는 명령 도구로 이 문을 두드립니다.'],
      ...DOOR, packets: [ask('laptop', 'api', 0, '파드 만들기'), ask('api', 'etcd', 2.2, '저장'), answer('etcd', 'api', 3.4, '저장됨'), answer('api', 'laptop', 4.6, '접수됨')],
      cards: [{ title: 'API 서버의 검사', lines: timeline([['누구인가요? (인증)', 1.2, '확인'], ['해도 되나요? (인가)', 1.6, '확인'], ['내용이 맞나요?', 2, '확인']]) }],
    },
    {
      kind: '개념', short: 'etcd', title: '클러스터의 기억을 맡습니다',
      body: ['<strong>etcd</strong>는 클러스터의 모든 상태를 적어 두는 저장소입니다. 원하는 상태도, 지금 상태도 여기에 있습니다. <strong>API 서버만</strong> 읽고 씁니다.', 'etcd의 내용을 잃으면 무엇을 켜 두어야 하는지도 알 수 없습니다. 그래서 운영할 때는 보통 서버 3대나 5대에 같은 내용을 복제해 둡니다. 절반이 넘게 살아 있어야 일할 수 있습니다. 3대면 1대가 멈춰도 되는데, 4대로 늘려도 똑같이 1대까지만 견디므로 홀수로 둡니다. 백업도 따로 합니다.'],
      ...row('api', 'etcd'), packets: [ask('api', 'etcd', 0.2, '서점 앱 2개'), answer('etcd', 'api', 1.4, '저장됨'), ask('api', 'etcd', 3, '서점 앱?'), answer('etcd', 'api', 4.2, '2개')],
      cards: [{ title: 'etcd에 적힌 것 (간단히)', cols: ['이름', '값'], lines: [{ cells: ['노드', 'A, B'] }, { cells: ['서점 앱의 수', '2'], at: 1.2, state: 'new', note: '저장함' }] }],
    },
    {
      kind: '개념', short: '스케줄러', title: '파드를 어느 노드에 둘지 고릅니다',
      body: ['새 파드는 처음에 갈 곳이 정해져 있지 않습니다. <strong>스케줄러</strong>는 자리가 모자란 노드를 빼고, 남은 노드에 점수를 매겨 하나를 고릅니다.', '스케줄러는 <strong>정하기만</strong> 합니다. 고른 결과를 API 서버에 적을 뿐, 파드를 직접 켜지는 않습니다.'],
      ...row('api', 'scheduler'), packets: [notify('api', 'scheduler', 0, '새 파드'), ask('scheduler', 'api', 3, '노드 B로')],
      cards: [{ title: '파드에 필요한 메모리: 2GB (예)', cols: ['노드', '남은 메모리'], lines: marked([[['A', '1GB'], 1.4, '모자람', 'passed'], [['B', '6GB'], 2.6, '선택'], [['C', '3GB'], 2.2, '가능', 'checking']]) }],
    },
    {
      kind: '개념', short: '컨트롤러', title: '차이를 찾아 메우는 일꾼입니다',
      body: ['앞 레슨의 조정 고리, 곧 보고 비교하고 고치는 일을 실제로 하는 프로그램이 <strong>컨트롤러</strong>입니다. 파드의 수를 맞추는 것, 노드의 상태를 보는 것처럼 <strong>맡은 일마다</strong> 하나씩 있습니다.', '컨트롤러도 파드를 직접 켜지 않습니다. “파드가 하나 더 있어야 합니다”라고 API 서버에 적으면, 스케줄러가 노드를 고르고 그 노드에서 파드를 켭니다.'],
      ...row('api', 'controller'), packets: [notify('api', 'controller', 0, '파드 하나 사라짐'), ask('controller', 'api', 2.4, '파드 하나 더')],
      cards: [{ title: '컨트롤러가 본 것', cols: ['원하는 수', '지금'], lines: [{ cells: ['2', '2'], then: [{ at: 1, cells: ['2', '1'], state: 'bad', note: '모자람' }, { at: 3.4, cells: ['2', '1 + 1'], state: 'new', note: '하나 더 적음' }] }] }],
    },
    {
      kind: '개념', short: 'kubelet', title: '노드마다 있는 현장 담당입니다',
      body: ['<strong>kubelet</strong>은 노드마다 하나씩 도는 프로그램입니다. 자기 노드에 배정된 파드를 보고 컨테이너를 켜고, 잘 도는지 살펴 API 서버에 보고합니다. 파드의 상태는 켜지기를 기다리는 동안 <code>Pending</code>, 켜지면 <code>Running</code>입니다.', '컨테이너를 켜는 일은 <strong>컨테이너 런타임</strong>(containerd 등)에 맡깁니다. 그림에서는 이 과정을 뺐습니다. 노드에 이미지가 없으면 이미지를 보관하는 레지스트리에서 받아 옵니다.'],
      ...NODE, packets: [notify('api', 'kubelet', 0, '배정된 파드'), ask('kubelet', 'pod', 1.3, '켜기'), answer('pod', 'kubelet', 2.7, '켜짐'), ask('kubelet', 'api', 3.9, '상태 보고')],
      cards: [{ title: '서점 파드', cols: ['때', '상태'], lines: timeline([[['배정됨', 'Pending'], 1, '', 'checking'], [['컨테이너가 켜짐', 'Running'], 3.7], [['API 서버에 적힘', 'Running'], 4.9]]) }],
    },
    {
      kind: '개념', short: '전체 여정', title: '적힌 것을 보고 저마다 움직입니다',
      body: ['파드 하나를 부탁하면 스케줄러가 파드를 둘 노드를 골라 적고, 그 노드의 kubelet이 파드를 켭니다. 누가 누구에게 시키는 것이 아니라, 모두 <strong>API 서버의 변화를 지켜보다가</strong> 자기 일을 합니다.', 'API 서버를 게시판처럼 보고 일하는 팀과 같습니다. 한 부품이 잠깐 멈춰도 할 일은 게시판에 남아 있어, 돌아와서 이어 합니다. 그림에서는 etcd를 뺐습니다.'],
      ...TRIP, packets: [ask('laptop', 'api', 0, '파드 하나'), notify('api', 'scheduler', 1.2, '새 파드'), ask('scheduler', 'api', 2.6, '노드 B로'), notify('api', 'kubelet', 3.8, '배정된 파드'), ask('kubelet', 'api', 5.6, '켜짐')],
      cards: [{ title: '게시판에 적힌 것', cols: ['파드', '노드', '상태'], lines: [{ cells: ['서점 파드', '미정', 'Pending'], at: 1, then: [{ at: 3.6, cells: ['서점 파드', 'B', 'Pending'], state: 'checking', note: '자리 정함' }, { at: 6.6, cells: ['서점 파드', 'B', 'Running'], state: 'new', note: '켜짐' }] }] }],
    },
    {
      kind: '문제', short: '두뇌가 멈추면', title: '이미 켜진 앱은 계속 돕니다',
      body: ['두뇌인 컨트롤 플레인으로 들어가는 문, API 서버가 멈추면 새로 배포하거나 수를 늘릴 수 없습니다. 노드가 죽어도 <strong>다른 노드에 대신 켜 주지 못합니다</strong>.', '하지만 이미 켜진 파드는 노드에서 그대로 돌고, 손님의 주문도 받습니다. 두뇌와 일하는 곳을 나눠 둔 덕분입니다. 그림에서는 kubelet, 그리고 손님의 주문이 파드까지 가는 중간 과정을 뺐습니다.'],
      things: { laptop: [0, 280], api: [0, 0], pod: [0, -290], browser: [-290, -290] }, links: [['laptop', 'api'], ['api', 'pod'], ['browser', 'pod']], labels: { pod: '서점 파드', browser: '손님' },
      packets: [{ ...ask('laptop', 'api', 0.8, '새 버전'), stop: 0.7 }, ask('browser', 'pod', 2.2, '주문'), answer('pod', 'browser', 3.4, '완료')], off: { api: 0.3 },
      notes: [{ on: 'api', at: 0.3, text: '멈춤!', tone: 'bad' }],
      cards: [{ title: 'API 서버가 멈춘 동안', cols: ['일', '되나요?'], lines: timeline([[['새 버전 배포', '안 됨'], 1.5, '', 'bad'], [['다른 노드에 켜기, 늘리기', '안 됨'], 1.9, '', 'bad'], [['이미 켜진 앱에 주문', '됨'], 4.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '게시판 하나, 일꾼 여럿',
      body: ['<dl class="terms"><dt>API 서버와 etcd</dt><dd>검사하는 문과, 상태를 적어 두는 곳</dd><dt>스케줄러</dt><dd>파드를 둘 노드를 고릅니다</dd><dt>컨트롤러</dt><dd>원하는 상태와의 차이를 메웁니다</dd><dt>kubelet</dt><dd>노드에서 파드를 켜고 상태를 보고합니다</dd></dl>', '이제 우리가 게시판에 무엇을 어떻게 적는지 배웁니다.'],
      ...TRIP, packets: [ask('laptop', 'api', 0, '파드 하나'), notify('api', 'scheduler', 1.2, '새 파드'), ask('scheduler', 'api', 2.6, '노드 B로'), notify('api', 'kubelet', 3.8, '배정된 파드')],
    },
  ],
};
