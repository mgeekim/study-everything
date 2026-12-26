import { answer, ask } from '../../story.js';
import { data, legend, PARTS, row, still, timeline } from './kit.js';

const PAIR = { ...row('screen', 'registry'), labels: { registry: '저장소' } };
const HOLD = { ...row('screen', 'controller'), labels: { controller: 'ViewModel' } };
const SEARCH = { ...row('controller', 'server'), labels: { controller: 'ViewModel' } };

export const flow = {
  id: 'flow',
  title: '계속 바뀌는 값 받기',
  summary: 'Flow와 StateFlow, 맡긴 일의 수명, 보일 때만 받기, 빠른 입력, 다시 시도',
  legend,
  steps: [
    {
      kind: '문제', short: '한 번만 묻기', title: '답은 물어본 때의 값입니다',
      body: ['화면이 “재고가 몇 권인가요?”라고 물어 3권이라는 답을 받았습니다. 잠시 뒤 누군가 한 권을 사서 저장소의 재고가 2권으로 바뀌었습니다.', '하지만 화면은 다시 묻지 않았으니 여전히 3권이라고 보여 줍니다. 몇 초마다 다시 물을 수도 있지만, 대부분은 바뀐 것이 없어 헛걸음입니다.'],
      ...PAIR, packets: [ask('screen', 'registry', 0, '재고?'), answer('registry', 'screen', 1.4, '3권')], notes: [{ on: 'registry', at: 3, text: '2권이 됨' }],
      cards: [{ title: '재고', cols: ['어디', '값'], lines: [{ cells: ['저장소', '3권'], then: [{ at: 3, state: 'new', cells: ['저장소', '2권'], note: '바뀜' }] }, { cells: ['화면', '-'], then: [{ at: 2.4, state: 'new', cells: ['화면', '3권'] }, { at: 3.6, state: 'bad', cells: ['화면', '3권'], note: '옛 값' }] }] }],
    },
    {
      kind: '해결', short: 'Flow', title: '바뀔 때마다 보내 줍니다',
      body: ['<strong>Flow</strong>는 값이 하나가 아니라 <strong>차례로 여러 개</strong> 흘러오는 통로입니다. 신문을 구독하는 것과 비슷합니다. 한 번 신청해 두면 새 소식이 나올 때마다 옵니다.', '화면이 재고를 구독하면 지금 값인 3권을 받고, 값이 바뀌면 2권도 받습니다. 구독해서 받는 일을 코드에서는 <code>collect</code>라고 적습니다.'],
      ...PAIR, packets: [ask('screen', 'registry', 0, '구독'), data('registry', 'screen', 1.4, '3권'), data('registry', 'screen', 3.1, '2권')], notes: [{ on: 'registry', at: 3, text: '2권이 됨' }],
      cards: [{ title: '재고', cols: ['어디', '값'], lines: [{ cells: ['저장소', '3권'], then: [{ at: 3, state: 'new', cells: ['저장소', '2권'], note: '바뀜' }] }, { cells: ['화면', '-'], then: [{ at: 2.4, state: 'new', cells: ['화면', '3권'] }, { at: 4.1, state: 'new', cells: ['화면', '2권'], note: '따라 바뀜' }] }] }],
    },
    {
      kind: '개념', short: 'StateFlow', title: '늘 마지막 값을 들고 있습니다',
      body: ['폰을 돌리거나 앱 안의 다른 화면에 다녀오면 화면이 새로 만들어집니다. 새 화면이 다음 소식이 올 때까지 빈 채로 기다릴 수는 없습니다.', '<strong>StateFlow</strong>는 마지막 값 하나를 늘 들고 있는 Flow입니다. 누가 새로 구독하면 <strong>그 값부터 바로</strong> 줍니다. 그래서 ViewModel이 화면 상태를 화면에 전할 때 주로 씁니다.'],
      ...HOLD, packets: [data('controller', 'screen', 0, '2권'), ask('screen', 'controller', 3, '구독'), data('controller', 'screen', 4.1, '2권')], off: { screen: [1.4, 2.8] }, notes: [{ on: 'screen', at: 1.4, until: 2.8, text: '회전 중' }],
      cards: [{ title: '화면이 보여 주는 재고', cols: ['화면', '재고'], lines: [{ cells: ['처음 화면', '-'], then: [{ at: 1, state: 'new', cells: ['처음 화면', '2권'] }, { at: 1.4, state: 'lost', cells: ['처음 화면', '2권'], note: '사라짐' }] }, { cells: ['새 화면', '-'], at: 2.8, state: '', then: [{ at: 5.1, state: 'new', cells: ['새 화면', '2권'], note: '바로 받음' }] }] }],
    },
    {
      kind: '개념', short: '일의 수명', title: '화면을 떠나면 하던 일도 멈춥니다',
      body: ['책 표지 100장을 받는 중에 사용자가 뒤로 나갔습니다. 볼 사람이 없는데 계속 받으면 데이터와 배터리만 씁니다.', '그래서 일을 시작할 때 <strong>누구에게 딸린 일인지</strong> 정합니다. <code>viewModelScope</code>에서 시작한 일은 ViewModel에 딸린 일입니다. 사용자가 뒤로 나가 ViewModel이 치워지면 저절로 취소됩니다. 폰을 돌릴 때는 ViewModel이 남으니 일도 이어집니다. 주문 전송처럼 화면을 나가도 끝내야 하는 일은 여기에 두지 않고, 나중까지 일을 맡아 주는 도구인 WorkManager에 맡깁니다.'],
      ...SEARCH, packets: [ask('controller', 'server', 0, '표지 1'), answer('server', 'controller', 1.2), ask('controller', 'server', 2.4, '표지 2')], off: { controller: 3 }, notes: [{ on: 'controller', at: 3, text: '나감, 취소' }],
      code: 'viewModelScope.launch {\n  covers.value = repo.loadCovers()\n}',
      cards: [{ title: '표지를 받던 중에', cols: ['일어난 일', '표지 받기'], lines: still(['폰을 돌림', '이어진다'], ['뒤로 나감', '취소된다']) }],
    },
    {
      kind: '개념', short: '보일 때만', title: '안 보이면 받지 않습니다',
      body: ['홈으로 나가도 앱은 뒤에서 한동안 살아 있습니다. 보이지 않는 화면이 새 값을 계속 받아 그리면 헛일입니다.', '<code>collectAsStateWithLifecycle</code>은 화면이 <strong>보이는 동안만</strong> 받습니다. 가려지면 멈췄다가, 다시 보이면 마지막 값부터 받습니다. 위치나 센서 값을 계속 재서 보내던 일도, 받는 화면이 없으면 함께 멈추게 만들 수 있습니다.'],
      ...HOLD, packets: [data('controller', 'screen', 0, '3권'), data('controller', 'screen', 4.3, '1권')], off: { screen: [1.4, 4] }, notes: [{ on: 'screen', at: 1.4, until: 4, text: '안 보임' }],
      cards: [{ title: '재고가 바뀌는 동안', cols: ['값', '화면은'], lines: [{ cells: ['3권', '받음'], at: 1, state: 'new' }, { cells: ['2권', '받지 않음'], at: 2.4, state: 'passed' }, { cells: ['1권', '받음'], at: 3.2, state: 'passed', then: [{ at: 5.3, state: 'new', note: '돌아와서' }] }] }],
    },
    {
      kind: '문제', short: '빠른 입력', title: '늦게 온 옛 답이 덮어씁니다',
      body: ['검색창에 “별자리”를 입력하는 동안, 글자가 하나 늘 때마다 앱이 서버에 물었습니다. 쓸모없는 요청이 늘어나고, 더 큰 문제도 생깁니다.', '답은 물어본 순서대로 온다는 보장이 없습니다. “별”의 답이 “별자리”의 답보다 늦게 도착하면, 화면에는 <strong>이미 지난 검색어의 결과</strong>가 남습니다.'],
      ...SEARCH, packets: [ask('controller', 'server', 0, '별'), ask('controller', 'server', 1.2, '별자리'), answer('server', 'controller', 2.4, '별자리'), answer('server', 'controller', 3.8, '별')],
      cards: [{ title: '검색창은 “별자리”', cols: ['도착한 답', '화면의 결과'], lines: timeline([[['별자리의 답', '별자리 책 2권'], 3.4], [['별의 답', '별 책 40권'], 4.8, '엉뚱함', 'bad']]) }],
    },
    {
      kind: '해결', short: '마지막만', title: '손이 멈추면 묻고 옛것은 버립니다',
      body: ['두 가지를 합니다. 먼저 입력이 잠깐(예: 0.3초) 멈출 때까지 기다렸다가 묻습니다. 이것이 <strong>디바운스</strong>입니다. 그리고 새 검색어가 오면 아직 답을 못 받은 <strong>앞의 검색은 취소</strong>합니다.', 'Flow에는 이 일을 하는 도구가 준비되어 있습니다. <code>debounce</code>가 기다리고(코드의 300은 0.3초입니다), <code>flatMapLatest</code>가 마지막 것만 남깁니다.'],
      ...SEARCH, packets: [ask('controller', 'server', 1.2, '별자리'), answer('server', 'controller', 2.6, '별자리')], notes: [{ on: 'controller', at: 0, until: 1.1, text: '입력 기다림' }],
      code: 'query.debounce(300)\n  .flatMapLatest { repo.search(it) }',
      cards: [{ title: '검색창은 “별자리”', cols: ['입력', '서버에'], lines: [{ cells: ['별', '묻지 않음'], at: 0.2, state: 'passed' }, { cells: ['별자', '묻지 않음'], at: 0.5, state: 'passed' }, { cells: ['별자리', '물음'], at: 0.8, state: 'checking', then: [{ at: 3.6, state: 'new', note: '답 받음' }] }] }],
    },
    {
      kind: '개념', short: '다시 시도', title: '실패도 늘 있는 일로 다룹니다',
      body: ['폰은 승강기와 터널을 지나다닙니다. 요청이 실패하는 것은 특별한 사고가 아닙니다. 그래서 실패도 화면 상태 하나로 만들고, 사용자가 <strong>다시 시도</strong>할 길을 둡니다.', '앱이 알아서 다시 시도할 때는 쉬는 시간을 1초, 2초, 4초로 <strong>점점 늘립니다</strong>. 모든 폰이 쉬지 않고 다시 물으면 겨우 살아난 서버가 또 쓰러집니다. 몇 번 해도 안 되면 멈추고 알립니다.'],
      ...SEARCH, packets: [{ ...ask('controller', 'server', 0, '1번째'), stop: 0.5 }, { ...ask('controller', 'server', 1.5, '2번째'), stop: 0.5 }, ask('controller', 'server', 4, '3번째'), answer('server', 'controller', 5.2, '목록')],
      cards: [{ title: '다시 시도하기 (예)', cols: ['시도', '보내기 전 쉰 시간'], lines: timeline([[['1번째', '-'], 0.5, '실패', 'bad'], [['2번째', '1초'], 2, '실패', 'bad'], [['3번째', '2초'], 5, '성공']]) }],
    },
    {
      kind: '요약', short: '정리', title: '구독하고, 떠나면 멈춥니다',
      body: ['<dl class="terms"><dt>Flow</dt><dd>값이 차례로 흘러오는 통로</dd><dt>StateFlow</dt><dd>마지막 값을 늘 들고 있는 Flow</dd><dt>viewModelScope</dt><dd>ViewModel과 함께 끝나는 일의 묶음</dd><dt>디바운스</dt><dd>입력이 멈출 때까지 기다리기</dd></dl>', '터널처럼 아예 연결되지 않는 곳에서는 다시 시도해도 소용이 없습니다. 그때도 쓸 수 있는 앱을 만들어 봅니다.'],
      ...PARTS, packets: [data('registry', 'controller', 0, '3권'), data('controller', 'screen', 1.2, '3권'), data('registry', 'controller', 2.6, '2권'), data('controller', 'screen', 3.8, '2권')],
    },
  ],
};
