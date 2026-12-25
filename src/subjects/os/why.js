import { answer, ask } from '../../story.js';
import { marked, stack, timeline, trip } from '../kit.js';
import { CALL, legend, TURNS, TWO } from './kit.js';

const mode = (label, i) => ({ label, at: [-95, i * -280 - 95, 95, i * -280 + 95] });

export const why = {
  id: 'why',
  title: '운영체제가 하는 일',
  summary: '나눠 쓰기와 지키기, 커널, 사용자 모드, 시스템 콜, 인터럽트',
  legend,
  steps: [
    {
      kind: '문제', short: '하나뿐인 부품', title: '앱은 여럿인데 CPU는 몇 개뿐',
      body: ['음악을 들으며 웹을 봅니다. 두 앱은 같은 CPU, 같은 메모리, 같은 디스크를 씁니다. 저마다 <strong>혼자 쓰는 줄 알면</strong> 서로 부딪힙니다.', '누가 언제 얼마나 쓸지 정해 줄 누군가가 필요합니다.'],
      ...TURNS, packets: [ask('music', 'cpu', 0.2, '내 차례'), ask('browser', 'cpu', 0.2, '내 차례')], notes: [{ on: 'cpu', at: 1.2, text: '누구 먼저?', tone: 'bad' }],
      cards: [{ title: 'CPU를 쓰겠다는 앱', lines: timeline([['음악 앱', 1.2, '부딪힘', 'bad'], ['브라우저', 1.2, '부딪힘', 'bad']]) }],
    },
    {
      kind: '해결', short: '운영체제', title: '사이에 관리자를 둡니다',
      body: ['<strong>운영체제</strong>는 앱과 하드웨어 사이에서 자원을 나눠 주는 프로그램입니다. 윈도우, macOS, 리눅스, 안드로이드가 모두 운영체제입니다.', '앱은 하드웨어를 직접 만지지 않고 운영체제에 부탁합니다. 그 핵심 부분을 <strong>커널</strong>이라고 합니다.'],
      ...TWO, packets: [ask('music', 'kernel', 0, '부탁'), ask('browser', 'kernel', 0.6, '부탁'), answer('kernel', 'music', 1.4, '차례'), answer('kernel', 'browser', 2.6, '차례')],
      cards: [{ title: 'CPU를 쓰는 앱', lines: timeline([['음악 앱', 2.4, '먼저'], ['브라우저', 3.6, '그다음']]) }],
    },
    {
      kind: '개념', short: '쉬운 모습', title: '복잡한 기계를 쉬운 말로 바꿉니다',
      body: ['디스크는 회사마다 다르고, 다루는 방법도 까다롭습니다. 그런데 앱은 그저 “<strong>파일</strong>을 읽어 줘”라고만 합니다.', '운영체제는 디스크를 파일로, CPU를 프로세스로, 메모리를 넓은 빈칸으로 바꿔 보여 줍니다. 이렇게 속을 감추는 일을 추상화라고 합니다.'],
      ...CALL, packets: trip(['music', 'kernel', 'disk'], 0, '파일', '내용'),
      cards: [{ title: '앱에게 보이는 모습', cols: ['진짜', '보이는 것'], lines: marked([[['디스크', '파일과 폴더'], 1], [['CPU', '프로세스'], 1.6], [['메모리', '나만의 넓은 공간'], 2.2]]) }],
    },
    {
      kind: '개념', short: '두 가지 모드', title: 'CPU에는 권한이 둘 있습니다',
      body: ['앱은 <strong>사용자 모드</strong>에서 돕니다. 여기서는 하드웨어를 만지거나 남의 메모리를 볼 수 없습니다. 하려고 하면 CPU가 막고 커널에 알립니다.', '커널은 <strong>커널 모드</strong>에서 돌며 모두 할 수 있습니다. 이 벽은 소프트웨어의 약속이 아니라 CPU가 지켜 줍니다.'],
      ...CALL, zones: [mode('사용자 모드', 0), { label: '커널 모드', at: [-95, -375, 95, -185] }], packets: [ask('music', 'kernel', 0.2, '부탁'), ask('kernel', 'disk', 1.4, '읽기')],
      cards: [{ title: '누가 할 수 있나', cols: ['하는 일', '앱', '커널'], lines: marked([[['계산하기', '됨', '됨'], 0.4, '', ''], [['디스크에 직접 쓰기', '안 됨', '됨'], 1.2, '', 'checking'], [['남의 메모리 보기', '안 됨', '됨'], 1.8, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '시스템 콜', title: '정해진 창구로만 부탁합니다',
      body: ['앱이 커널에 부탁하는 창구가 <strong>시스템 콜</strong>입니다. <code>read</code>, <code>write</code>, <code>open</code>처럼 이름이 정해져 있습니다.', '부르면 CPU가 커널 모드로 바뀌고, 커널은 <strong>해도 되는 부탁인지</strong> 살핀 뒤 일하고 돌아옵니다. 이 오가는 일이 그냥 함수보다 느려서 앱은 한 번에 많이 부탁하려 합니다.'],
      ...CALL, packets: trip(['music', 'kernel', 'disk'], 0, 'read', '내용'), code: 'n = read(fd, buf, 4096);',
      cards: [{ title: '한 번의 시스템 콜', cols: ['순서', '모드'], lines: timeline([[['앱이 read를 부름', '사용자'], 0], [['권한을 살핌', '커널'], 1], [['디스크에서 읽음', '커널'], 2.2], [['내용을 들고 돌아옴', '사용자'], 4.8]]) }],
    },
    {
      kind: '개념', short: '인터럽트', title: '장치가 먼저 커널을 부릅니다',
      body: ['키보드가 눌렸는지 계속 물어보면 CPU를 낭비합니다. 대신 장치가 일이 생겼을 때 <strong>신호</strong>를 보냅니다. 이것이 <strong>인터럽트</strong>입니다.', 'CPU는 하던 일을 잠깐 멈추고 커널의 정해진 코드로 갔다가, 끝나면 하던 자리로 돌아옵니다.'],
      ...CALL, packets: [ask('disk', 'kernel', 0.6, '다 읽음'), answer('kernel', 'music', 2, '내용')], notes: [{ on: 'kernel', at: 1.6, until: 2.2, text: '처리 중' }],
      cards: [{ title: 'CPU가 하는 일', lines: timeline([['브라우저 계산', 0, '하던 일', ''], ['인터럽트 처리', 1.6, '끼어듦', 'checking'], ['브라우저 계산', 2.6, '이어서']]) }],
    },
    {
      kind: '개념', short: '구성', title: '커널만으로는 쓸 수 없습니다',
      body: ['커널 위에는 시스템 콜을 쓰기 쉽게 감싼 <strong>라이브러리</strong>, 명령을 받는 <strong>셸</strong>, 창을 그리는 프로그램이 있습니다. 우리가 보는 화면은 대부분 이쪽입니다.', '리눅스는 정확히는 커널의 이름입니다. 우분투나 안드로이드는 같은 리눅스 커널 위에 서로 다른 것을 얹었습니다.'],
      things: {}, trays: [stack('층', [0, 0], [['하드웨어', 'HW', 0], ['커널', '커널', 0.5], ['라이브러리', '도구', 1], ['앱', '앱', 1.5]].map(([n, tile, at]) => ({ cells: [n], tile, at, state: n === '커널' ? 'new' : '' })))],
      cards: [{ title: '아래에서 위로', cols: ['층', '예'], lines: timeline([[['하드웨어', 'CPU, 메모리, 디스크'], 0, '', ''], [['커널', '리눅스'], 0.5], [['라이브러리와 셸', 'glibc, bash'], 1, '', ''], [['앱', '브라우저'], 1.5, '', '']]) }],
    },
    {
      kind: '요약', short: '정리', title: '나눠 주고, 지키고, 쉽게 보여 줍니다',
      body: ['<dl class="terms"><dt>커널</dt><dd>자원을 관리하는 운영체제의 핵심</dd><dt>사용자 모드</dt><dd>앱이 도는, 할 수 있는 일이 좁은 상태</dd><dt>시스템 콜</dt><dd>앱이 커널에 부탁하는 창구</dd><dt>인터럽트</dt><dd>장치가 CPU를 부르는 신호</dd></dl>', '앱을 켜면 커널은 무엇을 만들까요? 다음은 프로세스입니다.'],
      ...CALL, packets: trip(['music', 'kernel', 'disk'], 0, 'read', '내용'),
    },
  ],
};
