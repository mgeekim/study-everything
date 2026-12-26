import { ask, write } from '../../story.js';
import { image, marked, process, still, timeline } from './kit.js';

// 앱, 카메라 서비스, HAL이 한 줄로 서고, 그 옆의 메모리는 커널이 마련한다
const LAYERS = { camapp: [0, 0], service: [0, -280], hal: [0, -560] };
const CALLS = [['camapp', 'service'], ['service', 'hal']];
// 메모리에 닿은 선은 그 프로세스가 메모리를 연결해 두었다는 뜻이다
const share = (...ids) => ({
  things: { ...LAYERS, kernel: [-350, -560], memory: [-350, -280] },
  links: [...CALLS, ['kernel', 'memory'], ...ids.map((id) => [id, 'memory'])],
});
// 메모리 위의 칸. '공유 메모리'라고 적으면 칸이 이미지 모양이 된다
const cells = (label, lines) => [{ label, lines, at: [-350 - (lines.length - 1) * 31, -280] }];
const blank = (n, more) => Array.from({ length: n }, (_, i) => ({ cells: [i + 1], ...more }));
// 메모리에 써넣거나 꺼내는, 진짜로 복사되는 내용
const copy = (...args) => ({ ...write(...args), load: 'sheet' });
const COPIES = { ask: 'Binder로 부르기', write: '복사되는 내용' };

