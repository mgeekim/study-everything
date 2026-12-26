import { ask } from '../../story.js';
import { data, fork, legend, still, timeline } from './kit.js';

const BOOKS = ['별', '섬', '달'];
// 장바구니를 보여 주는 세 곳. at은 목록, 합계, 배지가 바뀌는 시각이고 배지는 빠뜨릴 수 있다
const cart = ([list, sum, badge], missed) => [
  [['목록', '1권'], ['목록', '2권'], list], [['합계', '12,000원'], ['합계', '30,000원'], sum], [['배지', '1'], ['배지', missed ? '1' : '2'], badge],
].map(([cells, next, at], i) => ({ cells, then: [{ at, cells: next, ...(missed && i === 2 ? { state: 'bad', note: '빠뜨림' } : { state: 'new', note: '바뀜' }) }] }));
const PLACES = { title: '책을 한 권 더 담았을 때 (예)', cols: ['보이는 곳', '보이는 값'] };
const FAMILY = { ...fork('controller', 'browser', 'music'), labels: { controller: '장바구니 화면', browser: '배지', music: '목록' } };
// 맨 앞에 새 책이 들어온 뒤의 목록. 체크는 처음에 '별'에 있었다
const checked = (right) => ({
  things: {}, trays: [
    { label: '처음', at: [0, -210], back: true, lines: BOOKS.map((b, i) => ({ cells: [b], state: i ? '' : 'checking' })) },
    { label: '새 책이 온 뒤', at: [0, 0], lines: ['새 책', ...BOOKS].map((b, i) => ({ cells: [b], at: 0.6 + i * 0.3, state: '', then: i === (right ? 1 : 0) ? [{ at: 2.2, state: right ? 'new' : 'bad' }] : [] })) },
  ],
});

