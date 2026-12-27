import { marked, still, timeline } from '../kit.js';
import { back, call, give, legend, line, pass, place as put, say } from './kit.js';

const FILES = ['소1', '소2', '알1', '테1'];
const PATH = line('/', 'home', 'minji 집', 'choir');

export const place = {
  id: 'place',
  title: '지금 어디에 있나',
  summary: '지금 폴더, 절대 경로와 상대 경로, 뿌리 하나인 나무, 내 집과 숨은 파일, 별표, 먼저 보기',
  legend,
  steps: [
    {
      kind: '문제', short: '없다는 파일', title: '분명히 있는데 없다고 합니다',
      body: ['민지는 어제 만든 sop 폴더를 보려고 <code>ls sop</code>를 칩니다. 그런데 “그런 파일이나 폴더가 없다”는 답이 옵니다. sop 폴더는 지워지지 않았습니다. 합창단 폴더(<code>choir</code>) 안에 그대로 있습니다.', '셸은 컴퓨터 전체를 뒤지지 않습니다. <strong>지금 서 있는 폴더 하나</strong>만 봅니다. 민지의 셸은 지금 민지의 집 폴더(<code>minji</code>)에 서 있고, 그 바로 안에는 sop가 없습니다.'],
      ...put({ 민지: [-290, 0], 셸: [0, 0], 'minji 집': [0, -290], choir: [0, -580] }, ['민지', '셸'], ['셸', 'minji 집'], ['minji 집', 'choir']), packets: [call('민지', '셸', 0, 'ls sop'), call('셸', 'minji 집', 1.2, 'sop?'), back('minji 집', '셸', 2.4, '없음'), back('셸', '민지', 3.6, '없음')], notes: [say('minji 집', 2.2, '여기에는 없음', undefined, 'bad'), say('choir', 4.7, 'sop는 이 안에')],
      code: '$ ls sop\nls: cannot access \'sop\':\n  No such file or directory',
    },
    {
      kind: '개념', short: '지금 폴더', title: '셸은 늘 어느 폴더 안에 서 있습니다',
      body: ['셸이 서 있는 자리를 <strong>현재 작업 폴더</strong>라고 합니다. <code>pwd</code>를 치면 지금 자리를 알려 주고, <code>cd choir</code>를 치면 그 안의 choir로 옮겨 갑니다. <code>cd ..</code>는 한 칸 바깥으로 나옵니다. 점 두 개가 “바로 바깥 폴더”라는 뜻입니다.', '같은 <code>ls</code>라도 어디에 서 있느냐에 따라 결과가 다릅니다. 터미널 창을 두 개 열면 <strong>창마다 자리가 따로</strong>입니다. 한쪽에서 옮겨 가도 다른 쪽은 그대로입니다.'],
      ...line('minji 집', 'choir', 'sop'), packets: [call('minji 집', 'choir', 0.8, 'cd choir'), call('choir', 'sop', 2.8, 'cd sop'), call('sop', 'choir', 4.8, 'cd ..')],
      notes: [say('minji 집', 0, '지금 여기', 1), say('choir', 1.8, '지금 여기', 3), say('sop', 3.8, '지금 여기', 5), say('choir', 5.8, '지금 여기')],
      cards: [{ title: 'pwd의 답', lines: timeline([['/home/minji', 0, '', ''], ['/home/minji/choir', 1.8, '', ''], ['/home/minji/choir/sop', 3.8, '', ''], ['/home/minji/choir', 5.8, '다시']]) }],
    },
    {
      kind: '개념', short: '두 가지 길', title: '처음부터 적거나 여기서부터 적습니다',
      body: ['파일까지 가는 길을 글로 적은 것이 <strong>경로</strong>입니다. <code>/home/minji/choir</code>처럼 빗금으로 시작하면 맨 처음부터 적은 <strong>절대 경로</strong>입니다. 어디에 서 있든 같은 곳을 가리킵니다.', '<code>choir</code>처럼 빗금 없이 시작하면 지금 폴더부터 적은 상대 경로입니다. 짧고, 폴더를 통째로 다른 곳에 옮겨도 안쪽끼리는 그대로 통합니다. 대신 서 있는 자리가 다르면 엉뚱한 곳을 가리킵니다. 그림에서 앞의 점은 처음부터, 뒤의 점은 지금 폴더부터 갑니다.'],
      ...PATH, packets: [...pass(['/', 'home', 'minji 집', 'choir'], 0, '처음부터'), call('minji 집', 'choir', 4.4, '여기부터')], notes: [say('minji 집', 4, '지금 여기'), say('choir', 3.5, '도착', 4.3), say('choir', 5.5, '같은 곳')],
      code: 'ls /home/minji/choir  # 처음부터\nls choir              # 여기부터',
    },
    {
      kind: '개념', short: '뿌리 하나', title: '모든 폴더가 나무 한 그루에 달립니다',
      body: ['맥과 리눅스의 폴더는 <strong>뿌리 하나</strong>에서 갈라집니다. 이 뿌리의 이름이 <code>/</code>입니다. 리눅스에서는 그 아래 <code>etc</code>에 컴퓨터의 설정이, <code>home</code>에 사람마다의 집이 있습니다. 맥에서는 집이 <code>/Users</code> 아래에 있습니다.', '윈도는 C:, D:처럼 디스크마다 뿌리가 따로입니다. 맥과 리눅스에서는 USB 메모리를 꽂아도 새 뿌리가 생기지 않습니다. 있던 나무의 <strong>가지 하나로 붙습니다</strong>. 이렇게 붙이는 일을 마운트라고 합니다.'],
      ...put({ etc: [-290, 0], '/': [0, 0], home: [0, -290], 'USB 메모리': [290, 0] }, ['/', 'etc'], ['/', 'home'], ['/', 'USB 메모리', undefined, [2.4, Infinity]]), off: { ram: [0, 2.4] },
      notes: [say('/', 0.2, '뿌리'), say('etc', 0.8, '설정'), say('home', 1.4, '사람마다의 집'), say('USB 메모리', 2.6, '가지로 붙음')],
      cards: [{ title: '뿌리 아래의 자리', cols: ['경로', '있는 것'], lines: timeline([[['/etc', '설정 파일'], 0.8, '', ''], [['/home', '사람마다의 집'], 1.4, '', ''], [['/mnt/usb (예)', 'USB 메모리'], 2.6, '붙음']]) }],
    },
    {
      kind: '개념', short: '집과 숨은 파일', title: '점으로 시작하는 이름은 숨어 있습니다',
      body: ['터미널을 열면 보통 <strong>집 폴더</strong>에서 시작합니다. 집 폴더는 물결표 <code>~</code>로 줄여 씁니다. 그래서 <code>~/choir</code>는 민지의 집 안에 있는 choir입니다. 길을 잃으면 <code>cd</code>만 쳐서 집으로 돌아옵니다.', '집에는 눈에 안 띄는 파일도 있습니다. <strong>이름이 점으로 시작하면</strong> <code>ls</code>가 보여 주지 않습니다. 보고 싶으면 <code>ls -a</code>를 씁니다. 셸의 설정이 든 <code>.bashrc</code>가 이런 파일입니다. 잠긴 것이 아니라 자주 볼 일이 없어 빼고 보여 줄 뿐입니다.'],
      things: {}, trays: [{ label: '집 폴더 ~', at: [0, 0], stack: true, lines: [{ cells: ['choir'], then: [{ at: 0.6, state: 'new' }] }, { cells: ['photo'], then: [{ at: 0.9, state: 'new' }] }, ...['.bashrc', '.ssh'].map((n, i) => ({ cells: [n], state: 'lost', then: [{ at: 2.6 + i * 0.3, state: 'checking' }] }))] }],
      cards: [{ title: '무엇이 보일까?', cols: ['명령', '더 보이는 것'], lines: timeline([[['ls', 'choir, photo'], 0.9], [['ls -a', '.bashrc, .ssh'], 2.9, '숨은 것', 'checking']]) }],
    },
    {
      kind: '개념', short: '별표', title: '이름의 모양으로 여럿을 가리킵니다',
      body: ['별표 <code>*</code>는 <strong>아무 글자나 몇 개든</strong> 된다는 뜻입니다. 하나도 없어도 됩니다. <code>*sop*</code>는 이름 어딘가에 sop가 들어간 것 모두입니다. 물음표 <code>?</code>는 <strong>아무 글자나 딱 하나</strong>입니다.', '파일이 늘어도 줄은 그대로입니다. 점으로 시작하는 숨은 파일은 별표에 걸리지 않습니다. 꼭 필요하면 <code>.*</code>처럼 점을 직접 적습니다. 그림의 소, 알, 테는 소프라노, 알토, 테너의 파일입니다.'],
      things: {}, trays: [{ label: '5월 3일의 파일', at: [0, 0], lines: FILES.map((n, i) => ({ cells: [n], then: [{ at: 0.5 + i * 0.4, state: i < 2 ? 'new' : 'passed' }] })) }],
      code: 'ls 0503-*sop*.m4a\nls 0503-sop-?.m4a',
      cards: [{ title: '0503-*sop*.m4a에 맞나?', lines: marked([['0503-sop-1.m4a', 0.5, '맞음'], ['0503-sop-2.m4a', 0.9, '맞음'], ['0503-alto-1.m4a', 1.3, '아님', 'passed'], ['0503-ten-1.m4a', 1.7, '아님', 'passed']]) }],
    },
    {
      kind: '해결', short: '먼저 보기', title: '지우기 전에 같은 모양을 ls로 봅니다',
      body: ['민지는 5월 3일의 알토 녹음만 지우려다 <code>0503*</code>라고 적었습니다. 그대로 <code>rm</code>에 넘겼다면 소프라노와 테너까지 사라졌을 것입니다. 민지는 먼저 <strong><code>ls</code>에 같은 모양을 넣어</strong> 걸리는 이름을 눈으로 봅니다. 모양을 고친 다음, 앞의 낱말만 <code>rm</code>으로 바꿉니다.', '빈칸 하나도 조심합니다. <code>rm *alto*</code>를 <code>rm * alto*</code>로 잘못 쓰면 첫 별표가 <strong>모든 파일</strong>을 가리킵니다. <code>rm -i</code>를 쓰면 파일마다 지울지 묻습니다.'],
      things: {}, trays: [{ label: '걸린 파일', at: [0, 0], lines: FILES.map((n, i) => ({ cells: [n], then: [{ at: 0.6, state: i === 2 ? 'new' : 'bad' }, { at: 3, state: i === 2 ? 'checking' : '' }] })) }],
      code: 'ls 0503*           # 너무 많음\nls 0503-alto*      # 이것만\nrm -i 0503-alto*',
      cards: [{ title: '모양과 걸린 파일', cols: ['모양', '걸린 파일'], lines: timeline([[['0503*', '4개'], 0.6, '너무 많음', 'bad'], [['0503-alto*', '1개'], 3, '맞음']]) }],
    },
    {
      kind: '요약', short: '정리', title: '어디에서 무엇을 가리키는지 봅니다',
      body: ['<dl class="terms"><dt>현재 작업 폴더</dt><dd>셸이 지금 서 있는 폴더</dd><dt>절대 경로</dt><dd>뿌리 /부터 적어 어디서나 같은 길</dd><dt>상대 경로</dt><dd>지금 폴더부터 적은 길</dd><dt>*와 ?</dt><dd>이름의 모양으로 여러 파일을 가리키는 글자</dd></dl>', '그런데 별표를 파일 이름으로 바꾸는 것은 ls일까요, 셸일까요? 다음에는 셸이 <strong>프로그램보다 먼저</strong> 글을 읽고 바꾸는 일을 봅니다.'],
      ...PATH, packets: [give('/', 'home', 0), give('home', 'minji 집', 1.2), give('minji 집', 'choir', 2.4)],
      cards: [{ title: '명령을 치기 전에', lines: still('나는 지금 어디에 있나?', '이 경로는 어디부터 적었나?', '이 별표에 무엇이 걸리나?') }],
    },
  ],
};
