import { answer, ask } from '../../story.js';
import { marked, row, timeline } from '../kit.js';
import { CALL, cells, data, legend } from './kit.js';

const NET = { things: { server: [0, 290], kernel: [0, 0], browser: [-290, 0], music: [0, -290] }, links: [['server', 'kernel'], ['kernel', 'browser'], ['kernel', 'music']], labels: { server: '서버 앱', browser: '손님 1', music: '손님 2' } };

export const io = {
  id: 'io',
  title: '느린 장치와 일하기',
  summary: '속도 차이, 드라이버, DMA, 블로킹과 논블로킹, epoll, 비동기 입출력',
  legend,
  steps: [
    {
      kind: '문제', short: '속도 차이', title: 'CPU에게 디스크는 너무 느립니다',
      body: ['CPU의 가장 짧은 동작을 한 걸음이라고 하겠습니다. 한 걸음이 1초 걸린다고 늘려서 생각하면, CPU는 메모리의 답을 몇 분, SSD의 답을 하루쯤, 하드디스크의 답을 <strong>몇 달</strong>이나 기다려야 합니다.', 'CPU가 그동안 가만히 있으면 큰 낭비입니다. 그래서 운영체제는 CPU에 <strong>기다리는 동안 다른 일</strong>을 시킵니다. 카드의 ns는 10억분의 1초, µs는 100만분의 1초, ms는 1000분의 1초입니다.'],
      ...row('cpu', 'ram', 'disk'), packets: [ask('cpu', 'ram', 0.2, '읽기'), ask('ram', 'disk', 1.4, '읽기')],
      cards: [{ title: 'CPU의 한 걸음이 1초라면 (어림)', cols: ['어디', '실제 시간', '늘린 시간'], lines: timeline([[['CPU 한 걸음', '0.3ns'], 0, '1초', ''], [['메모리', '100ns'], 1.2, '5분', ''], [['SSD', '20µs'], 2.4, '18시간', 'checking'], [['하드디스크', '5ms'], 2.9, '6달', 'bad']].map(([c, at, note, s]) => [[...c, note], at, '', s])) }],
    },
    {
      kind: '개념', short: '드라이버', title: '장치마다 통역이 있습니다',
      body: ['장치는 회사마다 명령이 다릅니다. <strong>드라이버</strong>는 커널의 “읽어 줘”를 그 장치의 말로 바꿔 줍니다.', '덕분에 커널의 나머지와 앱은 장치가 바뀌어도 그대로입니다. 드라이버는 보통 커널 안에서 실행되기 때문에, 잘못 만들면 컴퓨터 전체가 멈출 수 있습니다.'],
      things: {}, trays: [cells('층', [['장치', 0, ''], ['드라이버', 0.5], ['파일', 1, ''], ['앱', 1.5, '']], { stack: true })],
      cards: [{ title: '부탁이 내려가며 바뀌는 말', cols: ['층', '하는 말'], lines: timeline([[['앱', '노래.mp3 읽어 줘'], 1.6, '', ''], [['파일 시스템', '11번 블록 읽어 줘'], 2, '', ''], [['드라이버', '이 장치의 명령으로 바꿈'], 2.4, '통역']]) }],
    },
    {
      kind: '개념', short: 'DMA', title: '옮기는 일은 장치가 직접 합니다',
      body: ['CPU가 디스크의 내용을 한 조각씩 메모리로 나르면 다른 일을 못 합니다. <strong>DMA</strong>는 장치가 메모리에 <strong>직접</strong> 넣게 하는 방법입니다.', 'CPU는 “여기에 넣어 줘”라고 시키고 다른 일을 합니다. 다 넣으면 장치가 인터럽트로 알립니다.'],
      things: { cpu: [0, 0], disk: [-290, 0], ram: [-290, -290] }, links: [['cpu', 'disk'], ['disk', 'ram']], packets: [ask('cpu', 'disk', 0, '넣어 줘'), data('disk', 'ram', 1.4), data('disk', 'ram', 1.9), data('disk', 'ram', 2.4), answer('disk', 'cpu', 3.8, '다 넣음')],
      cards: [{ title: 'CPU가 하는 일', lines: timeline([['디스크에 시키기', 0, '', ''], ['다른 앱 계산', 1.2, '그동안'], ['다 됐다는 신호 받기', 4.8, '인터럽트', 'checking']]) }],
    },
    {
      kind: '개념', short: '블로킹', title: '올 때까지 잠들어 기다립니다',
      body: ['보통의 <code>read</code>는 데이터가 올 때까지 돌아오지 않습니다. 이것이 <strong>블로킹</strong>입니다. 스레드는 대기 상태로 잠들고, CPU는 다른 일을 합니다.', '코드는 간단해지지만, 스레드 하나가 손님 하나만 기다릴 수 있습니다. 서버에 접속한 손님이 천 명이면 스레드도 <strong>천 개</strong>가 필요합니다.'],
      ...CALL, packets: [ask('music', 'kernel', 0, 'read'), ask('kernel', 'disk', 1.1, '읽기'), answer('disk', 'kernel', 2.8, '내용'), answer('kernel', 'music', 3.9, '내용')],
      cards: [{ title: '음악 앱의 상태', lines: timeline([['실행', 0, '', ''], ['대기', 1, '잠듦', 'checking'], ['실행', 4.9, '깨어남']]) }],
    },
    {
      kind: '개념', short: '논블로킹', title: '없으면 없다고 바로 답합니다',
      body: ['소켓을 <strong>논블로킹</strong>으로 열면, 데이터가 아직 없을 때 <code>read</code>가 기다리지 않고 “아직”이라는 답을 들고 바로 돌아옵니다. 앱은 그 사이 다른 일을 할 수 있습니다.', '하지만 언제 올지 모르니 자꾸 다시 물어야 합니다. 손님이 많으면 <strong>묻기만 하다가</strong> CPU를 다 씁니다.'],
      ...row('music', 'kernel'), packets: [ask('music', 'kernel', 0, '왔어?'), answer('kernel', 'music', 1.1, '아직'), ask('music', 'kernel', 2.3, '왔어?'), answer('kernel', 'music', 3.4, '아직'), ask('music', 'kernel', 4.6, '왔어?'), answer('kernel', 'music', 5.7, '내용')],
      cards: [{ title: '물어본 결과', cols: ['물어본 때', '답'], lines: timeline([[['첫 번째', '아직'], 2.1, '헛걸음', 'passed'], [['두 번째', '아직'], 4.4, '헛걸음', 'passed'], [['세 번째', '내용'], 6.7, '왔음']]) }],
    },
    {
      kind: '해결', short: 'epoll', title: '준비된 것만 알려 달라고 합니다',
      body: ['서버는 손님마다 하나씩 있는 소켓을 모두 커널에 지켜봐 달라고 맡기고 잠듭니다. 하나라도 데이터가 오면 커널이 서버를 깨우며 <strong>누구의 데이터가 왔는지</strong> 알려 줍니다. 리눅스에서 이 일을 하는 기능이 <code>epoll</code>입니다.', '그래서 스레드 하나로 수많은 연결을 다룹니다. 이렇게 잠들었다가 깨어나 온 일을 차례로 처리하기를 되풀이하는 구조를 <strong>이벤트 루프</strong>라고 합니다. 웹 서버인 nginx, 자바스크립트를 실행하는 Node.js가 이렇게 일합니다.'],
      ...NET, packets: [ask('server', 'kernel', 0, '맡김'), data('music', 'kernel', 1.6, '도착'), answer('kernel', 'server', 2.8, '손님 2')],
      cards: [{ title: '맡겨 둔 소켓', cols: ['소켓', '상태'], lines: [{ cells: ['4번 (손님 1)', '데이터 없음'] }, { cells: ['5번 (손님 2)', '데이터 없음'], then: [{ at: 2.6, state: 'new', cells: ['5번 (손님 2)', '데이터 있음'], note: '알려 줌' }] }] }],
    },
    {
      kind: '개념', short: '비동기', title: '다 되면 알려 달라고 합니다',
      body: ['<code>epoll</code>은 “읽을 수 있다”를 알려 주고, 읽는 일은 앱이 합니다. <strong>비동기 입출력</strong>은 읽는 일까지 커널에 맡기고 “<strong>다 읽었다</strong>”는 알림을 받습니다.', '리눅스의 io_uring, 윈도우의 IOCP가 이런 방식입니다. 그림의 1, 2, 3번처럼 읽기 부탁을 여럿 모아 한 번에 맡길 수도 있습니다.'],
      ...CALL, packets: [ask('music', 'kernel', 0, '1, 2, 3번'), ask('kernel', 'disk', 1.2, '1, 2, 3번'), answer('disk', 'kernel', 2.8, '내용'), answer('kernel', 'music', 4, '다 읽음')], notes: [{ on: 'music', at: 1.2, until: 4.8, text: '다른 일 하는 중' }],
      cards: [{ title: '언제 알려 주나', cols: ['방식', '알림', '읽는 쪽'], lines: marked([[['블로킹', '없음 (잠들어 기다림)', '커널'], 0.4, '', ''], [['epoll', '읽을 수 있을 때', '앱이 다시 부탁'], 1.2, '', ''], [['비동기', '다 읽었을 때', '커널'], 5, '']]) }],
    },
    {
      kind: '요약', short: '정리', title: '기다리는 동안 다른 일을 합니다',
      body: ['<dl class="terms"><dt>드라이버</dt><dd>커널의 부탁을 장치의 말로 바꿉니다</dd><dt>DMA</dt><dd>장치가 메모리에 직접 넣습니다</dd><dt>블로킹과 논블로킹</dt><dd>잠들어 기다리거나, 바로 돌아옵니다</dd><dt>epoll</dt><dd>준비된 연결만 알려 줍니다</dd></dl>', '운영체제는 결국 두 가지를 합니다. 몇 개 없는 부품을 여러 앱이 나눠 쓰게 하고, 앱끼리 서로 망치지 않게 지켜 줍니다.'],
      ...NET, packets: [ask('server', 'kernel', 0, '맡김'), data('music', 'kernel', 1.6, '도착'), answer('kernel', 'server', 2.8, '손님 2')],
    },
  ],
};
