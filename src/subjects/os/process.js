import { answer, ask } from '../../story.js';
import { row, timeline } from '../kit.js';
import { cells, data, legend, TURNS, TWO } from './kit.js';

const START = row('disk', 'kernel', 'ram');
const BOOKS = { labels: { music: '음악 앱의 장부', browser: '브라우저의 장부' } };

export const process = {
  id: 'process',
  title: '실행 중인 프로그램, 프로세스',
  summary: '프로그램과 프로세스, 메모리 구역, 상태, fork와 exec, 문맥 교환',
  legend,
  steps: [
    {
      kind: '개념', short: '프로세스', title: '파일이 깨어나 프로세스가 됩니다',
      body: ['<strong>프로그램</strong>은 디스크에 잠든 파일입니다. 실행하면 커널이 메모리에 자리를 만들고 그 파일의 코드를 연결합니다. 이렇게 실행 중인 프로그램이 <strong>프로세스</strong>입니다.', '요리로 치면 프로그램은 요리책이고 프로세스는 지금 하는 요리입니다. 같은 책으로 두 요리를 함께 할 수도 있습니다. 음악 앱을 두 번 실행하면 프로세스도 둘이 되고, 커널은 412번, 413번처럼 서로 다른 번호를 붙입니다.'],
      ...START, packets: [data('disk', 'kernel', 0.2, '코드'), data('kernel', 'ram', 1.4, '코드')],
      cards: [{ title: '프로세스 목록', cols: ['번호', '프로그램'], lines: timeline([[['412', '음악 앱'], 2.4, '생김'], [['413', '음악 앱'], 3.2, '하나 더']]) }],
    },
    {
      kind: '개념', short: '메모리 구역', title: '프로세스의 메모리는 네 구역',
      body: ['<strong>코드</strong>에는 CPU가 실행할 명령이, <strong>데이터</strong>에는 프로그램 어디서나 쓰는 값(전역 변수)이 있습니다. <strong>힙</strong>은 실행 중에 필요한 만큼 빌려 쓰는 곳입니다. 노래 목록처럼 얼마나 커질지 미리 알 수 없는 것을 둡니다.', '<strong>스택</strong>은 함수가 잠깐 쓰는 값(지역 변수)을 두는 곳입니다. 함수를 부를 때마다 쌓이고, 함수가 끝나면 저절로 치워집니다. 보통 힙은 위로, 스택은 아래로, 둘 사이의 빈 곳을 향해 커집니다.'],
      things: {}, trays: [cells('메모리', [['코드', 0.2, ''], ['데이터', 0.6, ''], ['힙', 1], ['스택', 1.4, 'checking']], { stack: true })],
      cards: [{ title: '무엇이 들어 있나', cols: ['구역', '예'], lines: timeline([[['코드', '실행할 명령'], 0.2, '', ''], [['데이터', '전역 변수'], 0.6, '', ''], [['힙', '재생 목록'], 1, '빌려 씀'], [['스택', '함수의 지역 변수'], 1.4, '쌓였다 치움', 'checking']]) }],
    },
    {
      kind: '개념', short: '장부', title: '커널은 프로세스마다 장부를 둡니다',
      body: ['커널은 프로세스마다 번호(<strong>PID</strong>), 상태, 메모리 위치, 열어 둔 파일, 다음에 실행할 명령의 주소를 적어 둡니다. 열어 둔 파일은 번호로 적습니다. 음악 앱이 파일을 하나 더 열면 3번이 늘어납니다.', '이 장부가 <strong>PCB</strong>(프로세스 제어 블록)입니다. 어디까지 했는지 적혀 있으니, 프로세스를 멈췄다가 다시 이어 갈 수 있습니다.'],
      ...TWO, packets: [ask('music', 'kernel', 0.2, '파일 열기')],
      cards: [{ title: '음악 앱(412번)의 장부', cols: ['항목', '값 (예)'], lines: [{ cells: ['PID', '412'] }, { cells: ['상태', '실행 중'] }, { cells: ['열린 파일', '0, 1, 2'], then: [{ at: 1.2, state: 'new', cells: ['열린 파일', '0, 1, 2, 3'], note: '3번 추가' }] }, { cells: ['다음 명령의 주소', '0x4a10'] }] }],
    },
    {
      kind: '개념', short: '상태', title: '늘 실행 중인 것은 아닙니다',
      body: ['CPU를 쓰고 있으면 <strong>실행</strong>, 차례를 기다리면 <strong>준비</strong>, 디스크나 입력을 기다리면 <strong>대기</strong>입니다.', '대기가 끝나면 바로 실행되지 않고 준비로 돌아가 줄을 섭니다. 컴퓨터의 프로세스는 대부분 대기 상태입니다.'],
      things: {}, trays: [{ label: '상태', at: [0, 0], lines: [
        { cells: ['준비'], then: [{ at: 0, state: 'checking' }, { at: 1, state: '' }, { at: 3, state: 'checking' }, { at: 4, state: '' }] },
        { cells: ['실행'], then: [{ at: 1, state: 'new' }, { at: 2, state: '' }, { at: 4, state: 'new' }] },
        { cells: ['대기'], then: [{ at: 2, state: 'checking' }, { at: 3, state: '' }] },
      ] }],
      cards: [{ title: '음악 앱의 상태', cols: ['상태', '까닭'], lines: timeline([[['준비', '차례를 기다림'], 0, '', ''], [['실행', '차례가 옴'], 1, '', ''], [['대기', '디스크를 기다림'], 2, '', ''], [['준비', '다 읽음'], 3, '', ''], [['실행', '다시 차례가 옴'], 4, '지금']]) }],
    },
    {
      kind: '개념', short: 'fork와 exec', title: '복사한 다음 다른 프로그램이 됩니다',
      body: ['리눅스에서는 이미 있는 프로세스를 <strong>복사</strong>해서 새 프로세스를 만듭니다(<code>fork</code>). 원래 프로세스를 부모, 복사된 프로세스를 자식이라고 합니다. 자식의 변수를 바꿔도 부모의 것은 그대로입니다.', '그다음 자식은 <code>exec</code>로 자기 내용을 <strong>다른 프로그램으로 바꿉니다</strong>. 셸에 파일 목록을 보는 명령 <code>ls</code>를 치면, 셸이 자기를 복사하고 그 복사본이 ls로 바뀝니다.'],
      ...TWO, labels: { music: '셸', browser: '자식' }, packets: [ask('music', 'kernel', 0, 'fork'), data('kernel', 'browser', 1.4, '복사'), ask('browser', 'kernel', 2.8, 'exec')],
      code: 'if (fork() == 0)\n  execlp("ls", "ls", NULL);\nwait(NULL);',
      cards: [{ title: '프로세스 목록', cols: ['번호', '프로그램'], lines: [{ cells: ['500', '셸'] }, { cells: ['501', '셸'], at: 2.4, state: 'checking', note: '복사됨', then: [{ at: 3.8, state: 'new', cells: ['501', 'ls'], note: 'ls로 바뀜' }] }] }],
    },
    {
      kind: '개념', short: '끝나기', title: '끝난 뒤에 결과를 남깁니다',
      body: ['프로세스는 끝나며 <strong>종료 코드</strong>를 남깁니다. 0이면 잘 끝났다는 뜻입니다. 부모는 <code>wait</code>로 이 값을 받아 갑니다.', '부모가 받아 가기 전까지는 끝난 프로세스의 번호와 종료 코드가 커널에 남습니다. 이렇게 끝났지만 기록이 남은 프로세스를 <strong>좀비</strong>라고 합니다. 부모가 먼저 끝나면 보통 컴퓨터가 켜질 때 처음 생긴 1번 프로세스가 대신 받아 줍니다.'],
      ...TWO, labels: { music: '셸', browser: 'ls' }, packets: [ask('browser', 'kernel', 0.2, '종료 코드 0'), ask('music', 'kernel', 2.2, 'wait'), answer('kernel', 'music', 3.4, '종료 코드 0')], off: { browser: 1.4 },
      cards: [{ title: '프로세스 목록', cols: ['번호와 이름', '상태'], lines: [{ cells: ['500 셸', '실행 중'] }, { cells: ['501 ls', '실행 중'], then: [{ at: 1.4, state: 'passed', cells: ['501 ls', '좀비'], note: '결과만 남음' }, { at: 4.4, state: 'lost', cells: ['501 ls', '사라짐'], note: '셸이 받아 감' }] }] }],
    },
    {
      kind: '개념', short: '문맥 교환', title: '하던 자리를 적어 두고 바꿉니다',
      body: ['<strong>레지스터</strong>는 CPU가 지금 쓰는 값을 두는 작은 칸입니다. CPU가 음악 앱에서 브라우저로 옮겨 갈 때, 커널은 레지스터에 있던 음악 앱의 값을 음악 앱의 장부에 적습니다. 그리고 브라우저의 장부에 적어 둔 값을 레지스터에 넣습니다. 이것이 <strong>문맥 교환</strong>입니다.', '바꾸는 동안 이 CPU에서는 아무 앱도 일하지 못합니다. 자주 쓰는 데이터를 CPU 가까이 담아 두는 캐시도 브라우저의 것으로 새로 채워야 합니다. 그래서 너무 자주 바꾸면 손해입니다.'],
      ...TURNS, ...BOOKS, packets: [data('cpu', 'music', 0.4, '적어 두기'), data('browser', 'cpu', 1.8, '꺼내기')],
      cards: [{ title: 'CPU가 하는 일', lines: timeline([['음악 앱 실행', 0, '', 'passed'], ['음악 앱의 값 적기', 1.4, '교환', 'checking'], ['브라우저의 값 꺼내기', 2.8, '교환', 'checking'], ['브라우저 실행', 3.2, '이어서']]) }],
    },
    {
      kind: '개념', short: '울타리', title: '하나가 멈춰도 나머지는 삽니다',
      body: ['프로세스마다 울타리가 있는 것처럼, 서로의 메모리를 볼 수 없습니다. 음악 앱이 잘못된 주소를 건드리면 커널은 <strong>그 프로세스만</strong> 끝냅니다.', '브라우저가 탭을 여러 프로세스로 나누는 것도 이 때문입니다. 탭 하나가 죽어도 다른 탭은 그대로입니다.'],
      ...TWO, packets: [ask('music', 'kernel', 0.2, '잘못된 주소'), ask('browser', 'kernel', 2.2, 'read'), answer('kernel', 'browser', 3.4, '내용')], off: { music: 1.6 },
      cards: [{ title: '프로세스 목록', cols: ['프로그램', '상태'], lines: [{ cells: ['음악 앱', '실행 중'], then: [{ at: 1.6, state: 'bad', cells: ['음악 앱', '끝냄'], note: '잘못된 주소' }] }, { cells: ['브라우저', '실행 중'], then: [{ at: 4.4, state: 'new', note: '그대로' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '저마다 울타리를 가진 실행 단위',
      body: ['<dl class="terms"><dt>프로세스</dt><dd>메모리와 장부를 가진, 실행 중인 프로그램</dd><dt>상태</dt><dd>준비, 실행, 대기를 오갑니다</dd><dt>fork와 exec</dt><dd>복사한 다음 다른 프로그램으로 바꿉니다</dd><dt>문맥 교환</dt><dd>하던 프로세스의 값을 장부에 적고 다음 프로세스의 값을 꺼냅니다</dd></dl>', '울타리는 든든하지만 함께 일하기에는 불편합니다. 한 울타리 안에 일꾼을 여럿 두면 어떨까요?'],
      ...TURNS, ...BOOKS, packets: [data('cpu', 'music', 0.4), data('browser', 'cpu', 1.8)],
    },
  ],
};
