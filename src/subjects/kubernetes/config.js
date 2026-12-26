import { answer, ask } from '../../story.js';
import { fork, legend, row, timeline, TWO } from './kit.js';

const CLAIM = { ...row('pod', 'volume'), labels: { pod: 'DB 파드', volume: '볼륨' } };
const MOVE = { ...fork('volume', 'pod', 'podB'), labels: { pod: '옛 DB 파드', podB: '새 DB 파드' }, zones: TWO.zones };

export const config = {
  id: 'config',
  title: '설정과 데이터',
  summary: '컨피그맵, 시크릿, 볼륨 요청, 스테이트풀셋',
  legend,
  steps: [
    {
      kind: '문제', short: '박힌 설정', title: '설정이 다르면 이미지도 달라야 할까요?',
      body: ['개발용과 운영용은 DB 주소가 다릅니다. 이미지 안에 주소를 적으면 환경마다 이미지를 <strong>따로 만들어야</strong> 합니다.', '그러면 개발에서 확인한 이미지와 운영에 올린 이미지가 서로 다른 것이 됩니다. 개발에서 잘 도는 것을 확인했어도, 운영에서도 그럴 것이라고 믿기 어렵습니다.'],
      ...fork('hub', 'pod', 'podB'), labels: { pod: '개발 파드', podB: '운영 파드' },
      packets: [ask('pod', 'hub', 0, '1.0-dev'), answer('hub', 'pod', 1.2, '이미지'), ask('podB', 'hub', 1.6, '1.0-prod'), answer('hub', 'podB', 2.8, '이미지')],
      cards: [{ title: '환경마다 다른 이미지', cols: ['환경', '이미지', 'DB 주소'], lines: timeline([[['개발', '1.0-dev', 'db-dev'], 2.2, '', 'bad'], [['운영', '1.0-prod', 'db-prod'], 3.8, '', 'bad']]) }],
    },
    {
      kind: '해결', short: '컨피그맵', title: '설정은 밖에 두고 켤 때 넣습니다',
      body: ['<strong>컨피그맵</strong>(ConfigMap)은 설정을 이름과 값으로 적어 두는 오브젝트입니다. 파드를 켤 때 쿠버네티스가 이 값을 환경 변수(앱이 켜질 때 받는 이름과 값)나 파일로 넣어 줍니다. 그래서 이미지는 하나로 충분합니다. 예시의 <code>DB_HOST</code>는 DB의 주소입니다.', '환경 변수로 넣은 값은 컨피그맵을 고쳐도 <strong>이미 켜진 파드에서는 바뀌지 않습니다</strong>. 새 값을 쓰려면 파드를 새로 켜야 합니다.'],
      ...row('api', 'kubelet', 'pod'), labels: { pod: '서점 파드' },
      packets: [ask('kubelet', 'api', 0, '설정?'), answer('api', 'kubelet', 1.2, 'DB_HOST'), ask('kubelet', 'pod', 2.4, '켜기')],
      code: 'kind: ConfigMap\nmetadata:\n  name: shop-config\ndata:\n  DB_HOST: db-prod\n---\n# 파드의 컨테이너에\nenvFrom:\n  - configMapRef: { name: shop-config }',
      cards: [{ title: '서점 파드의 환경 변수', cols: ['이름', '값'], lines: timeline([[['DB_HOST', 'db-prod'], 3.4, '켤 때 넣음']]) }],
    },
    {
      kind: '문제', short: '시크릿', title: '가려져 보일 뿐, 잠긴 것은 아닙니다',
      body: ['비밀번호는 <strong>시크릿</strong>(Secret)에 둡니다. 쓰는 법은 컨피그맵과 비슷합니다. 값이 이상한 글자로 보이지만 <code>base64</code>라는 표기법일 뿐이라 <strong>누구나 되돌릴 수 있습니다</strong>.', '따로 설정하지 않으면 etcd에도 암호화하지 않고 저장됩니다. 저장할 때의 암호화를 켜고, 읽을 수 있는 사람을 줄이고, 시크릿 YAML을 Git 저장소에 그대로 올리지 마세요.'],
      ...row('laptop', 'api'), labels: { laptop: '권한 있는 사람' }, packets: [ask('laptop', 'api', 0.2, '시크릿 보기'), answer('api', 'laptop', 1.4, 'cGFzczEyMw==')],
      notes: [{ on: 'laptop', at: 3, text: '바로 읽힘', tone: 'bad' }],
      code: 'echo cGFzczEyMw== | base64 -d\n# pass123',
      cards: [{ title: 'DB_PASSWORD', cols: ['모습', '값'], lines: timeline([[['base64', 'cGFzczEyMw=='], 2.4, '', ''], [['되돌리면', 'pass123'], 3, '그대로 보임', 'bad']]) }],
    },
    {
      kind: '문제', short: '사라진 주문', title: '파드 안에 쓴 것은 함께 사라집니다',
      body: ['DB를 파드로 켜고 주문을 받았습니다. 파드를 새로 만들자 주문이 <strong>모두 사라졌습니다</strong>. 파드 안의 파일은 그 파드와 함께 지워지기 때문입니다.', 'Docker에서 컨테이너 밖의 저장 공간인 볼륨이 필요했던 것과 같은 문제입니다. 다만 여기서는 새 파드가 <strong>다른 노드</strong>에 켜질 수도 있습니다. 노드의 폴더에 두면 다른 노드에 켜진 파드는 그 파일을 볼 수 없습니다.'],
      ...fork('app', 'pod', 'podB'), labels: { pod: '옛 DB 파드', podB: '새 DB 파드' },
      packets: [ask('app', 'pod', 0, '주문 저장'), answer('pod', 'app', 1.2, '저장됨'), ask('app', 'podB', 3.6, '주문은?'), answer('podB', 'app', 4.8, '0건')], off: { pod: 2.4, podB: [-9, 3.2] },
      cards: [{ title: 'DB에 있는 주문', cols: ['파드', '주문'], lines: [{ cells: ['옛 파드', '0건'], then: [{ at: 1, cells: ['옛 파드', '1건'], state: 'new' }, { at: 2.4, state: 'lost', note: '사라짐' }] }, { cells: ['새 파드', '0건'], at: 3.2, state: 'bad', note: '비어 있음' }] }],
    },
    {
      kind: '해결', short: '볼륨 요청', title: '“10GB 주세요”라고 적습니다',
      body: ['<strong>PVC</strong>(PersistentVolumeClaim)는 저장 공간을 달라는 요청서입니다. 크기와 쓰는 방법만 적으면, 클러스터가 알맞은 디스크를 마련해 이어 줍니다. 이렇게 마련되어 클러스터에 등록된 저장 공간이 <strong>PV</strong>(PersistentVolume)입니다.', '빠른 것, 값싼 것처럼 디스크의 종류를 적어 둔 설정을 <strong>스토리지클래스</strong>라고 하고, 어떤 디스크를 만들지는 여기서 정합니다. 그래서 파드의 YAML에는 특정 클라우드의 디스크 이름이 들어가지 않습니다.'],
      ...CLAIM, off: { volume: [-9, 1.8] }, packets: [ask('pod', 'volume', 2.8, '주문 저장'), answer('volume', 'pod', 4, '저장됨')],
      code: 'kind: PersistentVolumeClaim\nmetadata:\n  name: orders\nspec:\n  accessModes: [ReadWriteOnce]\n  resources:\n    requests:\n      storage: 10Gi',
      cards: [{ title: 'orders 요청서', cols: ['차례', '상태'], lines: timeline([[['PVC를 적음', 'Pending'], 0.4, '', 'checking'], [['디스크를 만듦', 'PV 10Gi'], 1.4], [['PVC와 PV를 이음', 'Bound'], 1.8]]) }],
    },
    {
      kind: '해결', short: '다시 이어 붙이기', title: '파드가 다른 노드에 켜져도 볼륨이 따라갑니다',
      body: ['새 파드가 노드 B에 켜져도 같은 PVC를 가리키므로, 디스크를 노드 B로 <strong>옮겨 붙입니다</strong>. 그래서 주문이 그대로 있습니다. 다만 네트워크로 연결해 여러 노드에 옮겨 붙일 수 있는 디스크여야 합니다.', '앞 단계의 요청서에 적은 <code>ReadWriteOnce</code>는 디스크를 <strong>한 번에 노드 하나</strong>에만 붙인다는 뜻입니다. PVC를 지우면 스토리지클래스의 기본 설정에서는 <strong>디스크도 함께</strong> 지워지니 조심하세요.'],
      ...MOVE, packets: [ask('pod', 'volume', 0, '주문 저장'), answer('volume', 'pod', 1.2, '저장됨'), ask('podB', 'volume', 4, '주문은?'), answer('volume', 'podB', 5.2, '1건')], off: { pod: 2.4, podB: [-9, 3.6] },
      cards: [{ title: '볼륨 orders', cols: ['붙은 노드', '주문'], lines: [{ cells: ['A', '0건'], then: [{ at: 1, cells: ['A', '1건'], state: 'new', note: '저장' }, { at: 2.4, cells: ['없음', '1건'], state: 'checking', note: '떼어 냄' }, { at: 3.6, cells: ['B', '1건'], state: 'new', note: '옮겨 붙임' }] }] }],
    },
    {
      kind: '개념', short: '스테이트풀셋', title: '이름과 볼륨이 정해진 파드들입니다',
      body: ['디플로이먼트의 파드는 모두 똑같아서 어느 것이 일해도 상관없습니다. DB는 다릅니다. 원본과 복제본이 있고, 저마다 <strong>자기 데이터</strong>가 있습니다.', '<strong>스테이트풀셋</strong>(StatefulSet)은 <code>db-0</code>, <code>db-1</code>처럼 번호 붙은 이름을 주고, 파드가 새로 켜져도 같은 이름에 같은 볼륨을 붙입니다. 하지만 <strong>복제나 백업까지 해 주지는 않습니다</strong>. 그래서 클라우드 회사가 대신 돌봐 주는 관리형 DB를 클러스터 밖에 두고 쓰는 것도 흔한 선택입니다.'],
      things: {}, trays: [
        { label: '볼륨', back: true, at: [0, -210], lines: ['data-0', 'data-1', 'data-2'].map((name, i) => ({ cells: [name], at: 0.4 + i * 0.5 })) },
        { label: '파드', at: [0, 0], lines: ['db-0', 'db-1', 'db-2'].map((name, i) => ({ cells: [name], at: 0.4 + i * 0.5, then: i === 1 ? [{ at: 2.4, state: 'lost' }, { at: 3.6, state: 'new' }] : [] })) },
      ],
      cards: [{ title: 'db-1이 죽은 뒤', cols: ['', '새 이름', '볼륨'], lines: timeline([[['디플로이먼트', '무작위 이름', '정해진 짝 없음'], 3, '', ''], [['스테이트풀셋', 'db-1', 'data-1'], 3.6, '그대로']]) }],
    },
    {
      kind: '요약', short: '정리', title: '파드 밖에 두어야 남습니다',
      body: ['<dl class="terms"><dt>컨피그맵</dt><dd>이미지 밖에 둔 설정</dd><dt>시크릿</dt><dd>비밀값을 두는 곳. 암호화와 권한은 따로 챙깁니다</dd><dt>PVC와 PV</dt><dd>저장 공간의 요청서와, 이어진 실제 공간</dd><dt>스테이트풀셋</dt><dd>이름과 볼륨이 정해진 파드의 무리</dd></dl>', '필요한 것은 모두 갖췄습니다. 마지막 레슨에서는 고장과 몰리는 손님을 견디게 만듭니다.'],
      ...CLAIM, packets: [ask('pod', 'volume', 0, '주문 저장'), answer('volume', 'pod', 1.2, '저장됨')],
    },
  ],
};
