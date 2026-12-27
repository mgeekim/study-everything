import { ask } from '../../story.js';
import { data, legend, row, still, timeline } from './kit.js';

// 옮긴이가 적힌 책과 적히지 않은 책을 차례로 연다. 둘째 책의 결과만 다르다
const translator = (state, shown, note) => ({
  things: {}, trays: [{ label: '연 책', at: [0, 0], lines: [{ cells: ['별'], then: [{ at: 0.8, state: 'new' }] }, { cells: ['섬'], then: [{ at: 2, state }] }] }],
  cards: [{ title: '책 화면을 열면 (예)', cols: ['책', '옮긴이', '화면'], lines: timeline([[['별', '김하나', '김하나'], 0.8, '보임'], [['섬', 'null', shown], 2, note, state]]) }],
});
// 화면 하나를 만드는 파일들. 옛 방식에만 XML 파일이 있다
const SCREEN = { things: { screen: [0, 0], browser: [0, -290] }, links: [['screen', 'browser']], labels: { screen: '책 화면', browser: '코틀린 파일' } };

export const kotlin = {
  id: 'kotlin',
  title: '왜 코틀린과 Compose일까',
  summary: '코틀린과 자바, null과 물음표, val과 var와 fun, 코틀린 우선, XML 화면, Jetpack Compose, @Composable, 미리 보기',
  legend: { ...legend, write: '파일과 내용' },
  steps: [
    {
      kind: '개념', short: '코틀린', title: '자바와 한 앱에서 함께 쓰는 언어입니다',
      body: ['안드로이드 앱은 처음에 자바(Java)라는 언어로 만들었습니다. <strong>코틀린</strong>(Kotlin)은 그 뒤에 젯브레인스라는 회사가 만든 언어입니다. 둘 다 사람이 쓰는 글이라, 폰이 실행하려면 번역을 거쳐야 합니다. 이 번역을 하는 프로그램을 컴파일러라고 합니다.', '글의 모양은 달라도 번역하고 나면 <strong>같은 종류의 코드</strong>가 됩니다. 그래서 서점 앱의 주문 화면은 자바로, 책 화면은 코틀린으로 써도 한 앱으로 묶이고, 서로의 코드를 부를 수도 있습니다. 그림에서는 Gradle이 두 언어의 컴파일러를 불러 번역을 맡기는 일을 하나로 줄여 그렸습니다.'],
      things: { registry: [0, 290], file: [-290, 0], controller: [0, 0], stage: [0, -290] }, links: [['registry', 'controller'], ['file', 'controller'], ['controller', 'stage']],
      labels: { registry: '코틀린 코드', file: '자바 코드', controller: 'Gradle', stage: 'APK' },
      packets: [data('file', 'controller', 0.2, '코드'), data('registry', 'controller', 0.7, '코드'), data('controller', 'stage', 3, 'APK')], notes: [{ on: 'controller', at: 1.8, until: 2.9, text: '번역하기' }],
    },
    {
      kind: '문제', short: 'null', title: '없는 값을 쓰려다 앱이 멈춥니다',
      body: ['서점 앱이 책 화면에 옮긴이의 이름을 보여 줍니다. “별”에는 옮긴이가 적혀 있지만, 처음부터 한국어로 쓴 “섬”에는 옮긴이가 없습니다. 이렇게 <strong>값이 없음</strong>을 나타내는 표시가 <strong>null</strong>(널)입니다. 빈 상자에 붙인 “비었음” 쪽지와 같습니다.', '아래 코드는 자리를 맞추려고 이름의 글자 수를 셉니다. 그런데 null에는 셀 글자가 없어서, 비어 있는지 먼저 보지 않으면 앱이 여기서 멈춥니다. 자바에서는 이 실수를 해도 번역이 그냥 끝나는 때가 많습니다. 그래서 만드는 사람은 모르고 지나가고, “섬”을 연 사용자가 처음으로 겪습니다.'],
      ...translator('bad', '-', '앱이 멈춤'),
      code: '// 자바: 이름의 글자 수를 센다\nString name = book.getTranslator();\nint size = name.length();',
    },
    {
      kind: '해결', short: '물음표', title: '없을 수 있다고 미리 적게 합니다',
      body: ['코틀린에서는 값이 없을 수도 있으면 종류 뒤에 <strong>물음표</strong>를 붙입니다. <code>String</code>은 “글자가 꼭 있음”, <code>String?</code>는 “글자가 있거나 null”입니다. 물음표가 붙은 값을 확인하지 않고 쓰면 컴파일러가 번역을 멈추고 알려 줍니다. 사용자의 폰이 아니라 <strong>내 컴퓨터에서</strong> 먼저 걸리는 것입니다.', '코드의 <code>?:</code>는 “없으면 이것을 써라”라는 뜻입니다. 그래서 “섬”을 열면 멈추지 않고 “옮긴이 없음”이 보입니다. 이런 멈춤이 완전히 사라지지는 않습니다. 자바 코드에서 건너온 값처럼 컴파일러가 null인지 알 수 없는 것도 있습니다.'],
      ...translator('new', '옮긴이 없음', '보임'),
      code: '// 코틀린\nval name: String? = book.translator\nText(name ?: "옮긴이 없음")',
    },
    {
      kind: '개념', short: '읽는 법', title: '몇 낱말이면 코드가 읽힙니다',
      body: ['<code>val</code>은 값에 이름을 붙이고, 그 이름에 다른 값을 다시 넣지 못하게 합니다. 책 제목처럼 그대로 둘 것에 씁니다. <code>var</code>는 다른 값으로 바꿀 수 있습니다. 담은 권수처럼 바뀌는 것에 씁니다. 보통 <code>val</code>로 쓰고, 꼭 바꿔야 할 때만 <code>var</code>를 씁니다.', '<code>fun</code>은 <strong>함수</strong>를 만듭니다. 함수는 이름을 붙여 둔 일 한 묶음입니다. 아래의 <code>total</code>은 값과 권수를 받아 합계를 돌려줍니다. 괄호 안은 받을 것이고, <code>: Int</code>는 “정수”라는 뜻입니다. 할 일은 중괄호 <code>{ }</code> 안에 적습니다. 문법은 나올 때마다 하나씩 익히면 됩니다.'],
      things: {}, trays: [{ label: 'val', at: [0, -210], back: true, lines: [{ cells: ['별'], at: 0.4, state: '' }] }, { label: 'var', at: [0, 0], lines: [{ cells: ['1'], at: 1, state: '', then: [{ at: 1.8, state: 'passed' }] }, { cells: ['2'], at: 1.8, state: 'new' }] }],
      code: 'val title = "별"\nvar count = 1\ncount = 2\nfun total(price: Int, n: Int): Int {\n  return price * n\n}',
      cards: [{ title: '이렇게 읽습니다', cols: ['코드', '읽기'], lines: timeline([[['val title = "별"', '제목은 “별”, 그대로'], 0.4, '', ''], [['var count = 1', '권수는 1, 바꿀 수 있음'], 1, '', ''], [['count = 2', '권수를 2로'], 1.8, '바뀜']]) }],
    },
    {
      kind: '개념', short: '코틀린 우선', title: '구글이 코틀린에 먼저 맞춥니다',
      body: ['구글은 2019년에 안드로이드 개발은 <strong>코틀린 우선</strong>이라고 밝혔습니다. 새 도구와 설명서와 예제를 코틀린을 쓰는 사람에게 맞춰 만든다는 뜻입니다. Android Studio가 만들어 주는 새 프로젝트도 코틀린으로 되어 있습니다. 까닭으로는 코드가 짧아지고, null 같은 실수가 줄고, 쓰던 자바 코드를 버리지 않아도 된다는 점을 듭니다.', '<strong>자바를 못 쓰게 된 것은 아닙니다.</strong> 자바로 만든 앱은 지금도 잘 돌아가고, 자바로 안드로이드의 기능을 부를 수도 있습니다. 다만 뒤에서 볼 화면 도구 Compose는 코틀린으로만 씁니다. 그래서 지금 처음 배운다면 코틀린부터 시작하는 편이 낫습니다.'],
      things: {}, trays: [{ label: '코틀린', at: [0, -210], back: true, lines: ['기능', '예제', '화면'].map((c, i) => ({ cells: [c], at: 0.4 + i * 0.7, state: 'new' })) }, { label: '자바', at: [0, 0], lines: [['기능', 'new'], ['예제', 'checking'], ['화면', 'passed']].map(([c, state], i) => ({ cells: [c], at: 0.4 + i * 0.7, state })) }],
      cards: [{ title: '구글이 어디까지 챙기나', cols: ['무엇', '코틀린', '자바'], lines: timeline([[['안드로이드의 기능', '됨', '됨'], 0.4, '', ''], [['공식 예제', '됨', '일부만'], 1.1, '', ''], [['화면 도구 Compose', '됨', '안 됨'], 1.8, '', '']]) }],
    },
    {
      kind: '문제', short: 'XML 화면', title: '화면 하나를 두 파일에 나눠 썼습니다',
      body: ['예전에는 화면의 모양을 <strong>XML</strong> 파일에 적었습니다. XML은 <code>&lt;TextView /&gt;</code>처럼 꺾쇠로 묶어 적는 글의 형식입니다. “여기에 글자 칸, 그 아래에 버튼”을 적어 두면 시스템이 읽어 화면을 만듭니다. 이 방식의 화면 조각을 뷰(View)라고 부릅니다.', '그런데 XML에는 모양만 있습니다. 책 제목을 넣는 일은 <strong>다른 파일의 코드</strong>가 합니다. 코드가 <code>title</code>이라는 이름표로 글자 칸을 찾아 글을 써 넣습니다. 화면 하나를 고치려고 두 파일을 오가고, 찾을 이름표와 칸의 종류도 서로 맞춰야 합니다. 코드에서 크기 같은 설정은 줄였습니다.'],
      ...SCREEN, things: { file: [-290, 0], ...SCREEN.things }, links: [['screen', 'file'], ...SCREEN.links], labels: { ...SCREEN.labels, file: 'XML 파일' },
      packets: [data('file', 'screen', 0.2, '모양'), ask('browser', 'screen', 1.6, '제목 넣기')],
      code: '<TextView android:id="@+id/title" />\n\n// 다른 파일에 있는 코틀린 코드\nfindViewById<TextView>(R.id.title)\n  .text = "별"',
      cards: [{ title: '책 화면을 이루는 것', cols: ['파일', '맡은 일'], lines: timeline([[['XML 파일', '글자 칸의 자리와 모양'], 1.2, '', ''], [['코틀린 파일', '칸을 찾아 “별” 넣기'], 2.6, '', '']]) }],
    },
    {
      kind: '해결', short: 'Compose', title: '화면도 코틀린으로 그립니다',
      body: ['<strong>Jetpack</strong>은 구글이 나눠 주는 안드로이드용 라이브러리 모음입니다. 자주 하는 일을 미리 만들어 둔 코드라, 필요한 것만 골라 앱에 함께 담습니다. 그 가운데 화면을 그리는 것이 <strong>Jetpack Compose</strong>이고, 보통 Compose라고 줄여 부릅니다. 이름이 같은 Docker의 Compose와는 다른 도구입니다.', '모양과 내용을 코틀린 파일 한 곳에 적습니다. 아래 코드는 “위에서 아래로(<code>Column</code>) 책 제목과 ‘담기’ 버튼을 놓아라”라고 읽습니다. 이름표로 칸을 찾아 고치는 일이 없습니다. 코틀린 문법을 그대로 쓰니 “책이 다 팔렸으면 버튼을 빼라”도 <code>if</code> 한 줄로 적습니다. 2021년에 정식 버전이 나왔고, 지금 구글이 권하는 방식입니다.'],
      ...SCREEN, packets: [data('browser', 'screen', 0.4, '모양, 제목')],
      code: 'Column {\n  Text(book.title)\n  Button(onClick = onAdd) {\n    Text("담기")\n  }\n}',
      cards: [{ title: '책 화면을 이루는 것', cols: ['파일', '맡은 일'], lines: timeline([[['코틀린 파일', '모양도 내용도 여기서'], 1.4, '한곳에']]) }],
    },
    {
      kind: '개념', short: '@Composable', title: '함수에 붙이는 이름표입니다',
      body: ['Compose에서는 화면 조각 하나를 함수 하나로 만듭니다. 함수 앞의 <strong>@Composable</strong>은 “이 함수는 화면을 그린다”고 Compose에 알리는 표시입니다. 화면을 그리는 함수는 앞의 <code>total</code>처럼 값을 돌려주지 않고, 받은 값으로 화면에 그림을 내놓습니다. 작은 조각을 불러 큰 화면을 만들고, 이름은 보통 대문자로 시작합니다.', '<strong>@Preview</strong>는 Android Studio에 “이 조각을 미리 보여 줘”라고 부탁하는 표시입니다. 견본으로 쓸 값 “별”을 넣어 두면, 폰이나 에뮬레이터를 켜지 않아도 편집기 옆에 그림이 나타납니다. 모양을 빨리 고칠 때 좋습니다. 서버에서 책을 받아 오는 일까지 보려면 Run으로 앱을 켜 봐야 합니다.'],
      ...row('laptop', 'browser'), labels: { browser: '코틀린 파일', laptop: 'Android Studio' }, packets: [data('browser', 'laptop', 0.4, '코드')], notes: [{ on: 'laptop', at: 1.6, text: '“별” 보임' }],
      code: '@Composable\nfun Title(name: String) { Text(name) }\n\n@Preview\n@Composable\nfun TitlePreview() { Title("별") }',
      cards: [{ title: '누가 읽는 표시인가', cols: ['표시', '읽는 쪽', '뜻'], lines: still(['@Composable', 'Compose', '화면을 그린다'], ['@Preview', 'Android Studio', '미리 보여 준다']) }],
    },
    {
      kind: '개념', short: '옛 방식', title: '자바와 XML도 아직 만납니다',
      body: ['회사에서 오래 쓴 앱이나 몇 년 전 글에는 자바와 XML 화면이 많습니다. <strong>한 앱에 섞어 쓸 수 있으니</strong> 한꺼번에 바꾸지 않고, 새 화면부터 Compose로 만들기도 합니다. 구글은 이제 옛 뷰에 새 기능을 넣지 않고 아주 중요한 문제만 고칩니다. 하지만 XML이 모두 옛것은 아닙니다. 앱의 소개서인 매니페스트는 지금도 XML로 적습니다.', '<strong>Flutter</strong>와 <strong>React Native</strong>라는 이름도 듣게 됩니다. 코드 한 벌로 안드로이드와 아이폰 앱을 함께 만들려고 쓰는 도구입니다. 언어도 달라서 Flutter는 다트, React Native는 주로 자바스크립트나 타입스크립트를 씁니다. 여기서는 안드로이드가 권하는 코틀린과 Compose로 만듭니다.'],
      things: {}, trays: [{ label: '오래된 서점 앱', at: [0, 0], lines: [['자바', ''], ['XML', ''], ['코틀린', 'new'], ['새 화면', 'new']].map(([c, state], i) => ({ cells: [c], at: 0.4 + i * 0.6, state })) }],
      cards: [{ title: '이런 것이 보이면', cols: ['보이는 것', '무엇인가'], lines: timeline([[['OrderActivity.java', '자바로 쓴 코드'], 0.4, '', ''], [['order.xml', '옛 방식의 화면'], 1, '', ''], [['BookScreen.kt', '코틀린으로 쓴 코드'], 1.6], [['@Composable', 'Compose로 그린 화면'], 2.2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '코틀린으로 쓰고 Compose로 그립니다',
      body: ['<dl class="terms"><dt>코틀린</dt><dd>구글이 안드로이드 앱에 먼저 권하는 언어</dd><dt>null</dt><dd>값이 없다는 표시. 있을 수 있으면 <code>?</code>를 붙인다</dd><dt>Jetpack</dt><dd>구글이 나눠 주는 라이브러리 모음</dd><dt>Compose</dt><dd>화면을 코틀린으로 그리는 도구</dd><dt>@Composable</dt><dd>화면을 그리는 함수라는 표시</dd></dl>', '그런데 책을 한 권 더 담으면, 이미 그린 화면의 숫자는 누가 고칠까요? 다음에는 값에 따라 바뀌는 화면을 만듭니다.'],
      ...SCREEN, packets: [data('browser', 'screen', 0.4, '모양, 제목')],
    },
  ],
};
