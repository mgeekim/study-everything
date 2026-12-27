import { blocks, still, timeline } from '../kit.js';
import { back, call, checked, legend, line, say } from './kit.js';

export const life = {
  id: 'life',
  title: '수명: 쪽지는 주인보다 짧게',
  summary: '주인보다 오래 남은 참조, 함수가 돌려주는 참조, 수명 표시가 하는 말, 생략 규칙, 구조체 속의 참조',
  legend,
  steps: [
    {
      kind: '문제', short: '남은 쪽지', title: '주인이 떠났는데 쪽지가 남았습니다',
      body: ['안쪽 중괄호에서 만든 page를 바깥의 r이 빌렸습니다. 안쪽이 끝나면 주인 page는 치워집니다. 그런데 r은 여전히 그 자리를 가리킵니다. 이런 참조를 <strong>매달린 참조</strong>(dangling reference)라고 합니다.', '첫 레슨에서 본 “버린 자리” 사고입니다. C에서는 이대로 만들어지고 엉뚱한 값을 읽습니다. Rust는 “page가 충분히 <strong>오래 살지 않는다</strong>”고 말하며 막습니다.'],
      things: {}, trays: [{ label: 'page의 자리', at: [0, 0], lines: [{ cells: ['오늘'], at: 0.4, state: 'new', then: [{ at: 2, state: 'lost' }] }] }],
      code: 'let r;\n{\n  let page = String::from("오늘");\n  r = &page;\n} // page가 치워진다\nprintln!("{r}"); // r은 어디를 보나?',
      cards: [checked('컴파일러의 답', ['error[E0597]', 2.8, '', 'bad'], ['page가 충분히 오래 살지 않음', 3.1, '', 'bad'])],
    },
    {
      kind: '개념', short: '수명', title: '빌린 기간이 주인의 기간 안에 있나',
      body: ['참조를 쓸 수 있는 기간을 <strong>수명</strong>(lifetime)이라고 합니다. 컴파일러는 줄마다 “주인이 있는 동안”과 “빌린 것을 쓰는 동안”을 재서, <strong>빌린 기간이 주인의 기간 안에</strong> 들어가는지 봅니다.', '수명은 프로그램이 도는 동안 재는 시간이 아닙니다. 코드의 몇째 줄부터 몇째 줄까지인지입니다. 만들 때 다 확인하고 사라지므로, 도는 동안에는 <strong>아무 부담이 없습니다</strong>.'],
      things: {}, trays: [blocks('주인이 있는 줄', [['1줄', 'new'], ['2줄', 'new'], ['3줄', 'new'], ['4줄', 'new']], { step: 0.25 }), blocks('빌려 쓰는 줄', [['2줄', 'checking'], ['3줄', 'checking']], { at: [-95, -190], back: true, from: 1.8, step: 0.4 })],
      cards: [{ title: '기간 견주기', cols: ['', '줄'], lines: timeline([[['주인', '1~4'], 1.2, '', ''], [['빌림', '2~3'], 2.2, '', 'checking'], [['안에 들어가나?', '네'], 3, '됨']]) }],
    },
    {
      kind: '문제', short: '함수의 답', title: '돌려준 쪽지는 누구 것일까',
      body: ['두 글 가운데 긴 쪽을 돌려주는 함수입니다. 답은 a를 빌린 것일 수도, b를 빌린 것일 수도 있습니다. 부른 쪽은 답을 <strong>언제까지 써도 되는지</strong> 알아야 하는데, 함수의 첫 줄만 보아서는 알 수 없습니다.', '컴파일러는 함수의 속을 들여다보고 짐작하지 않습니다. 속을 고칠 때마다 부르는 쪽의 규칙이 몰래 바뀌면 곤란하기 때문입니다. 그래서 <strong>첫 줄에 적어 달라고</strong> 합니다.'],
      ...line('민지', '일기 앱'), packets: [call('민지', '일기 앱', 0, 'a, b'), back('일기 앱', '민지', 1.6, '긴 쪽')], notes: [say('민지', 2.8, '누구 것?', undefined, 'bad')],
      code: 'fn longer(a: &str, b: &str) -> &str {\n  if a.len() > b.len() { a } else { b }\n}',
      cards: [checked('컴파일러의 답', ['error[E0106]', 2.8, '', 'bad'], ['수명 표시가 빠졌음', 3.1, '', 'bad'])],
    },
    {
      kind: '해결', short: "'a의 뜻", title: '“답은 둘 다 살아 있는 동안만”',
      body: ["<code>'a</code>는 기간에 붙인 <strong>이름</strong>입니다. a와 b와 답에 같은 이름을 붙이면 “답은 a와 b가 <strong>둘 다 살아 있는 동안</strong>에만 쓸 수 있다”는 약속이 됩니다. 이름은 무엇이든 되지만 보통 짧게 'a라고 씁니다.", "이름을 붙인다고 값이 더 오래 살지는 않습니다. 있는 관계를 <strong>적어 줄 뿐</strong>입니다. 컴파일러는 이 약속으로 부르는 쪽을 확인합니다. 그래서 짧게 사는 b가 떠난 뒤 답을 쓰면, 실제로 답이 a였더라도 막습니다."],
      things: {}, trays: [blocks('a, b, 답의 기간', [['a 길다', 'new'], ['b 짧다', 'checking'], ['답 짧다', 'checking']], { stack: true, step: 0.8 })],
      code: "fn longer<'a>(a: &'a str, b: &'a str)\n  -> &'a str {\n  if a.len() > b.len() { a } else { b }\n}",
      cards: [{ title: '답을 쓸 수 있나', cols: ['때', '답'], lines: timeline([[['a와 b가 모두 있음', '쓸 수 있음'], 2.4], [['b가 떠난 뒤', '막힘'], 3, 'E0597', 'bad']]) }],
    },
    {
      kind: '개념', short: '생략', title: '뻔한 것은 적지 않아도 됩니다',
      body: ["지금까지 쓴 <code>fn first(s: &amp;str) -> &amp;str</code>에는 'a가 없었습니다. 받은 참조가 <strong>하나뿐</strong>이니 답도 당연히 그것을 빌린 것입니다. 이런 뻔한 모양은 컴파일러가 채웁니다. 생략 규칙이라고 합니다.", "메서드라면 <code>&amp;self</code>를 빌린 것으로 봅니다. 그래서 실제로 'a를 직접 쓸 일은 생각보다 적습니다. 컴파일러가 적어 달라고 할 때 “답은 <strong>어느 것을 빌린 것이지?</strong>”를 떠올리면 됩니다."],
      things: {}, trays: [blocks('직접 적어야 하나', [['하나 받음', 'new'], ['&self', 'new'], ['둘 받음', 'checking']], { stack: true })],
      code: "fn first(s: &str) -> &str\n// 컴파일러가 이렇게 채워 읽는다\nfn first<'a>(s: &'a str) -> &'a str",
      cards: [{ title: '답이 빌린 것', cols: ['받은 참조', '적어야 하나'], lines: timeline([[['하나', '아니요'], 0.6], [['&self와 다른 것', '아니요'], 1.2], [['둘, 답은 그중 하나', '네'], 1.8, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '구조체', title: '참조를 담은 물건은 오래 못 둡니다',
      body: ["구조체는 여러 값을 묶은 것입니다. 구조체 안에 참조를 담으면 그 구조체도 <strong>빌린 것</strong>이 됩니다. 원래 글이 떠나면 구조체도 쓸 수 없습니다. <code>struct Quote&lt;'a&gt;</code>라고 적어 표시합니다.", "잠깐 쓰고 버리는 것이라면 빌려 담는 편이 빠릅니다. 오래 들고 다닐 것이라면 <code>&amp;str</code> 대신 <code>String</code>을 담아 <strong>직접 주인이 되게</strong> 합니다. 처음에는 주인이 되는 쪽이 훨씬 편합니다."],
      things: {}, trays: [blocks('빌려 담음', [['글', 'new'], ['인용', 'checking']], { step: 0.6 }), blocks('직접 가짐', [['글', 'new'], ['사본', 'new']], { at: [0, -190], back: true, from: 2, step: 0.6 })],
      code: "struct Quote<'a> { text: &'a str }\n\nstruct Owned { text: String }",
      cards: [{ title: '무엇을 담을까', cols: ['담는 것', '좋은 때'], lines: timeline([[['&str', '잠깐 쓰고 버림'], 1, '', 'checking'], [['String', '오래 들고 다님'], 2.6]]) }],
    },
    {
      kind: '요약', short: '정리', title: '쪽지는 주인보다 먼저 버립니다',
      body: ["<dl class=\"terms\"><dt>수명</dt><dd>참조를 쓸 수 있는 코드의 범위</dd><dt>매달린 참조</dt><dd>주인이 떠난 자리를 가리키는 참조</dd><dt>'a</dt><dd>기간에 붙인 이름. 기간을 늘려 주지는 않음</dd><dt>생략 규칙</dt><dd>뻔한 수명을 컴파일러가 채우는 규칙</dd></dl>", '메모리의 자리는 이제 지킬 수 있습니다. 그런데 찾는 일기가 <strong>아예 없을 때</strong>, 파일이 열리지 않을 때는 어떻게 답해야 할까요?'],
      ...line('민지', '일기 앱'), packets: [call('민지', '일기 앱', 0, 'a, b'), back('일기 앱', '민지', 1.6, '긴 쪽')],
      cards: [{ title: '수명 오류를 만나면', lines: still('답은 누구를 빌린 것인가?', '주인이 먼저 떠나지 않나?', '차라리 String으로 가질까?') }],
    },
  ],
};
