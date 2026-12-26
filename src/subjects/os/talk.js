import { ask } from '../../story.js';
import { marked, row, still, timeline } from '../kit.js';
import { CALL, data, legend, MEMORY, TWO } from './kit.js';

const PIPE = { ...TWO, labels: { music: 'cat', browser: 'sort' } };

export const talk = {
  id: 'talk',
  title: '프로세스끼리 이야기하기',
  summary: '표준 입출력, 파이프, 시그널, 공유 메모리, 소켓 고르기',
  legend,
  steps: [
    {
      kind: '문제', short: '높은 울타리', title: '옆 프로세스에 값을 줄 수 없습니다',
      body: ['프로세스의 메모리는 서로 막혀 있습니다. 음악 앱이 “노래 제목은 1000번지에 있어”라고 알려 줘도, 브라우저의 1000번지는 <strong>전혀 다른 자리</strong>입니다.', '그래서 커널이 놓아 주는 길로만 주고받습니다. 이것을 <strong>프로세스 간 통신</strong>(IPC)이라고 합니다.'],
      ...TWO, packets: [ask('music', 'kernel', 0.2, '1000번지'), ask('kernel', 'browser', 1.4, '1000번지')],
      cards: [{ title: '1000번지의 내용', cols: ['앱', '보이는 것'], lines: timeline([[['음악 앱', '노래 제목'], 0.2, '', ''], [['브라우저', '다른 값'], 2.4, '통하지 않음', 'bad']]) }],
    },
    {
      kind: '개념', short: '세 개의 길', title: '모두 세 길을 갖고 태어납니다',
      body: ['프로세스는 보통 글이 드나드는 길 셋을 열어 둔 채 시작합니다. 길마다 파일 디스크립터 번호가 있습니다. 0번은 글을 받는 <strong>표준 입력</strong>, 1번은 결과를 내보내는 <strong>표준 출력</strong>, 2번은 문제를 알리는 <strong>표준 오류</strong>입니다.', '프로그램은 1번에 쓸 뿐, 1번이 화면에 이어졌는지 파일에 이어졌는지 모릅니다. 명령에 <code>&gt;</code>를 쓰면 셸이 1번을 화면 대신 파일에 이어 줍니다. <code>ls &gt; 목록.txt</code>라고 치면 파일 목록이 화면 대신 <code>목록.txt</code>에 적힙니다.'],
      ...CALL, labels: { music: 'ls', disk: '목록.txt' }, packets: [data('music', 'kernel', 0.2, '1번에 쓰기'), data('kernel', 'disk', 1.4, '글자')], code: 'ls > 목록.txt',
      cards: [{ title: 'ls의 번호표', cols: ['번호', '이어진 곳'], lines: [{ cells: ['0', '키보드'] }, { cells: ['1', '목록.txt'], then: [{ at: 0.2, state: 'new', note: '화면에서 바뀜' }] }, { cells: ['2', '화면'] }] }],
    },
    {
      kind: '개념', short: '파이프', title: '한쪽의 출력이 다른 쪽의 입력으로',
      body: ['<strong>파이프</strong>는 커널 안의 작은 통입니다. 앞 프로그램이 쓰면 뒤 프로그램이 <strong>쓴 순서대로</strong> 읽습니다. 한 방향으로만 흐릅니다.', '비어 있으면 읽는 쪽이, 가득 차면 쓰는 쪽이 저절로 기다립니다. 그래서 속도가 달라도 넘치지 않습니다. 그림에서는 파일 내용을 내보내는 <code>cat</code>이 “나, 가”를 쓰고, 순서대로 정렬하는 <code>sort</code>가 이것을 읽어 “가, 나”로 내보냅니다.'],
      ...PIPE, packets: [data('music', 'kernel', 0, '나'), data('music', 'kernel', 0.6, '가'), data('kernel', 'browser', 1.8, '나'), data('kernel', 'browser', 2.4, '가')], code: 'cat 이름.txt | sort',
      cards: [{ title: '파이프와 결과', cols: ['어디', '내용'], lines: timeline([[['cat이 쓴 뒤 파이프', '나, 가'], 1.6, '', ''], [['sort가 읽은 뒤 파이프', '비어 있음'], 3.4, '', ''], [['sort가 내보낸 것', '가, 나'], 3.8, '정렬됨']]) }],
    },
    {
      kind: '개념', short: '시그널', title: '짧은 신호로 알립니다',
      body: ['<strong>시그널</strong>은 “끝내 줘” 같은 정해진 알림입니다. 내용은 거의 담지 못합니다. Ctrl+C를 누르면 커널이 <code>SIGINT</code>를 보냅니다.', '그림에서는 셸이 커널에 부탁해 브라우저에 <code>SIGTERM</code>을 보냅니다. 받은 브라우저는 하던 일을 저장하고 끝낼 수 있습니다. 다만 <code>SIGKILL</code>을 보내면 앱이 정리할 틈도 없이 커널이 바로 끝냅니다.'],
      ...TWO, labels: { music: '셸' }, packets: [ask('music', 'kernel', 0, '끝내 줘'), ask('kernel', 'browser', 1.4, 'SIGTERM')], notes: [{ on: 'browser', at: 2.4, until: 3.8, text: '저장하는 중' }], off: { browser: 4 },
      cards: [{ title: '시그널', cols: ['이름', '뜻', '막을 수 있나'], lines: marked([[['SIGINT', '멈춰 줘 (Ctrl+C)', '예'], 0.4, '', ''], [['SIGTERM', '끝내 줘', '예'], 2.4], [['SIGKILL', '바로 끝냄', '아니요'], 4, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '공유 메모리', title: '같은 칸을 함께 봅니다',
      body: ['커널에 부탁해 두 프로세스의 페이지 테이블이 <strong>같은 메모리 칸</strong>을 가리키게 합니다. 한 번 이어 두면 커널을 거치지 않아 가장 빠릅니다.', '큰 이미지나 소리를 주고받을 때 좋습니다. 대신 스레드처럼 <strong>경쟁 상태</strong>가 생기니 잠금이 필요합니다.'],
      ...MEMORY, labels: { ram: '함께 쓰는 칸' }, packets: [data('music', 'ram', 0.2, '소리'), data('ram', 'browser', 1.6, '소리')],
      cards: [{ title: '복사한 횟수', cols: ['방법', '복사'], lines: timeline([[['파이프', '두 번 (넣고, 꺼내고)'], 0.6, '', ''], [['공유 메모리', '없음'], 2.6, '빠름']]) }],
    },
    {
      kind: '개념', short: '소켓', title: '다른 컴퓨터와도 같은 방법으로',
      body: ['<strong>소켓</strong>은 양쪽으로 주고받는 길입니다. 같은 컴퓨터든 멀리 있는 서버든 쓰는 방법이 거의 같습니다.', '소켓을 만들어도 파일을 열 때처럼 파일 디스크립터 번호를 받습니다. 그림에서는 4번입니다. 그래서 4번에 <code>write</code>하면 서버로 보내고, 4번을 <code>read</code>하면 서버의 답을 받습니다.'],
      ...row('browser', 'kernel', 'server'), packets: [data('browser', 'kernel', 0, '4번에 쓰기'), data('kernel', 'server', 1.2, '요청'), data('server', 'kernel', 2.6, '응답'), data('kernel', 'browser', 3.8, '4번 읽기')],
      cards: [{ title: '브라우저의 번호표', cols: ['번호', '이어진 곳'], lines: marked([[['3', '설정 파일'], 0, '', ''], [['4', '서버로 가는 소켓'], 1, '파일처럼 씀']]) }],
    },
    {
      kind: '개념', short: '고르기', title: '무엇을 주고받는지로 고릅니다',
      body: ['알리기만 하면 시그널, 한쪽으로 흐르면 파이프, 서로 이야기하면 소켓, 아주 크면 공유 메모리가 어울립니다.', '주고받는 형식까지 미리 정해 둔 도구도 많습니다. 리눅스 데스크톱의 D-Bus, 안드로이드의 Binder가 그렇습니다.'],
      ...TWO, packets: [data('music', 'kernel', 0.2), data('kernel', 'browser', 1.4)],
      cards: [{ title: '방법마다 다른 점', cols: ['방법', '방향', '어울리는 것'], lines: still(['시그널', '한쪽', '짧은 알림'], ['파이프', '한쪽', '이어지는 처리'], ['소켓', '양쪽', '서버와 앱'], ['공유 메모리', '양쪽', '큰 데이터']) }],
    },
    {
      kind: '요약', short: '정리', title: '커널이 놓아 준 길로 이야기합니다',
      body: ['<dl class="terms"><dt>파이프</dt><dd>쓴 순서대로 한 방향으로 흐릅니다</dd><dt>시그널</dt><dd>정해진 짧은 알림</dd><dt>공유 메모리</dt><dd>같은 칸을 함께 봅니다. 잠금이 필요합니다</dd><dt>소켓</dt><dd>먼 컴퓨터와도 양쪽으로 주고받습니다</dd></dl>', '상대가 답할 때까지는 기다려야 합니다. 마지막 레슨은 잘 기다리는 방법입니다.'],
      ...PIPE, packets: [data('music', 'kernel', 0, '나'), data('kernel', 'browser', 1.4, '나')],
    },
  ],
};