export const shared = {
  id: 'shared-memory',
  title: '공유 메모리로 이야기하기',
  summary: '앱, 카메라 서비스, HAL, 커널이 같은 메모리를 함께 보며 이미지와 설정을 주고받는 모습',
  legend: COPIES,
  steps: [
    {
      kind: '문제', short: '나뉜 메모리', title: '서로의 메모리는 볼 수 없습니다',
      body: [
        '카메라 앱, 카메라 서비스, HAL은 보통 서로 다른 <strong>프로세스</strong>입니다. 프로세스마다 메모리가 벽으로 나뉘어 있어서, HAL이 자기 메모리에 이미지를 두어도 앱은 볼 수 없습니다. 한 앱이 다른 앱의 비밀번호를 훔쳐보지 못하게 하는 고마운 벽입니다. 그림의 점선 구역이 프로세스 하나와 그 메모리입니다.',
        '하지만 벽 너머로 이미지를 건네려고 층마다 복사하면, 같은 사진이 세 벌 생깁니다. 한 장이 18MB라면 두 번 복사하느라 36MB를 옮깁니다. 이것이 1초에 30번씩 되풀이됩니다.',
      ],
      things: LAYERS, links: CALLS, legend: { write: '복사한 이미지' },
      zones: [['앱 프로세스', 0], ['cameraserver', -280], ['HAL 프로세스', -560]].map(([label, y]) => ({ label, at: [-260, y - 88, 88, y + 88], side: true })),
      trays: [[0, 3.6], [-280, 2.2], [-560, 0.4]].map(([y, at]) => ({ label: '', at: [-180, y], lines: [{ cells: ['사진'], at, state: 'new' }] })),
      packets: [{ ...write('hal', 'service', 1.2, '18MB'), load: 'photo' }, { ...write('service', 'camapp', 2.6, '18MB'), load: 'photo' }],
      cards: [{ title: '사진 한 장이 차지한 메모리 (예)', cols: ['어디에', '크기'], lines: timeline([[['HAL', '18MB'], 0.4, '원본'], [['카메라 서비스', '18MB'], 2.2, '복사본', 'bad'], [['앱', '18MB'], 3.6, '복사본', 'bad']]) }],
    },
    {
      kind: '개념', short: '커널의 몫', title: '함께 볼 메모리는 커널이 마련합니다',
      body: [
        '벽을 세우고 지키는 것은 커널이므로, 함께 볼 자리도 커널만 만들 수 있습니다. HAL이 “함께 쓸 메모리를 주세요”라고 부탁하면 커널은 메모리를 마련하고 <strong>번호표</strong>를 줍니다. 코드에서는 이 번호표를 <strong>파일 디스크립터</strong>(fd)라고 부릅니다. 아직은 HAL만 번호표를 가졌습니다.',
        '카메라는 두 종류를 씁니다. 설정과 결과를 적을 작은 메모리는 <code>ashmem</code>이나 <code>memfd</code>라는 커널 기능으로 만듭니다. 이미지를 담을 큰 메모리는 <strong>그래픽 버퍼</strong>입니다. 카메라, 화면, 인코더 같은 하드웨어도 직접 읽고 쓸 수 있어야 해서 <strong>Gralloc</strong>이라는 담당이 따로 마련하고, 커널에서는 흔히 <code>dma-buf</code>로 나눠 씁니다.',
      ],
      ...share(), links: [...CALLS, ['kernel', 'memory', 0, [1.3]], ['hal', 'kernel']],
      trays: cells('공유 메모리의 칸', blank(3, { at: 1.4 })),
      legend: { ask: '부탁', write: '번호표' },
      packets: [ask('hal', 'kernel', 0.2, '메모리 1MB'), image('kernel', 'hal', 2.2, '번호표 7')],
      cards: [{ title: '카메라가 함께 보는 메모리', cols: ['담는 것', '커널의 기능'], lines: still(['설정, 결과', 'ashmem 또는 memfd'], ['이미지', 'dma-buf (그래픽 버퍼)']) }],
    },
    {
      kind: '개념', short: '번호표 전달', title: '번호표는 Binder로 건넵니다',
      body: [
        '카메라 서비스도 이 메모리를 보려면 번호표가 있어야 합니다. HAL은 프로세스 사이의 통로인 <strong>Binder</strong>로 번호표를 건넵니다. Binder는 커널을 거쳐 갑니다.',
        '그런데 번호는 프로세스마다 따로 매깁니다. HAL의 7번이 카메라 서비스에서는 다른 물건의 번호일 수 있습니다. 그래서 커널이 중간에서 <strong>받는 쪽의 새 번호</strong>를 만들어 줍니다. 번호는 7과 12로 달라도 가리키는 메모리는 같습니다.',
        '숫자만 몰래 알아내서는 쓸 수 없습니다. 커널이 건네준 프로세스만 이 메모리를 볼 수 있습니다. 그림에서는 처음의 부탁도 커널을 거친다는 것을 줄였습니다.',
      ],
      ...share(), links: [...CALLS, ['kernel', 'memory'], ['hal', 'kernel'], ['kernel', 'service']],
      trays: cells('공유 메모리의 칸', blank(3)), legend: { ask: '요청', write: '번호표' },
      packets: [ask('service', 'hal', 0, '번호표 주세요'), image('hal', 'kernel', 1.3, '번호표 7'), image('kernel', 'service', 3.3, '번호표 12')],
      notes: [{ on: 'kernel', at: 2.3, until: 3.4, text: '새 번호 만들기' }],
      cards: [{ title: '같은 메모리의 번호 (예)', cols: ['프로세스', '번호표'], lines: [{ cells: ['HAL', '7번'] }, { cells: ['카메라 서비스', '12번'], at: 4.3, state: 'new', note: '받음' }] }],
    },
    {
      kind: '해결', short: '연결하기', title: '벽 너머의 같은 곳을 함께 봅니다',
      body: [
        '번호표가 있어도 바로 읽고 쓸 수는 없습니다. 각자 커널에 “이 메모리를 내 주소에 이어 주세요”라고 부탁합니다. 이것이 <strong>연결하기</strong>이고, 함수 이름은 <code>mmap</code>입니다. 그림에서 메모리에 닿은 선이 이 연결입니다.',
        '두 프로세스가 쓰는 <strong>주소는 달라도 진짜 메모리는 하나</strong>입니다. 한 방에 문이 두 개 난 것과 같습니다. HAL이 자기 문으로 들어가 값을 적으면, 카메라 서비스는 아무것도 전달받지 않아도 자기 문에서 그 값을 봅니다.',
        '연결은 처음에 한 번만 합니다. 그 뒤로는 읽고 쓸 때마다 커널에 부탁하지 않습니다.',
      ],
      ...share(), links: [...CALLS, ['kernel', 'memory'], ['hal', 'memory', 0, [0.5]], ['service', 'memory', 0, [1.3]]].map(([a, b, lane, shown]) => [a, b, lane || undefined, shown]),
      zones: [process('cameraserver', 1), process('HAL 프로세스', 2)],
      trays: cells('공유 메모리의 칸', blank(3).map((c, i) => (i ? c : { ...c, then: [{ at: 3.2, state: 'new' }] }))),
      legend: { write: '써넣는 값' }, packets: [copy('hal', 'memory', 2.2, '값')],
      notes: [{ on: 'service', at: 3.6, text: '바로 보임' }],
      cards: [{ title: '주소는 둘, 메모리는 하나 (예)', cols: ['프로세스', '주소', '진짜 메모리'], lines: timeline([[['HAL', '0x7a00', '1번 칸'], 0.5, '연결됨'], [['카메라 서비스', '0x5c00', '1번 칸'], 1.3, '연결됨']]) }],
    },
    {
      kind: '해결', short: '이미지', title: '이미지는 한 번 쓰고 제자리에 둡니다',
      body: [
        '이제 이미지를 건네 봅시다. HAL은 하드웨어를 시켜 그래픽 버퍼를 채우고, “1번이 다 됐어요”라는 <strong>번호표만</strong> 카메라 서비스에 보냅니다. 카메라 서비스는 그것을 앱에 전하고, 앱은 1번을 열어 읽습니다. 이미지는 처음부터 끝까지 한 자리에 있습니다.',
        '카메라 서비스에서 메모리로 가는 선이 없는 것을 보세요. 카메라 서비스는 보통 번호표만 전하고 <strong>이미지의 내용은 보지 않습니다</strong>. 봉투를 뜯지 않는 우편배달부와 같습니다.',
        '진짜 번호표(fd)는 버퍼를 처음 소개할 때 한 번만 건넵니다. 다음부터는 서로 정해 둔 짧은 번호만 말합니다. 그림에서는 둘 다 번호표로 그렸습니다. 다 읽은 버퍼는 돌려주어 다시 씁니다.',
      ],
      ...share('hal', 'camapp'), legend: { write: '번호표' },
      trays: cells('공유 메모리', blank(3).map((c, i) => (i ? c : { ...c, then: [{ at: 0.4, state: 'checking' }, { at: 1.8, state: 'new' }, { at: 4.3, state: 'checking' }, { at: 5.6, state: 'new' }] }))),
      packets: [image('hal', 'service', 1.9, '1번'), image('service', 'camapp', 3.1, '1번')],
      notes: [{ on: 'hal', at: 0.4, until: 1.8, text: '1번 채우기' }, { on: 'camapp', at: 4.3, until: 5.6, text: '1번 읽기' }],
      cards: [{ title: '1번 이미지와 각 층', cols: ['층', '하는 일'], lines: timeline([[['커널', '메모리 마련'], 0, '처음에'], [['HAL', '채우기'], 1.8], [['카메라 서비스', '번호표 전하기'], 2.9, '안 봄', 'passed'], [['앱', '읽기'], 4.3]]) }],
    },
    {
      kind: '해결', short: '설정과 결과', title: '설정은 함께 보는 줄에 적습니다',
      body: [
        '노출 시간 같은 설정과, 실제로 어떻게 찍혔는지 적은 결과는 이미지보다 훨씬 작습니다. 이것은 공유 메모리에 만든 줄인 <strong>FMQ</strong>(빠른 메시지 큐)로 주고받습니다.',
        '카메라 서비스가 설정을 줄에 <strong>복사해 넣고</strong>, Binder로 “한 장 찍어 주세요. 설정은 이만큼 적었어요”라고 부릅니다. HAL은 그만큼 <strong>복사해 꺼냅니다</strong>. 이미지와 달리 복사가 두 번 있지만, 내용이 작고 Binder에 싣지 않아 가볍습니다.',
        '줄은 방향마다 따로 있고, 줄마다 정해진 둘만 연결합니다. Android 16의 소스에는 카메라 서비스가 앱에 결과를 줄 때 쓰는 줄도 있습니다. 줄에 빈자리가 모자라면 내용을 Binder에 실어 보냅니다.',
      ],
      ...share('service', 'hal'),
      trays: cells('공유 메모리의 줄', blank(3).map((c, i) => (i ? c : { ...c, then: [{ at: 1.4, state: 'new' }, { at: 2.7, state: 'checking' }, { at: 3.8, state: '' }] }))),
      packets: [copy('service', 'memory', 0.4, '설정'), ask('service', 'hal', 1.6, '한 장, 크기'), copy('memory', 'hal', 2.8, '설정')],
      cards: [{ title: '카메라의 줄', cols: ['줄', '넣는 쪽', '꺼내는 쪽'], lines: marked([[['요청 설정', '서비스', 'HAL'], 0.4, '그림의 줄']]).concat(still(['결과', 'HAL', '서비스'], ['결과 (16부터)', '서비스', '앱'])) }],
    },
    {
      kind: '개념', short: '차례 지키기', title: '함께 볼 때는 신호가 필요합니다',
      body: [
        '같은 메모리를 함께 보면 새로운 걱정이 생깁니다. HAL이 아직 채우는 중인데 앱이 읽으면, 위쪽은 새 사진이고 아래쪽은 지난 사진인 이미지를 보게 됩니다. 메모리는 “다 썼다”고 스스로 알려 주지 않습니다. 그래서 <strong>언제 읽어도 되는지</strong>를 따로 알립니다.',
        '이미지에는 <strong>펜스</strong>를 씁니다. “다 되면 울리는 신호”를 번호표와 함께 미리 건네고, 읽는 쪽은 신호가 울릴 때까지 기다립니다. 그림의 세 칸은 이미지 한 장의 위, 가운데, 아래입니다.',
        'FMQ에서는 줄 옆에 적힌 “여기까지 썼음”이라는 위치가 그 일을 합니다. 읽는 쪽은 그 위치를 넘어 읽지 않습니다. 그리고 꺼낼 것이 생겼다는 사실은 Binder로 부를 때 알게 됩니다.',
      ],
      ...share('hal', 'camapp'), legend: { write: '번호표와 펜스' },
      trays: cells('공유 메모리', ['위', '중간', '아래'].map((name, i) => ({ cells: [name], then: [{ at: 0.6 + i * 1.3, state: 'checking' }, { at: 1.8 + i * 1.3, state: 'new' }] }))),
      packets: [image('hal', 'service', 0.4, '1번+펜스'), image('service', 'camapp', 1.6, '1번+펜스')],
      notes: [{ on: 'camapp', at: 2.7, until: 4.5, text: '신호 기다림' }, { on: 'hal', at: 0.6, until: 4.4, text: '채우는 중' }, { on: 'camapp', at: 4.8, text: '이제 읽기' }],
      cards: [{ title: '언제 읽어도 되나', cols: ['내용', '알려 주는 것'], lines: marked([[['이미지', '펜스 신호'], 4.4, '울림']]).concat(still(['설정, 결과', '쓴 위치와 Binder 부름'])) }],
    },
    {
      kind: '개념', short: '내려가는 길', title: '찍어 달라는 말이 내려갑니다',
      body: [
        '이제 사진 한 장을 처음부터 따라가 봅시다. 앱이 요청을 보냅니다. 앱에서 카메라 서비스까지는 <strong>설정도 Binder에 함께</strong> 실려 갑니다. 카메라 서비스는 내용을 살핀 뒤 설정을 FMQ에 적고, Binder로 “1번 버퍼에 찍어 주세요”라고 HAL을 부릅니다.',
        'HAL은 설정을 꺼내 하드웨어에 넣고, 하드웨어가 1번 버퍼를 채웁니다. 층 사이를 오간 것은 작은 부름과 설정뿐이고, 큰 이미지는 <strong>메모리 안에서 바로 생깁니다</strong>.',
        '그림의 메모리는 하나로 그렸지만 실제로는 설정용 줄과 이미지 버퍼가 따로 있고, 필요한 쪽만 각각에 연결합니다.',
      ],
      ...share('camapp', 'service', 'hal'),
      trays: cells('공유 메모리의 칸', [
        { cells: ['설정'], then: [{ at: 2.2, state: 'new' }, { at: 3.6, state: 'checking' }, { at: 4.6, state: 'passed' }] },
        { cells: ['이미지'], then: [{ at: 5, state: 'checking' }, { at: 6.2, state: 'new' }] },
      ]),
      packets: [ask('camapp', 'service', 0, '요청+설정'), copy('service', 'memory', 1.2, '설정'), ask('service', 'hal', 2.4, '1번에 한 장'), copy('memory', 'hal', 3.6, '설정')],
      notes: [{ on: 'hal', at: 5, until: 6.2, text: '1번 채우기' }],
      cards: [{ title: '내려가는 동안', cols: ['내용', '길'], lines: timeline([[['요청, 설정', '앱 → 서비스, Binder'], 1], [['설정', '서비스 → HAL, FMQ'], 4.6], [['이미지', '그래픽 버퍼에 채움'], 6.2, '제자리']]) }],
    },
    {
      kind: '개념', short: '올라오는 길', title: '다 됐다는 말이 올라옵니다',
      body: [
        '이미지는 이미 메모리에 있습니다. HAL은 결과를 줄에 적고 “1번 완성”이라고 카메라 서비스를 부릅니다. 카메라 서비스는 결과를 꺼내 요청과 짝을 맞추고, 이번에는 <strong>앱과 함께 보는 줄</strong>에 다시 적은 뒤 앱을 부릅니다. 그래서 결과의 칸이 둘입니다.',
        '앱은 결과를 꺼내고 1번 버퍼의 이미지를 읽습니다. 그동안 이미지의 칸은 <strong>한 번도 움직이지 않았습니다</strong>.',
        '실제로는 이미지 소식과 결과가 따로 도착하고, 이미지가 먼저 오기도 합니다. 그림에서는 한 번의 부름으로 줄였습니다. 결과를 앱까지 줄로 보내는 것은 Android 16 소스의 모습이고, 그 전에는 이 구간에서 Binder에 실었습니다.',
      ],
      ...share('camapp', 'service', 'hal'),
      trays: cells('공유 메모리의 칸', [
        { cells: ['이미지'], state: 'new', then: [{ at: 7.1, state: 'checking' }] },
        { cells: ['결과1'], then: [{ at: 1, state: 'new' }, { at: 2.3, state: 'checking' }, { at: 3.3, state: 'passed' }] },
        { cells: ['결과2'], then: [{ at: 4.4, state: 'new' }, { at: 5.7, state: 'checking' }, { at: 6.7, state: 'passed' }] },
      ]),
      packets: [copy('hal', 'memory', 0, '결과'), ask('hal', 'service', 1.1, '1번 완성'), copy('memory', 'service', 2.3, '결과'), copy('service', 'memory', 3.4, '결과'), ask('service', 'camapp', 4.5, '1번 완성'), copy('memory', 'camapp', 5.7, '결과')],
      notes: [{ on: 'camapp', at: 7.1, text: '사진 읽기' }],
      cards: [{ title: '올라오는 동안', cols: ['내용', '길'], lines: timeline([[['결과1', 'HAL → 서비스, FMQ'], 3.3], [['결과2', '서비스 → 앱, FMQ'], 6.7], [['이미지', '앱이 버퍼에서 읽음'], 7.1, '복사 없음']]) }],
    },
    {
      kind: '요약', short: '정리', title: '내용은 제자리에, 말만 오갑니다',
      body: [
        '<dl class="terms"><dt>커널</dt><dd>함께 볼 메모리를 마련하고 번호표를 줍니다</dd><dt>HAL</dt><dd>이미지를 채우고 결과를 적습니다</dd><dt>카메라 서비스</dt><dd>이미지는 번호표만 전하고, 설정과 결과는 옮겨 적습니다</dd><dt>앱</dt><dd>요청을 보내고, 버퍼의 이미지를 읽습니다</dd><dt>연결하기(mmap)</dt><dd>다른 주소를 같은 메모리에 잇습니다</dd></dl>',
        '다음 레슨에서는 커널의 드라이버가 움직이는 센서와 ISP를 봅니다.',
      ],
      ...share('camapp', 'service', 'hal'), legend: { ask: 'Binder로 부르기' },
      trays: cells('공유 메모리', [{ cells: ['이미지'], then: [{ at: 2.4, state: 'checking' }, { at: 3.4, state: 'new' }] }]),
      packets: [ask('camapp', 'service', 0, '한 장'), ask('service', 'hal', 1.2, '한 장'), ask('hal', 'service', 3.6, '1번 완성'), ask('service', 'camapp', 4.8, '1번 완성')],
      cards: [{ title: '층을 지날 때 복사되나', cols: ['내용', '복사'], lines: still(['이미지', '안 함. 번호표만 전달'], ['앱의 요청 설정', 'Binder가 복사'], ['FMQ의 설정, 결과', '넣을 때와 꺼낼 때']) }],
    },
  ],
};