export const state = {
  id: 'state',
  title: '상태가 곧 화면',
  summary: '상태, 선언형 화면과 Compose, 재구성, remember, 상태 끌어올리기, 목록의 key',
  legend: { ...legend, write: '상태' },
  steps: [
    {
      kind: '문제', short: '손으로 고치기', title: '한 곳을 빠뜨리면 어긋납니다',
      body: ['서점 앱에서 책을 한 권 더 담았습니다. 화면에는 장바구니를 보여 주는 곳이 셋입니다. 책 목록, 합계 금액, 그리고 아이콘에 붙은 숫자인 <strong>배지</strong>입니다.', '코드로 세 곳을 하나씩 찾아 고치면 언젠가 하나를 빠뜨립니다. 책은 두 권인데 배지는 여전히 1입니다. 화면이 커질수록 고칠 곳은 더 늘어납니다.'],
      things: {}, trays: [{ label: '화면', at: [0, 0], lines: [{ cells: ['목록'], then: [{ at: 0.8, state: 'new' }] }, { cells: ['합계'], then: [{ at: 1.5, state: 'new' }] }, { cells: ['배지'], then: [{ at: 2.4, state: 'bad' }] }] }],
      cards: [{ ...PLACES, lines: cart([0.8, 1.5, 2.4], true) }],
    },
    {
      kind: '해결', short: '상태', title: '값만 바꾸면 화면이 따라옵니다',
      body: ['<strong>상태</strong>는 지금 화면에 무엇을 보여 줄지 정하는 값입니다. 여기서는 “담은 책 두 권”이 상태입니다. 화면은 이 값을 보고 그리는 그림일 뿐입니다.', '그래서 코드에서는 상태만 바꾸면 됩니다. 목록과 합계와 배지는 저절로 새로 그려집니다. 안드로이드가 권하는 화면 도구인 <strong>Compose</strong>가 이렇게 일합니다. “이 값이면 이런 화면”이라고 적어 두는 방식이라 선언형이라고 부릅니다.'],
      things: {}, trays: [{ label: '화면', at: [0, 0], lines: ['목록', '합계', '배지'].map((c) => ({ cells: [c], then: [{ at: 1.4, state: 'new' }] })) }, { label: '상태', at: [0, 210], lines: [{ cells: ['책'], then: [{ at: 0.6, state: 'checking' }] }] }],
      cards: [{ ...PLACES, lines: cart([1.4, 1.4, 1.4]) }],
    },
    {
      kind: '개념', short: '재구성', title: '바뀐 값을 쓰는 곳만 다시 그립니다',
      body: ['Compose의 화면은 작은 함수들로 이루어집니다. 상태가 바뀌면, 화면을 그리려고 그 값을 <strong>읽은 함수만</strong> 다시 실행합니다. 이것을 <strong>재구성</strong>이라고 합니다.', '배지와 목록은 장바구니 값(코드의 <code>cart</code>)을 읽으니 다시 실행되고, 읽지 않는 제목은 건너뜁니다. 다만 함수가 언제, 몇 번 다시 실행될지는 정해져 있지 않습니다. 그래서 이 함수 안에서 바로 주문을 보내거나 파일을 저장하면 안 됩니다. 함수가 다시 실행될 때마다 같은 주문이 또 나갈 수 있습니다.'],
      things: {}, trays: [{ label: '화면의 함수', at: [0, 0], lines: [{ cells: ['제목'], then: [{ at: 1, state: 'passed' }] }, { cells: ['배지'], then: [{ at: 1, state: 'new' }] }, { cells: ['목록'], then: [{ at: 1, state: 'new' }] }] }],
      code: '@Composable\nfun Badge(cart: List<Book>) {\n  Text("${cart.size}")\n}',
      cards: [{ title: '장바구니(cart)가 바뀌면', cols: ['함수', '장바구니를'], lines: [{ cells: ['제목', '안 읽음'], then: [{ at: 1, state: 'passed', note: '건너뜀' }] }, { cells: ['배지', '읽음'], then: [{ at: 1, state: 'new', note: '다시 실행' }] }, { cells: ['목록', '읽음'], then: [{ at: 1, state: 'new', note: '다시 실행' }] }] }],
    },
    {
      kind: '개념', short: '기억하기', title: '다시 실행돼도 값을 잊지 않게',
      body: ['함수가 다시 실행되면 안에서 만든 변수는 처음 값으로 돌아갑니다. 예를 들어 “메뉴가 펼쳐져 있다”고 적어 둔 변수가 처음 값인 “닫힘”으로 돌아가, 펼친 메뉴가 닫혀 버립니다. <code>remember</code>로 감싸면 Compose가 그 값을 <strong>대신 기억해</strong> 줍니다.', '하지만 폰을 돌려 화면이 새로 만들어지면 <code>remember</code>도 잊습니다. 그때도 남아야 하는 작은 값은 <code>rememberSaveable</code>에 둡니다. 그림의 “기억”이 <code>remember</code>, “저장”이 <code>rememberSaveable</code>입니다.'],
      things: {}, trays: [{ label: '값을 둔 곳', at: [0, 0], lines: [{ cells: ['변수'], then: [{ at: 0.8, state: 'lost' }] }, { cells: ['기억'], then: [{ at: 0.8, state: 'new' }, { at: 2.4, state: 'lost' }] }, { cells: ['저장'], then: [{ at: 0.8, state: 'new' }] }] }],
      code: 'var open by rememberSaveable {\n  mutableStateOf(false)\n}',
      cards: [{ title: '값이 남아 있나', cols: ['값을 둔 곳', '재구성', '화면 회전'], lines: [
        { cells: ['그냥 변수', '', ''], then: [{ at: 0.8, state: 'lost', cells: ['그냥 변수', '사라짐', '사라짐'] }] },
        { cells: ['remember', '', ''], then: [{ at: 0.8, state: 'new', cells: ['remember', '남음', ''] }, { at: 2.4, state: 'lost', cells: ['remember', '남음', '사라짐'] }] },
        { cells: ['rememberSaveable', '', ''], then: [{ at: 0.8, state: 'new', cells: ['rememberSaveable', '남음', ''] }, { at: 2.4, state: 'new', cells: ['rememberSaveable', '남음', '남음'] }] },
      ] }],
    },
    {
      kind: '개념', short: '끌어올리기', title: '함께 쓰는 값은 위에 둡니다',
      body: ['배지와 목록이 장바구니를 저마다 갖고 있으면 둘이 달라질 수 있습니다. 그래서 값은 둘을 감싸는 <strong>위쪽 화면 하나</strong>가 갖고, 아래로 나눠 줍니다. 이것을 <strong>상태 끌어올리기</strong>라고 합니다.', '목록에서 “담기”를 누르면 목록이 직접 고치지 않습니다. 위쪽에 “담아 주세요”라고 알리고, 위쪽이 값을 바꿔 둘 모두에게 내려 줍니다.'],
      ...FAMILY, packets: [ask('music', 'controller', 0.2, '담기'), data('controller', 'browser', 1.9, '2권'), data('controller', 'music', 1.9, '2권')], notes: [{ on: 'controller', at: 1.2, text: '여기만 고침' }],
      cards: [{ title: '누가 무엇을 하나', cols: ['어디', '하는 일'], lines: still(['장바구니 화면', '값을 갖고 고친다'], ['배지, 목록', '받아서 보여 주고, 알린다']) }],
    },
    {
      kind: '문제', short: '자리로 기억', title: '새 책이 오자 체크가 옮겨 갑니다',
      body: ['긴 목록의 각 줄도 작은 상태를 갖습니다. 예를 들어 “선택됨” 체크 표시입니다. Compose는 따로 알려 주지 않으면 줄을 <strong>몇 번째 자리인지</strong>로 구별합니다.', '맨 앞의 “별” 책을 선택했는데 그 앞에 새 책이 들어왔습니다. Compose는 “첫째 자리가 선택됨”이라고 기억하고 있으니, 이제 첫째 자리에 온 새 책이 고르지도 않았는데 선택된 것처럼 보입니다.'],
      ...checked(false), cards: [{ title: '체크가 있는 줄', cols: ['때', '첫째 자리', '선택된 책'], lines: timeline([[['처음', '별', '별'], 0.2, '', ''], [['새 책이 온 뒤', '새 책', '새 책'], 2.2, '엉뚱함', 'bad']]) }],
    },
    {
      kind: '해결', short: '목록의 key', title: '자리가 아니라 번호로 구별합니다',
      body: ['줄마다 바뀌지 않는 이름표를 붙입니다. 이것이 <strong>key</strong>입니다. 보통 책 번호처럼 겹치지 않는 값을 씁니다.', '이제 “별” 책이 둘째 자리로 밀려나도 Compose는 같은 책임을 알아봅니다. 체크도 책을 따라갑니다.'],
      ...checked(true), code: 'items(books, key = { it.id }) {\n  BookRow(it)\n}',
      cards: [{ title: '체크가 있는 줄', cols: ['때', '첫째 자리', '선택된 책'], lines: timeline([[['처음', '별', '별'], 0.2, '', ''], [['새 책이 온 뒤', '새 책', '별'], 2.2, '따라감']]) }],
    },
    {
      kind: '요약', short: '정리', title: '화면을 고치지 말고 값을 고칩니다',
      body: ['<dl class="terms"><dt>상태</dt><dd>화면에 무엇을 보여 줄지 정하는 값</dd><dt>재구성</dt><dd>바뀐 값을 읽은 함수만 다시 실행하기</dd><dt>상태 끌어올리기</dt><dd>함께 쓰는 값을 위쪽 한 곳에 두기</dd><dt>key</dt><dd>목록의 줄을 구별하는 바뀌지 않는 이름표</dd></dl>', '그런데 그 값은 어디서 가져와 누가 갖고 있어야 할까요? 다음에는 앱 안의 일을 나눕니다.'],
      ...FAMILY, packets: [ask('music', 'controller', 0.2, '담기'), data('controller', 'browser', 1.5, '2권'), data('controller', 'music', 1.5, '2권')],
    },
  ],
};
