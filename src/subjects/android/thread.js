import { answer, ask } from '../../story.js';
import { row, timeline } from '../kit.js';
import { legend } from './kit.js';

const JOBS = [['1. 터치', '짧음'], ['2. 그리기', '짧음'], ['3. 터치', '짧음'], ['4. 그리기', '짧음']];
// late: 이 번호부터는 늦게 처리된 일감
const turn = (starts, end, late = 9) => starts.map((at, i) => ({ cells: [i + 1], then: [{ at, state: 'checking' }, { at: starts[i + 1] ?? end, state: i < late ? 'new' : 'bad' }] }));
const doing = (rows, starts, end, late = 9) => rows.map((cells, i) => ({ cells, then: [{ at: starts[i], state: 'checking', note: '하는 중' }, { at: starts[i + 1] ?? end, state: i < late ? 'new' : 'bad', note: i < late ? '끝' : '늦음' }] }));
const FAST = [0.4, 1.1, 1.8, 2.5];
const SLOW = [0.4, 1, 4.4, 5];
const WORK = { things: { photos: [0, 0], server: [0, -290] }, links: [['photos', 'server']], labels: { server: '작업 스레드' } };

export const thread = {
  id: 'thread',
  title: '메인 스레드 하나로',
  summary: '메인 스레드, 메시지 큐와 Looper, 작업 스레드, ANR, 코루틴',
  legend: { ...legend, ask: '일감', answer: '결과' },
  steps: [
    {
      kind: '개념', short: '메인 스레드', title: '화면 일은 한 일꾼이 맡습니다',
      body: ['스레드는 앱 안에서 일을 하나씩 차례로 하는 일꾼입니다. 앱이 켜지면 스레드가 하나 생깁니다. 터치를 받고, 생명주기 함수를 부르고, 화면을 그리는 일을 모두 이 <strong>메인 스레드</strong>가 합니다.', '여럿이 동시에 화면을 고치면 순서가 엉킵니다. 그래서 화면은 한 스레드만 만지기로 정했습니다.'],
      ...row('minji', 'photos'), labels: { minji: '사용자' }, packets: [ask('minji', 'photos', 0, '터치'), answer('photos', 'minji', 1.5, '화면')],
      cards: [{ title: '메인 스레드가 하는 일', lines: timeline([['터치 받기', 1], ['생명주기 함수 부르기', 1.4], ['화면 그리기', 1.8]]) }],
    },
    {
      kind: '개념', short: '메시지 큐', title: '할 일은 줄을 섭니다',
      body: ['메인 스레드가 할 일감은 <strong>메시지 큐</strong>라는 줄에 차례로 들어갑니다. 일감을 꺼내는 일은 <strong>Looper</strong>가 맡습니다. 맨 앞의 일감을 꺼내 메인 스레드에서 끝까지 하고, 그다음 일감을 꺼내기를 앱이 끝날 때까지 되풀이합니다.', '일은 한 번에 하나씩 하고, 하던 일 중간에 다른 일감이 끼어들지 못합니다. 일감이 모두 짧으면 줄은 금방 줄어듭니다.'],
      things: {}, trays: [{ label: '메시지 큐', at: [0, 0], lines: turn(FAST, 3.2) }],
      cards: [{ title: 'Looper가 꺼낸 일', cols: ['일감', '걸리는 시간'], lines: doing(JOBS, FAST, 3.2) }],
    },
    {
      kind: '문제', short: '긴 일 하나', title: '하나가 길면 모두 기다립니다',
      body: ['이번에는 줄의 두 번째에 3초 걸리는 “사진 내려받기”가 들어왔습니다. 이 일이 끝날 때까지 그 뒤의 터치와 그리기는 <strong>줄에서 기다립니다</strong>.', '사용자가 보기에는 눌러도 반응이 없는 멈춘 앱입니다. 앱은 열심히 일하는 중이지만 화면을 그릴 틈이 없습니다.'],
      things: {}, trays: [{ label: '메시지 큐', at: [0, 0], lines: turn(SLOW, 5.6, 2) }],
      cards: [{ title: 'Looper가 꺼낸 일', cols: ['일감', '걸리는 시간'], lines: doing([JOBS[0], ['2. 내려받기', '3초'], ...JOBS.slice(2)], SLOW, 5.6, 2) }],
    },
    {
      kind: '해결', short: '작업 스레드', title: '긴 일은 다른 일꾼에게 맡깁니다',
      body: ['네트워크, 파일, 큰 계산은 오래 걸리는 일만 맡는 다른 스레드, 곧 <strong>작업 스레드</strong>에 넘깁니다. 메인 스레드는 맡기자마자 다음 일로 넘어가 터치에 계속 답합니다.', '일이 끝나면 작업 스레드가 결과를 메인 스레드의 메시지 큐에 넣습니다. 화면을 고치는 것은 여전히 메인 스레드입니다.'],
      ...WORK, packets: [ask('photos', 'server', 0.2, '내려받기'), answer('server', 'photos', 3.6, '사진')], notes: [{ on: 'server', at: 1.3, until: 3.5, text: '내려받는 중' }],
      cards: [{ title: '메인 스레드가 한 일', lines: timeline([['내려받기 맡기기', 0.2], ['터치에 답하기', 1.6], ['화면 그리기', 2.4], ['받은 사진 보여 주기', 4.8]]) }],
    },
    {
      kind: '개념', short: 'ANR', title: '너무 오래 멈추면 시스템이 묻습니다',
      body: ['터치에 <strong>5초</strong> 안에 답하지 못하면 시스템은 앱이 응답하지 않는다고 봅니다. 이것이 <strong>ANR</strong>(Application Not Responding)입니다.', '보고 있는 앱이라면 계속 기다릴지 닫을지 묻는 창이 뜹니다. 5초는 마지막 한계일 뿐, 사람은 0.1~0.2초만 늦어도 느리다고 느낍니다.'],
      ...row('minji', 'sysserver', 'photos'), labels: { minji: '사용자' }, packets: [ask('minji', 'sysserver', 0, '터치'), ask('sysserver', 'photos', 1.2, '터치'), ask('sysserver', 'minji', 4.2, '닫을까요?')], notes: [{ on: 'photos', at: 2.3, text: '답이 없음', tone: 'bad' }],
      cards: [{ title: '터치를 전한 뒤', cols: ['지난 시간', '시스템'], lines: timeline([[['0초', '앱에 전함'], 2.2, '', ''], [['5초', 'ANR로 판단'], 4.2, '', 'bad']]) }],
    },
    {
      kind: '개념', short: '코루틴', title: '기다리는 동안 자리를 비켜 줍니다',
      body: ['스레드를 직접 다루면 결과를 돌려받는 코드가 복잡해집니다. 코틀린의 <strong>코루틴</strong>은 위에서 아래로 읽히는 코드로, 긴 일을 맡기고 결과를 받는 일을 합니다.', '사진을 가져오는 <code>load()</code>를 기다리는 동안 코루틴은 <strong>잠시 멈추고</strong>, 메인 스레드는 다른 일을 합니다. 사진이 오면 멈춘 곳부터 이어서 <code>show()</code>로 보여 줍니다. 화면을 완전히 닫으면 하던 일도 함께 취소됩니다.'],
      ...WORK, packets: [ask('photos', 'server', 0.2, 'load()'), answer('server', 'photos', 2.6, '사진')], code: 'viewModelScope.launch {\n  val photo = repo.load(3)\n  show(photo)\n}',
      cards: [{ title: '코루틴이 하는 일', lines: timeline([['load()를 맡김', 0.2], ['멈추고 기다림', 1.2, '메인 스레드는 다른 일', 'checking'], ['이어서 show() 실행', 3.6]]) }],
    },
    {
      kind: '요약', short: '정리', title: '메인 스레드를 비워 두세요',
      body: ['<dl class="terms"><dt>메인 스레드</dt><dd>화면과 터치를 맡은 스레드</dd><dt>Looper와 메시지 큐</dt><dd>일감을 하나씩 꺼내 처리합니다</dd><dt>작업 스레드</dt><dd>오래 걸리는 일을 맡습니다</dd><dt>ANR</dt><dd>5초 동안 터치에 답하지 못한 상태</dd><dt>코루틴</dt><dd>기다리는 동안 스레드를 비워 줍니다</dd></dl>', '그런데 화면을 그리는 일에는 5초보다 훨씬 빡빡한 마감이 있습니다.'],
      ...WORK, packets: [ask('photos', 'server', 0, '긴 일'), answer('server', 'photos', 2, '결과')],
    },
  ],
};
