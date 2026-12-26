import { ask } from '../../story.js';
import { still, timeline } from '../kit.js';
import { cells, data, legend, MEMORY, run } from './kit.js';

const COUNT = { ...MEMORY, labels: { music: '스레드 1', browser: '스레드 2', ram: '재생 횟수' } };
const DEAD = { things: { music: [0, 0], disk: [-290, 0], ram: [0, -290], browser: [-290, -290] }, links: [['music', 'disk'], ['music', 'ram'], ['disk', 'browser'], ['ram', 'browser']], labels: { music: '스레드 1', browser: '스레드 2', disk: '잠금 A', ram: '잠금 B' } };

export const thread = {
  id: 'thread',
  title: '한 프로세스 안의 여러 일꾼',
  summary: '스레드, 동시성과 병렬성, 경쟁 상태, 뮤텍스와 세마포어, 교착 상태',
  legend,
  steps: [
    {
      kind: '문제', short: '일꾼이 하나', title: '노래를 받는 동안 화면이 멈춥니다',
      body: ['음악 앱이 노래를 내려받고 있습니다. 앱 안에 일꾼이 하나뿐인 것처럼 한 번에 한 가지 일만 하니, 다 받을 때까지 <strong>버튼을 눌러도 답이 없습니다</strong>.', '프로세스를 하나 더 만들 수도 있지만, 프로세스끼리는 서로의 메모리를 볼 수 없어 재생 목록을 함께 쓰기가 번거롭습니다.'],
      things: {}, trays: [cells('일꾼 하나', [['받기', 0.2, 'checking'], ['받기', 0.8, 'checking'], ['받기', 1.4, 'checking'], ['버튼', 2, 'bad']])],
      cards: [{ title: '버튼을 누른 뒤', cols: ['하는 일', '시간 (예)'], lines: timeline([[['노래 받기', '3초 걸림'], 0.2, '', 'checking'], [['버튼 처리', '3초 뒤에 시작'], 2, '늦음', 'bad']]) }],
    },
    {
      kind: '해결', short: '스레드', title: '같은 울타리 안에 일꾼을 늘립니다',
      body: ['<strong>스레드</strong>는 프로세스 안에서 코드를 차례로 실행하는 흐름입니다. 앞에서 말한 일꾼 하나가 스레드 하나입니다. 이제 하나는 노래를 받고, 하나는 버튼에 답합니다.', '스레드를 만드는 데는 프로세스를 만들 때보다 시간과 메모리가 덜 듭니다. 한 프로세스의 스레드끼리는 같은 메모리를 바로 함께 씁니다.'],
      things: {}, trays: [{ ...cells('스레드 1', [['받기', 0.2, 'checking'], ['받기', 0.8, 'checking'], ['받기', 1.4, 'checking']]), at: [0, 0], back: true }, { ...cells('스레드 2', [['버튼', 0.6]]), at: [0, 190] }],
      cards: [{ title: '버튼을 누른 뒤', cols: ['하는 일', '시간 (예)'], lines: timeline([[['노래 받기', '3초 걸림'], 0.2, '', 'checking'], [['버튼 처리', '바로 시작'], 0.6, '안 기다림']]) }],
    },
    {
      kind: '개념', short: '함께 쓰는 것', title: '힙은 함께, 스택은 따로',
      body: ['같은 프로세스의 스레드는 코드, 데이터, 힙, 열어 둔 파일을 <strong>함께</strong> 씁니다. 스택과 레지스터만 <strong>저마다</strong> 갖습니다.', '그래서 편하지만 위험합니다. 스레드 하나가 메모리를 망가뜨리면 프로세스 전체가 끝납니다.'],
      ...COUNT, labels: { ...COUNT.labels, ram: '힙' }, packets: [data('music', 'ram', 0.2, '쓰기'), data('ram', 'browser', 1.6, '읽기')],
      cards: [{ title: '무엇을 함께 쓰나', cols: ['', '스레드끼리', '프로세스끼리'], lines: still(['코드, 힙', '함께', '따로'], ['열린 파일', '함께', '따로'], ['스택', '따로', '따로']) }],
    },
    {
      kind: '개념', short: '동시와 병렬', title: '번갈아 하기와 정말 함께 하기',
      body: ['코어는 CPU 안에서 명령을 실행하는 부분입니다. 코어가 하나면 일 A와 B를 빠르게 번갈아 해서 함께 하는 것처럼 보입니다. 이것이 <strong>동시성</strong>입니다. 그림의 한 칸은 똑같은 길이의 짧은 시간입니다.', '코어가 여럿이면 같은 순간에 A와 B를 정말 함께 실행합니다. 이것이 <strong>병렬성</strong>입니다. 나눌 수 없는 일은 코어를 늘려도 빨라지지 않습니다.'],
      things: {}, trays: [{ ...run('코어 1개', 'ABABAB'), back: true }, { ...run('코어 1', 'AAA'), at: [0, 190] }, { ...run('코어 2', 'BBB'), at: [0, 380] }],
      cards: [{ title: '일 A와 B를 마친 때', cols: ['', '둘 다 끝난 때'], lines: timeline([[['코어 2개', '3번째 칸'], 1.5, '함께'], [['코어 1개', '6번째 칸'], 2.7, '번갈아', 'checking']]) }],
    },
    {
      kind: '문제', short: '경쟁 상태', title: '둘이 더했는데 하나만 늘었습니다',
      body: ['재생 횟수 7에 두 스레드가 1씩 더합니다. 더하기는 한 번처럼 보여도 <strong>읽고, 더하고, 쓰는</strong> 세 걸음입니다.', '둘 다 7을 읽었다면 둘 다 8을 씁니다. 끼어드는 순서에 따라 결과가 달라지는 이런 일을 <strong>경쟁 상태</strong>라고 합니다.'],
      ...COUNT, packets: [data('ram', 'music', 0, '7'), data('ram', 'browser', 0.4, '7'), data('music', 'ram', 1.8, '8'), data('browser', 'ram', 2.6, '8')],
      cards: [{ title: '재생 횟수 (9가 되어야 함)', cols: ['누가', '한 일', '값'], lines: timeline([[['스레드 1', '읽음', '7'], 1, '', ''], [['스레드 2', '읽음', '7'], 1.4, '', ''], [['스레드 1', '씀', '8'], 2.8, '', ''], [['스레드 2', '씀', '8'], 3.6, '한 번 덜 셈', 'bad']]) }],
    },
    {
      kind: '해결', short: '뮤텍스', title: '열쇠를 가진 하나만 들어갑니다',
      body: ['<strong>뮤텍스</strong>는 열쇠가 하나뿐인 잠금입니다. 스레드 1이 잠그고 읽고 쓰는 동안, 스레드 2는 기다립니다.', '함께 쓰는 값을 만지는 구간을 <strong>임계 구역</strong>이라고 합니다. 코드에서는 <code>lock</code>과 <code>unlock</code> 사이입니다. 이 구간이 길면 다른 스레드가 오래 기다리니 되도록 짧게 잡습니다.'],
      ...COUNT, packets: [data('ram', 'music', 0, '7'), data('music', 'ram', 1.4, '8'), data('ram', 'browser', 2.8, '8'), data('browser', 'ram', 4.2, '9')], code: 'pthread_mutex_lock(&lock);\ncount = count + 1;\npthread_mutex_unlock(&lock);',
      cards: [{ title: '재생 횟수 (9가 되어야 함)', cols: ['누가', '한 일', '값'], lines: timeline([[['스레드 1', '읽음', '7'], 1, '잠금', ''], [['스레드 1', '씀', '8'], 2.4, '잠금 풂', ''], [['스레드 2', '읽음', '8'], 3.8, '잠금', ''], [['스레드 2', '씀', '9'], 5.2, '맞음']]) }],
    },
    {
      kind: '개념', short: '세마포어', title: '정한 수만큼만 들여보냅니다',
      body: ['<strong>세마포어</strong>는 남은 자리의 수를 세는 도구입니다. 들어갈 때 하나 줄이고, 나올 때 하나 늘립니다. 남은 자리가 0이면 자리가 날 때까지 기다립니다.', '노래를 한 번에 셋까지만 내려받게 할 때 씁니다. 4번 노래는 1번 노래가 끝나 자리가 나야 시작합니다. 뮤텍스는 잠근 스레드만 풀 수 있지만, 세마포어는 다른 스레드가 자리를 돌려줘도 됩니다.'],
      things: {}, trays: [{ label: '내려받는 노래 (셋까지)', at: [0, 0], back: true, lines: ['1', '2', '3'].map((n, i) => ({ cells: [n], at: 0.2 + i * 0.4, state: '', ...(i === 0 ? { then: [{ at: 2.4, state: 'passed' }] } : {}) })).concat({ cells: ['4'], at: 2.8, state: 'new' }) }],
      cards: [{ title: '남은 자리', cols: ['노래', '남은 자리'], lines: timeline([[['1, 2, 3번 시작', '0'], 1, '', ''], [['4번이 옴', '0'], 1.6, '기다림', 'checking'], [['1번 끝남', '1'], 2.4, '', ''], [['4번 시작', '0'], 2.8, '들어감']]) }],
    },
    {
      kind: '문제', short: '교착 상태', title: '서로 상대가 쥔 잠금을 기다립니다',
      body: ['두 스레드는 모두 잠금 A와 잠금 B가 둘 다 있어야 일할 수 있습니다. 그런데 스레드 1은 A를 쥔 채 B를 기다리고, 스레드 2는 B를 쥔 채 A를 기다립니다. 아무도 먼저 놓지 않으니 <strong>영원히</strong> 멈춥니다. 이것이 <strong>교착 상태</strong>입니다.', '가장 쉬운 예방은 모두가 <strong>같은 순서</strong>로 잠그는 것입니다. 둘 다 A를 먼저 잠그고 그다음 B를 잠그면, 서로를 기다리는 일이 생기지 않습니다.'],
      ...DEAD, packets: [ask('music', 'disk', 0, '잠금'), ask('browser', 'ram', 0, '잠금'), { ...ask('music', 'ram', 1.6, '기다림'), stop: 0.6 }, { ...ask('browser', 'disk', 1.6, '기다림'), stop: 0.6 }],
      cards: [{ title: '스레드와 잠금', cols: ['', '쥔 잠금', '기다리는 잠금'], lines: [{ cells: ['스레드 1', 'A', ''], at: 1, state: '', then: [{ at: 2.4, state: 'bad', cells: ['스레드 1', 'A', 'B'], note: '멈춤' }] }, { cells: ['스레드 2', 'B', ''], at: 1, state: '', then: [{ at: 2.4, state: 'bad', cells: ['스레드 2', 'B', 'A'], note: '멈춤' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '함께 쓰는 만큼 지켜야 합니다',
      body: ['<dl class="terms"><dt>스레드</dt><dd>한 프로세스 안에서 메모리를 함께 쓰며 코드를 실행하는 흐름</dd><dt>경쟁 상태</dt><dd>끼어드는 순서에 따라 결과가 달라지는 일</dd><dt>뮤텍스와 세마포어</dt><dd>뮤텍스는 스레드를 하나만, 세마포어는 정한 수만 들여보냅니다</dd><dt>교착 상태</dt><dd>서로 기다리며 영원히 멈춘 상태</dd></dl>', '일꾼은 많고 CPU는 적습니다. 누구부터 시킬지는 누가 정할까요?'],
      ...COUNT, packets: [data('ram', 'music', 0, '7'), data('music', 'ram', 1.4, '8'), data('ram', 'browser', 2.8, '8'), data('browser', 'ram', 4.2, '9')],
    },
  ],
};
