import { answer, ask } from '../../story.js';
import { legend, move, reveal, row, stack, still } from './kit.js';

const NEED = [['Node.js', '24', '18'], ['사진 변환 도구', '있음', '없음'], ['환경 설정', '있음', '없음']];
const PARTS = ['OS 파일', 'Node.js', '라이브러리', '앱 코드'];

export const why = {
  id: 'why',
  title: 'Docker란 무엇이고 왜 필요한가',
  summary: '“내 컴퓨터에서는 되는데요”가 사라지기까지',
  legend,
  steps: [
    {
      kind: '문제', short: '여기선 되는데', title: '내 컴퓨터에서는 잘 됩니다',
      body: ['완성한 서점 앱의 코드를 서버로 옮겼습니다. 그런데 서버에서는 실행되지 않습니다.', '앱은 코드만으로 움직이지 않습니다. 코드를 실행하는 프로그램인 Node.js의 버전, 설치한 도구, 설정까지 <strong>주변 환경</strong>이 함께 맞아야 합니다.'],
      ...row('laptop', 'server'), packets: [move('laptop', 'server', 0, '코드만')], off: { server: 3 },
      notes: [{ on: 'server', at: 3, text: '실행 실패!', tone: 'bad' }],
      cards: [{ title: '앱에 필요한 것', cols: ['항목', '내 컴퓨터', '서버'], lines: NEED.map((cells, i) => ({ cells, then: [{ at: 1.3 + i * 0.5, state: 'bad', note: '다름' }] })) }],
    },
    {
      kind: '문제', short: '버전 충돌', title: '앱마다 필요한 버전이 다릅니다',
      body: ['서점 앱을 위해 서버의 Node.js를 버전 18에서 24로 올렸습니다. 이번에는 버전 18에 맞춰 만든 정산 앱이 멈췄습니다.', '한 서버에 같이 설치해 두면, 한 앱을 위한 변경이 <strong>다른 앱에 영향</strong>을 줍니다.'],
      things: { app: [0, 0], ledger: [0, -250] }, zones: [{ label: '서버 한 대', at: [-90, -340, 90, 90] }], off: { ledger: 2.2 },
      notes: [{ on: 'ledger', at: 2.2, text: '멈춤!', tone: 'bad' }],
      cards: [{
        title: '서버에 설치된 Node.js', cols: ['대상', '버전'], lines: [
          { cells: ['서버', '18'], then: [{ at: 1.2, state: 'checking', note: '올림', cells: ['서버', '24'] }] },
          { cells: ['서점 앱', '24 필요'], state: 'bad', note: '안 맞음', then: [{ at: 1.7, state: 'new', note: '맞음' }] },
          { cells: ['정산 앱', '18 필요'], state: 'new', note: '맞음', then: [{ at: 2.2, state: 'bad', note: '안 맞음' }] },
        ],
      }],
    },
    {
      kind: '해결', short: '함께 담기', title: '앱과 필요한 것을 함께 담습니다',
      body: ['코드만 옮기지 말고, 실행에 필요한 것을 <strong>모두 한 묶음</strong>으로 만듭니다. 이 묶음이 <strong>이미지</strong>입니다.', '이미지에는 운영체제(OS)의 기본 파일, Node.js, 앱이 가져다 쓰는 코드인 라이브러리, 앱 코드가 층층이 들어 있습니다.'],
      things: {}, trays: [stack('이미지', [0, 0], reveal(PARTS, 0.5, 0.6))],
      cards: [{ title: '이미지에 담긴 것', lines: reveal(['운영체제의 기본 파일', 'Node.js 24', '앱이 쓰는 라이브러리', '서점 앱 코드'], 0.5, 0.6) }],
    },
    {
      kind: '해결', short: '어디서나 같게', title: '이미지를 옮기면 똑같이 실행됩니다',
      body: ['이번에는 코드 대신 이미지를 서버로 보냅니다. 이미지로 실행한 앱을 <strong>컨테이너</strong>라고 합니다.', '컨테이너는 서버에 설치된 Node.js가 아니라 <strong>이미지에 든 Node.js</strong>를 씁니다. 그래서 앱마다 버전이 달라도 부딪히지 않습니다.', '비밀번호처럼 장소마다 달라야 하는 설정은 이미지에 담지 않고, 실행할 때 따로 넘깁니다.'],
      ...row('laptop', 'server', 'shop'), labels: { shop: '서점 컨테이너' },
      packets: [move('laptop', 'server', 0, '이미지'), ask('server', 'shop', 1.3, '실행'), answer('shop', 'server', 2.6, '정상')],
      cards: [{ title: '컨테이너 안의 환경', cols: ['항목', '내 컴퓨터', '서버'], lines: [['Node.js', '24', '24'], ['라이브러리', '같음', '같음'], ['앱 코드', '같음', '같음']].map((cells, i) => ({ cells, at: 2.3 + i * 0.3, state: 'new', note: '' })) }],
    },
    {
      kind: '개념', short: '가상 머신과 차이', title: '컨테이너는 컴퓨터를 흉내 내지 않습니다',
      body: ['<strong>가상 머신</strong>은 컴퓨터를 흉내 내는 프로그램(가상화) 위에서 저마다 운영체제를 통째로 켭니다. <strong>컨테이너</strong>는 운영체제의 핵심인 커널을 서버의 것으로 함께 쓰고, 앱과 필요한 파일만 따로 가집니다.', '그래서 컨테이너는 보통 더 가볍고 빨리 켜집니다. 대신 커널을 함께 쓰는 만큼, 서로 영향을 주지 못하게 떼어 놓는 힘(격리)은 가상 머신 쪽이 더 강합니다.', 'Mac과 Windows에서는 Docker Desktop이 작은 리눅스 가상 머신을 하나 켜고, 그 안에서 리눅스 컨테이너를 실행합니다.'],
      things: {},
      trays: [stack('가상 머신', [130, -190], [...still('서버', '가상화'), { cells: ['OS 전체'], state: 'checking' }, ...still('라이브러리', '앱')]), stack('컨테이너', [0, 0], [...still('서버'), { cells: ['공용 커널'], state: '' }, ...still('라이브러리', '앱')])],
      cards: [{ title: '한 개를 더 켤 때', cols: ['', '새로 켜는 것'], lines: [{ cells: ['가상 머신', 'OS 전체 + 앱'], state: 'checking', note: '무거움' }, { cells: ['컨테이너', '앱'], state: 'new', note: '가벼움' }] }],
    },
    {
      kind: '개념', short: 'Docker의 정체', title: '그래서 Docker란 무엇인가요?',
      body: ['<strong>Docker</strong>는 이미지를 만들고, 옮기고, 컨테이너로 실행해 주는 도구입니다.', '우리는 명령을 보내고, 실제 일은 뒤에서 도는 <strong>Docker 엔진</strong>(그림의 Docker)이 합니다. 내 컴퓨터에 이미지가 없으면 이미지 보관소인 <strong>레지스트리</strong>에서 받아 옵니다. Docker Hub가 대표적입니다.'],
      things: { ...row('laptop', 'engine', 'shop').things, hub: [-290, -280] }, links: [['laptop', 'engine'], ['engine', 'shop'], ['engine', 'hub']],
      packets: [ask('laptop', 'engine', 0, '실행해 줘'), ask('engine', 'hub', 1.2, '이미지 줘'), move('hub', 'engine', 2.5, '이미지'), ask('engine', 'shop', 3.8, '시작'), answer('engine', 'laptop', 5, '완료')],
    },
    {
      kind: '요약', short: '정리', title: 'Docker가 해 주는 일',
      body: ['<dl><dt>서버마다 다른 환경</dt><dd>필요한 것을 이미지에 함께 담습니다.</dd><dt>앱끼리 부딪히는 버전</dt><dd>컨테이너마다 자기 것을 씁니다.</dd><dt>손으로 하던 설치</dt><dd>이미지를 받아 실행합니다.</dd></dl>', '다음 레슨에서는 컨테이너를 직접 켜고, 멈추고, 지워 봅니다.'],
      ...row('laptop', 'server', 'shop'), labels: { shop: '서점 컨테이너' },
      packets: [move('laptop', 'server', 0, '이미지'), ask('server', 'shop', 1.2, '실행'), answer('shop', 'server', 2.5, '정상')],
    },
  ],
};
