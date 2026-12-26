import { answer, ask } from '../../story.js';
import { data, legend, marked, row, still, timeline } from './kit.js';

const PHONES = ['A: 보통', 'B: 촘촘', 'C: 더 촘촘'];
// 같은 버튼을 세 폰에 그린 결과
const button = (label, state, notes) => ({
  things: {}, trays: [{ label, at: [0, 0], lines: ['폰 A', '폰 B', '폰 C'].map((c, i) => ({ cells: [c], then: [{ at: 0.6 + i * 0.6, state: i ? state : 'new' }] })) }],
  cards: [{ title: '화면에 보이는 버튼의 너비', cols: ['폰: 점의 촘촘함', '픽셀', '실제 크기'], lines: timeline(notes.map(([px, size], i) => [[PHONES[i], px, size], 0.6 + i * 0.6, i && state === 'bad' ? '작음' : '', i ? state : 'new'])) }],
});

export const devices = {
  id: 'devices',
  title: '화면도 사람도 저마다',
  summary: 'dp와 sp, 창 크기, 화면 끝까지 그리기, 어두운 테마, 언어와 글자 크기, 접근성',
  legend,
  steps: [
    {
      kind: '문제', short: '픽셀로 재기', title: '폰마다 버튼 크기가 다릅니다',
      body: ['화면은 <strong>픽셀</strong>이라는 작은 점으로 이루어집니다. 같은 크기의 화면이라도 어떤 폰은 점이 듬성듬성하고, 어떤 폰은 아주 촘촘합니다.', '버튼 너비를 “48픽셀”로 정하면 점이 촘촘한 폰일수록 버튼이 작아집니다. 내 폰에서는 알맞던 버튼이 다른 폰에서는 손가락으로 누르기 어렵습니다.'],
      ...button('48픽셀 버튼', 'bad', [['48', '7.6mm'], ['48', '3.8mm'], ['48', '2.5mm']]),
    },
    {
      kind: '해결', short: 'dp', title: '점의 개수가 아니라 크기로 적습니다',
      body: ['<strong>dp</strong>는 화면이 얼마나 촘촘한지에 맞춰 늘어나는 단위입니다. 촘촘함이 보통(1인치에 점 160개)인 화면에서 1dp는 1픽셀이고, 두 배로 촘촘하면 2픽셀이 됩니다.', '그래서 “48dp”라고 적으면 어느 폰에서나 <strong>비슷한 크기</strong>로 보입니다. 글자에는 dp 대신 <code>sp</code>를 씁니다. 사용자가 설정에서 고른 글자 크기까지 따라가는 단위입니다.'],
      ...button('48dp 버튼', 'new', [['48', '7.6mm'], ['96', '7.6mm'], ['144', '7.6mm']]),
    },
    {
      kind: '개념', short: '창 크기', title: '기기 이름이 아니라 너비를 봅니다',
      body: ['태블릿에서도 화면을 반으로 나누면 앱의 창은 폰만큼 좁아집니다. 접는 폰은 펼치는 순간 넓어집니다. 그래서 “태블릿인가?”가 아니라 <strong>지금 내 창의 너비</strong>를 묻습니다.', '안드로이드는 너비를 몇 단계로 나눈 <strong>창 크기 등급</strong>을 권합니다. 좁으면 목록만, 넓으면 목록과 책 내용을 나란히 놓는 식입니다. 1200dp부터는 더 큰 등급도 있습니다.'],
      things: {}, trays: [{ label: '좁은 창', at: [0, -230], back: true, lines: [{ cells: ['목록'], at: 0.4, state: 'new' }] }, { label: '넓은 창', at: [0, 0], lines: [{ cells: ['목록'], at: 1.6, state: 'new' }, { cells: ['내용'], at: 1.6, state: 'new' }] }],
      cards: [{ title: '너비에 맞춘 배치', cols: ['창의 너비', '등급', '배치 (예)'], lines: timeline([[['600dp 미만', '좁음', '목록만'], 0.4], [['600~840dp', '중간', '책을 두 칸씩'], 1], [['840dp 이상', '넓음', '목록 + 내용'], 1.6]]) }],
    },
    {
      kind: '개념', short: '방향 고정', title: '세로로만 쓰게 묶어 둘 수 없습니다',
      body: ['예전에는 “이 앱은 세로로만”이라고 적어 가로 화면을 피하곤 했습니다. 안드로이드 16에 맞춰 만든 앱이라면, 가로와 세로 중 <strong>짧은 쪽이 600dp 이상인 큰 화면</strong>에서는 시스템이 이 부탁을 들어주지 않습니다. 화면이 가로여도 앱이 창을 가득 채웁니다.', '이 규칙을 한동안 미루는 방법이 있고, 게임에는 적용되지 않습니다. 그래도 창의 크기가 언제든 바뀐다고 보고, 바뀌어도 쓰던 글과 보던 자리가 남게 만드는 편이 낫습니다.'],
      ...row('app', 'screen'), packets: [ask('app', 'screen', 0, '세로만')], notes: [{ on: 'screen', at: 1.1, text: '큰 화면이면 무시' }],
      cards: [{ title: '“세로로만”이라는 부탁', cols: ['화면', '결과'], lines: marked([[['폰', '들어준다'], 1.2], [['태블릿, 펼친 폰', '창을 가득 채운다'], 1.8, '무시', 'passed']]) }],
    },
    {
      kind: '개념', short: '화면 끝까지', title: '시스템 막대 뒤까지 그립니다',
      body: ['화면 위에는 시계가 있는 상태 막대가, 아래에는 뒤로 가기를 위한 내비게이션 막대가 있습니다. 둘을 시스템 막대라고 합니다. 안드로이드 15에 맞춰 만든 앱은 안드로이드 15 이상인 폰에서 이 막대들의 <strong>뒤까지</strong> 그려집니다.', '배경은 끝까지 채우되, 버튼과 글자는 막대에 가리지 않게 안쪽으로 들여놓습니다. 시스템이 알려 주는 이 “가려지는 자리의 크기”를 <strong>인셋</strong>(insets)이라고 합니다. 폰마다 다르니 코드에 숫자로 적어 두지 않고, 시스템에 물어 받은 값을 씁니다.'],
      things: {}, trays: [{ label: '앱의 창', at: [0, 0], stack: true, lines: [{ cells: ['뒤로'], state: 'passed' }, { cells: ['버튼'], at: 1.2, state: 'new' }, { cells: ['책 목록'], at: 0.8, state: 'new' }, { cells: ['시계'], state: 'passed' }] }],
      code: 'Box(\n  Modifier.background(paper)\n    .safeDrawingPadding()\n) { BookList() }',
    },
    {
      kind: '개념', short: '어두운 테마', title: '색에 쓰임새로 이름을 붙입니다',
      body: ['코드 곳곳에 “검은 글자”라고 적어 두면, 어두운 테마에서 검은 바탕에 검은 글자가 됩니다. 색을 직접 적는 대신 “바탕”, “바탕 위의 글자”처럼 <strong>쓰임새로 이름</strong>을 붙입니다.', '이름마다 밝을 때와 어두울 때의 색을 한 벌씩 정해 둡니다. 화면 코드는 이름만 쓰니, 테마가 바뀌어도 고칠 것이 없습니다.'],
      things: {}, trays: [{ label: '쓰임새', at: [0, 0], lines: [{ cells: ['바탕'], then: [{ at: 1, state: 'new' }] }, { cells: ['글자'], then: [{ at: 1, state: 'new' }] }] }],
      code: 'Text(\n  book.title,\n  color = MaterialTheme\n    .colorScheme.onSurface\n)',
      cards: [{ title: '어두운 테마로 바뀌면', cols: ['쓰임새', '색'], lines: [['바탕', '흰색', '남색'], ['바탕 위의 글자', '검정', '흰색']].map(([name, day, night]) => ({ cells: [name, day], then: [{ at: 1, state: 'new', cells: [name, night], note: '바뀜' }] })) }],
    },
    {
      kind: '개념', short: '글자와 언어', title: '글은 길어지고 커집니다',
      body: ['화면의 글을 코드에 적지 않고 <strong>문자열 파일</strong>에 모읍니다. 언어마다 파일을 하나씩 두면, 시스템이 폰의 언어에 맞는 것을 고릅니다. 맞는 언어가 없으면 기본 파일을 쓰니, 기본 파일에는 모든 글이 있어야 합니다. 그림의 폰은 독일어로 맞춰져 있습니다.', '같은 뜻도 언어에 따라 훨씬 길어집니다. 사용자는 글자를 두 배(200%)까지 키우기도 합니다. 그래서 버튼의 너비와 높이를 글에 딱 맞춰 못 박지 않고, 늘어날 자리를 둡니다.'],
      ...row('screen', 'app', 'file'), labels: { file: '문자열 파일' }, packets: [ask('app', 'file', 0, '버튼 글?'), data('file', 'app', 1.2, '독일어 글'), data('app', 'screen', 2.4, '긴 글')],
      cards: [{ title: '“담기” 버튼의 글', cols: ['언어별 폴더', '글'], lines: [{ cells: ['values (기본)', 'Add to cart'], state: 'passed' }, { cells: ['values-ko', '담기'], state: 'passed' }, { cells: ['values-de', 'In den Warenkorb'], then: [{ at: 1.1, state: 'new', note: '골라짐' }] }] }],
    },
    {
      kind: '개념', short: '접근성', title: '보지 않고도 쓸 수 있게 합니다',
      body: ['화면을 보기 어려운 사람은 <strong>TalkBack</strong>으로 앱을 씁니다. 손가락이 닿은 것을 소리로 읽어 주는 기능입니다. 하트 그림만 있는 버튼은 무엇인지 읽을 수 없으니, <code>contentDescription</code>에 “찜하기”처럼 하는 일을 적습니다.', '누르는 곳은 가로세로 <strong>48dp 이상</strong>으로 둡니다. 그림은 작아도 누를 수 있는 넓이는 넉넉해야 합니다. “빨간 것이 품절”처럼 색으로만 알리지 않고 글도 함께 적습니다.'],
      ...row('customer', 'music', 'screen'), labels: { customer: '사용자', music: 'TalkBack' }, packets: [ask('customer', 'music', 0, '만지기'), ask('music', 'screen', 1.2, '무엇?'), answer('screen', 'music', 2.4, '찜하기'), answer('music', 'customer', 3.6, '소리')],
      code: 'IconButton(onClick = onLike) {\n  Icon(heart, contentDescription =\n    stringResource(R.string.like))\n}',
    },
    {
      kind: '요약', short: '정리', title: '내 폰은 수많은 폰 가운데 하나입니다',
      body: ['<dl class="terms"><dt>dp, sp</dt><dd>화면의 촘촘함에 맞춰지는 단위. sp는 글자용</dd><dt>창 크기 등급</dt><dd>지금 창의 너비를 나눈 단계</dd><dt>인셋</dt><dd>시스템 막대 등에 가려지는 자리의 크기</dd><dt>접근성</dt><dd>보거나 누르기 어려운 사람도 쓸 수 있게 만드는 일</dd></dl>', '누구나 쓸 수 있게 했으니, 이번에는 아무나 해서는 안 되는 일을 막을 차례입니다.'],
      things: {}, trays: [{ label: '확인할 화면', at: [0, 0], lines: ['좁게', '넓게', '어둡게', '큰 글'].map((c, i) => ({ cells: [c], at: 0.3 + i * 0.5, state: 'new' })) }],
      cards: [{ title: '만들면서 바꿔 볼 것', lines: still('창을 좁게, 넓게', '어두운 테마', '글자 크기 200%', 'TalkBack 켜기') }],
    },
  ],
};
