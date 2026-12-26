import { ask } from '../../story.js';
import { fork, row, stack, still, timeline } from '../kit.js';
import { data, legend } from './kit.js';

const TALK = row('sysserver', 'photos');
const calls = (at, ...names) => names.map((name, i) => ({ cells: [name[0], name[1]], at: at + i * 0.6, state: 'new' }));

export const life = {
  id: 'life',
  title: '화면의 한살이',
  summary: '액티비티 생명주기, 화면 회전, ViewModel, 상태 저장, 백 스택',
  legend,
  steps: [
    {
      kind: '문제', short: '언제든 떠남', title: '쓰던 화면을 갑자기 떠납니다',
      body: ['글을 쓰다가 전화가 오고, 화면을 돌리고, 다른 앱으로 갑니다. 컴퓨터의 창과 달리 폰의 화면은 <strong>언제든 가려지고 없어집니다</strong>.', '그때마다 앱이 스스로 알아챌 수는 없습니다. 그래서 시스템이 정해진 때마다 앱의 함수를 불러 알려 줍니다.'],
      ...fork('photos', 'phone', 'maps'), packets: [ask('phone', 'photos', 0.4, '전화!'), ask('maps', 'photos', 1.6, '앞에 뜸')], notes: [{ on: 'photos', at: 2.7, text: '쓰던 글은?', tone: 'bad' }],
    },
    {
      kind: '개념', short: '열릴 때', title: '만들고, 보이고, 만질 수 있게 됩니다',
      body: ['화면 하나를 <strong>액티비티</strong>라고 합니다. 화면이 열릴 때 시스템은 앱의 함수 세 개를 차례로 부릅니다. <code>onCreate</code>에서 화면을 만들고, <code>onStart</code>에서 보이기 시작합니다.', '<code>onResume</code>부터 사용자가 만질 수 있습니다. 이렇게 정해진 순서를 <strong>생명주기</strong>라고 합니다.'],
      ...TALK, packets: [ask('sysserver', 'photos', 0, '열기')], cards: [{ title: '불린 함수', cols: ['함수', '이제부터'], lines: calls(1, ['onCreate', '화면이 생김'], ['onStart', '눈에 보임'], ['onResume', '만질 수 있음']) }],
    },
    {
      kind: '개념', short: '떠날 때', title: '열릴 때와 거꾸로 불립니다',
      body: ['홈으로 나가면 먼저 <code>onPause</code>가 불려 더는 만질 수 없고, 이어 <code>onStop</code>이 불려 화면이 보이지 않게 됩니다. 카메라처럼 여러 앱이 함께 쓰는 것은 이때 놓아, 다른 앱이 쓸 수 있게 합니다.', '화면이 완전히 없어질 때 <code>onDestroy</code>가 불립니다. 하지만 프로세스가 통째로 끝나면 <strong>불리지 않을 수도</strong> 있어, 중요한 저장을 여기에 맡기면 안 됩니다.'],
      ...TALK, packets: [ask('sysserver', 'photos', 0, '홈으로')], cards: [{ title: '불린 함수', cols: ['함수', '이제부터'], lines: [...calls(1, ['onPause', '만질 수 없음'], ['onStop', '보이지 않음']), { cells: ['onDestroy', '없어짐'], state: 'passed', note: '아직 안 불림' }] }],
    },
    {
      kind: '개념', short: '돌아올 때', title: '처음부터 만들지 않습니다',
      body: ['홈으로 나가 보이지 않게 된 액티비티도 메모리에 남아 있습니다. 다시 열면 <code>onCreate</code>를 건너뛰고 <code>onRestart</code>, <code>onStart</code>, <code>onResume</code>으로 이어집니다.', '그래서 화면을 만드는 일은 <code>onCreate</code>에, 보일 때마다 새로 할 일은 <code>onStart</code>에 둡니다.'],
      ...TALK, packets: [ask('sysserver', 'photos', 0, '다시 열기')], cards: [{ title: '불린 함수', cols: ['함수', '하는 일'], lines: [{ cells: ['onCreate', '화면 만들기'], state: 'passed', note: '건너뜀' }, ...calls(1, ['onRestart', '돌아왔다고 알림'], ['onStart', '다시 보임'], ['onResume', '다시 만질 수 있음'])] }],
    },
    {
      kind: '문제', short: '화면 회전', title: '돌렸을 뿐인데 새로 만듭니다',
      body: ['화면을 돌리면 너비와 높이가 바뀝니다. 안드로이드는 새 크기에 맞는 배치와 그림을 다시 고르려고, 보통 액티비티를 <strong>없애고 다시 만듭니다</strong>.', '액티비티 안에 적어 둔 값도 함께 사라집니다. 3번 사진을 보다가 돌리면 1번 사진으로 돌아가는 식입니다.'],
      ...TALK, packets: [ask('sysserver', 'photos', 0, '회전')], cards: [{ title: '액티비티가 가진 값', cols: ['값', '내용'], lines: [{ cells: ['보던 사진', '3번'], then: [{ at: 1.2, state: 'lost', note: '사라짐' }] }, { cells: ['보던 사진', '1번'], at: 2.2, state: 'new', note: '새로 만듦' }] }],
    },
    {
      kind: '해결', short: 'ViewModel', title: '값은 화면 밖에 맡겨 둡니다',
      body: ['<strong>ViewModel</strong>은 화면에 보여 줄 값을 맡아 두는 곳이고, 액티비티가 새로 만들어져도 남아 있습니다. 그래서 액티비티는 그리기만 하고, 값은 ViewModel에 둡니다.', '새 액티비티는 같은 ViewModel을 받아 3번 사진부터 이어 갑니다. 사용자가 화면을 완전히 닫으면 ViewModel도 함께 없어집니다.'],
      ...TALK, packets: [ask('sysserver', 'photos', 0, '회전')], cards: [{ title: '값이 있는 곳', cols: ['어디', '보던 사진'], lines: [{ cells: ['액티비티', '없음'], then: [{ at: 1.2, state: 'lost', note: '사라짐' }, { at: 2.2, state: 'new', note: '새로 만듦', cells: ['액티비티', '없음'] }] }, { cells: ['ViewModel', '3번'], then: [{ at: 1.4, state: 'checking', note: '그대로' }, { at: 2.6, state: 'new', note: '이어 씀' }] }] }],
    },
    {
      kind: '개념', short: '상태 저장', title: '앱이 끝나도 남길 쪽지',
      body: ['메모리가 모자라 프로세스가 끝나면 ViewModel도 사라집니다. 그래서 작은 값은 <strong>저장된 상태</strong>라는 쪽지로 시스템에 맡깁니다. 사용자가 앱으로 돌아오면 앱은 그 값을 돌려받습니다.', '보던 사진의 번호나 쓰던 검색어처럼 작은 것만 맡깁니다. 잃어버리면 안 되는 글과 사진은 파일이나 데이터베이스(DB)에 저장합니다.'],
      ...TALK, packets: [data('photos', 'sysserver', 0, '3번 사진'), data('sysserver', 'photos', 3.6, '3번 사진')], off: { photos: [1.4, 2.8] }, notes: [{ on: 'photos', at: 1.4, until: 2.8, text: '끝남' }, { on: 'photos', at: 2.9, text: '다시 시작' }],
      cards: [{ title: '어디까지 남나', cols: ['값을 둔 곳', '회전하면', '앱이 끝나면'], lines: still(['액티비티', '사라짐', '사라짐'], ['ViewModel', '남음', '사라짐'], ['저장된 상태', '남음', '남음'], ['파일, DB', '남음', '남음']) }],
    },
    {
      kind: '개념', short: '백 스택', title: '화면은 접시처럼 쌓입니다',
      body: ['목록에서 사진을 누르면 새 화면이 위에 쌓입니다. 뒤로 가면 맨 위가 빠지고 아래 화면이 나타납니다. 이렇게 쌓인 화면의 묶음을 <strong>태스크</strong>, 쌓인 순서를 <strong>백 스택</strong>이라고 합니다.', '화면이 맨 아래 하나만 남았을 때 또 뒤로 가면 앱에서 나갑니다. 안드로이드 12부터는 이때 보통 그 화면을 없애지 않고, 태스크를 보이지 않는 뒤쪽에 남겨 둡니다.'],
      things: {}, trays: [stack('사진 앱의 태스크', [0, 0], [{ cells: ['목록'] }, { cells: ['사진'], at: 0.6, state: 'new' }, { cells: ['편집'], at: 1.4, state: 'new', then: [{ at: 3, state: 'hidden' }] }])],
      cards: [{ title: '맨 위가 지금 화면', cols: ['한 일', '보이는 화면'], lines: timeline([[['사진 누르기', '사진'], 0.6], [['편집 누르기', '편집'], 1.4], [['뒤로 가기', '사진'], 3]]) }],
    },
    {
      kind: '요약', short: '정리', title: '언제 떠나도 이어지게',
      body: ['<dl class="terms"><dt>생명주기</dt><dd>화면이 열리고 떠날 때 함수가 불리는 순서</dd><dt>ViewModel</dt><dd>회전해도 남는 값</dd><dt>저장된 상태</dt><dd>프로세스가 끝나도 남는 쪽지</dd><dt>백 스택</dt><dd>쌓인 화면의 순서</dd></dl>', '이 함수들은 모두 앱 안의 일꾼 하나가 차례로 실행합니다. 그 일꾼이 오래 걸리는 일을 붙잡고 있으면 어떻게 될까요?'],
      ...TALK, packets: [ask('sysserver', 'photos', 0, '열기'), ask('sysserver', 'photos', 1.4, '홈으로'), ask('sysserver', 'photos', 2.8, '다시 열기')],
    },
  ],
};
