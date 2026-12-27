import { blocks, still, timeline } from '../kit.js';
import { back, call, give, legend, line, place, say } from './kit.js';

export const react = {
  id: 'react',
  title: 'React: 상태를 적으면 화면이 따라온다',
  summary: '손으로 고칠 때의 어긋남, 컴포넌트와 props, 상태, 렌더와 커밋, 스냅샷, 새 값으로 바꾸기',
  legend,
  steps: [
    {
      kind: '문제', short: '어긋난 화면', title: '목록은 고쳤는데 개수를 잊었습니다',
      body: ['장보기 목록에서 우유를 누르면 할 일이 셋입니다. 줄을 긋고, 맨 위의 “남은 것 3개”를 2로 바꾸고, 다 샀으면 “끝!”을 보여 줍니다. 코드로 하나하나 고치다가 <strong>한 곳을 잊으면</strong> 줄은 그어졌는데 숫자는 3입니다.', '화면이 커질수록 “이것이 바뀌면 저것도”가 늘어납니다. 문제는 솜씨가 아니라 <strong>같은 사실을 여러 곳에 적어 두고</strong> 사람이 맞추는 방식에 있습니다.'],
      things: {}, trays: [{ label: '고쳐야 할 곳', at: [0, 0], lines: [{ cells: ['줄'], then: [{ at: 0.8, state: 'new' }] }, { cells: ['개수'], then: [{ at: 2.4, state: 'bad' }] }, { cells: ['끝!'], then: [{ at: 1.6, state: 'new' }] }] }],
      code: "li.classList.add('done');\nif (left === 0) end.hidden = false;\n// count.textContent는 잊었다",
      cards: [{ title: '화면에 보이는 것', cols: ['곳', '보임', '맞는 값'], lines: timeline([[['우유', '줄 그음', '줄 그음'], 0.8], [['끝!', '숨김', '숨김'], 1.6], [['남은 것', '3개', '2개'], 2.4, '어긋남', 'bad']]) }],
    },
    {
      kind: '해결', short: '상태에서 화면', title: '사실은 한 곳에 두고 화면을 셈합니다',
      body: ['React는 거꾸로 생각합니다. “무엇을 샀나”라는 사실만 <strong>상태</strong>(state)로 적어 둡니다. 그리고 “이런 상태면 화면은 이렇다”라는 함수를 씁니다. 상태가 바뀌면 React가 함수를 다시 불러 화면을 맞춥니다.', '남은 개수는 따로 적어 두지 않고 <strong>그때그때 셉니다</strong>. 적어 둔 곳이 하나뿐이니 어긋날 수가 없습니다. 누를 때 하는 일도 “줄을 긋고 숫자를 고치고”가 아니라 “우유는 샀음”이라고 적는 것 하나입니다.'],
      ...place({ '민지': [-290, 0], '상태': [0, 0], 'React': [0, -290], '화면': [290, -290] }, ['민지', '상태'], ['상태', 'React'], ['React', '화면']), packets: [give('민지', '상태', 0, '우유 샀음'), give('상태', 'React', 1.5, '바뀜'), give('React', '화면', 3, '새 모습')],
      code: 'const left = items\n  .filter((i) => !i.done).length;\nreturn <p>남은 것 {left}개</p>;',
    },
    {
      kind: '개념', short: '컴포넌트', title: '화면 조각을 돌려주는 함수입니다',
      body: ['<strong>컴포넌트</strong>는 화면의 한 조각을 돌려주는 함수입니다. 목록 한 줄을 <code>Item</code>으로 만들어 두면 우유, 달걀, 두부에 다시 씁니다. 함수 안에 HTML처럼 생긴 글은 JSX라는 표기이고, 만들 때 평범한 자바스크립트로 바뀝니다.', '부르는 쪽이 넘겨주는 값을 <strong>props</strong>라고 합니다. 받은 쪽은 읽기만 하고 고치지 않습니다. 고치고 싶으면 주인에게 부탁합니다. 그래서 값은 위에서 아래로 흐르고, 이상한 값이 보이면 위로 거슬러 올라가 찾으면 됩니다.'],
      things: {}, trays: [blocks('List가 부른 Item', [['우유', 'new'], ['달걀', 'new'], ['두부', 'new']], { step: 0.7 })],
      code: 'function Item({ name, done }) {\n  return <li>{done ? <s>{name}</s>\n    : name}</li>;\n}\n<Item name="우유" done={true} />',
      cards: [{ title: 'Item이 받은 props', cols: ['name', 'done', '보이는 것'], lines: timeline([[['우유', 'true', '줄 그은 우유'], 0.4], [['달걀', 'false', '달걀'], 1.1], [['두부', 'false', '두부'], 1.8]]) }],
    },
    {
      kind: '개념', short: '렌더와 커밋', title: '새로 셈하고, 달라진 곳만 고칩니다',
      body: ['상태가 바뀌면 두 걸음을 거칩니다. 먼저 React가 컴포넌트 함수를 불러 “이번 화면은 이래야 한다”를 받습니다. 이것이 <strong>렌더</strong>입니다. 아직 화면은 그대로입니다. 그다음 지난번과 견주어 <strong>달라진 DOM만</strong> 고칩니다. 이것이 <strong>커밋</strong>입니다.', '그래서 “다시 렌더한다”가 “화면을 통째로 다시 그린다”는 뜻은 아닙니다. 다만 함수를 부르고 견주는 일도 공짜가 아닙니다. 컴포넌트가 수천 개면 이 셈만으로 느려질 수 있습니다.'],
      ...line('컴포넌트', 'React', 'HTML 나무'), packets: [call('React', '컴포넌트', 0, '렌더'), back('컴포넌트', 'React', 1.2, '새 모습'), give('React', 'HTML 나무', 3.4, '우유 줄만')], notes: [say('React', 2.3, '견주는 중', 3.4)],
      cards: [{ title: '지난번과 견주기', cols: ['줄', '지난번', '이번'], lines: timeline([[['우유', '우유', '줄 그은 우유'], 2.4, '고침'], [['달걀', '달걀', '달걀'], 2.7, '그대로', ''], [['두부', '두부', '두부'], 3, '그대로', '']]) }],
    },
    {
      kind: '문제', short: '스냅샷', title: '세 번 더했는데 1만 늘었습니다',
      body: ['<code>setN(n + 1)</code>을 세 번 불렀는데 1만 늘어납니다. 렌더 한 번 안에서 <code>n</code>은 <strong>찍어 둔 사진</strong>처럼 바뀌지 않기 때문입니다. n이 0인 렌더에서는 세 번 모두 “1로 해 줘”라고 부탁한 셈입니다.', 'React는 누르기 하나가 끝날 때까지 부탁을 모았다가 한 번만 렌더합니다. 앞의 결과에 이어 더하려면 <strong>함수를 넘깁니다</strong>. “지금 값이 무엇이든 1을 더해 줘”라는 뜻이라 세 번이면 3이 늘어납니다.'],
      ...place({ '컴포넌트': [0, 0], '상태': [0, -290] }, ['컴포넌트', '상태']), packets: [give('컴포넌트', '상태', 0, '1로'), give('컴포넌트', '상태', 0.6, '1로'), give('컴포넌트', '상태', 1.2, '1로')], notes: [say('상태', 2.4, 'n은 1', undefined, 'bad')],
      code: 'setN(n + 1);  // 0 + 1\nsetN(n + 1);  // 0 + 1\nsetN(n + 1);  // 0 + 1, 결과 1\n// 이어서 더하려면\nsetN((v) => v + 1);',
      cards: [{ title: '세 번 부른 뒤', cols: ['넘긴 것', '결과'], lines: timeline([[['n + 1', '1'], 2.4, '', 'bad'], [['v => v + 1', '3'], 3.4]]) }],
    },
    {
      kind: '문제', short: '몰래 고치기', title: '속을 고치면 React가 모릅니다',
      body: ['목록에 두부를 넣으려고 <code>items.push(tofu)</code>를 하고 <code>setItems(items)</code>를 불렀습니다. 화면이 그대로입니다. React는 <strong>같은 배열인지</strong>만 봅니다. 상자가 같으니 바뀐 것이 없다고 여깁니다.', '그래서 고치지 않고 <strong>새로 만들어</strong> 넘깁니다. <code>[...items, tofu]</code>는 옛것을 베끼고 하나를 더한 새 배열입니다. 옛 배열이 그대로 남으니 되돌리기도 쉽습니다. 속의 물건까지 모두 베끼지 않고 바뀐 것만 새로 만들면 됩니다.'],
      things: {}, trays: [blocks('같은 배열', [['우유', ''], ['달걀', ''], ['두부', 'bad']], { step: 0.4 }), blocks('새 배열', [['우유', ''], ['달걀', ''], ['두부', 'new']], { at: [0, -190], back: true, from: 2.4, step: 0.4 })],
      code: 'items.push(tofu);\nsetItems(items);          // 그대로다\nsetItems([...items, tofu]); // 바뀐다',
      cards: [{ title: 'React가 보는 것', cols: ['넘긴 것', '지난번과'], lines: timeline([[['items', '같은 배열'], 1.6, '넘어감', 'bad'], [['[...items, tofu]', '다른 배열'], 3.4, '렌더']]) }],
    },
    {
      kind: '개념', short: '상태의 자리', title: '함께 쓰는 값은 위로 올립니다',
      body: ['위쪽의 개수와 아래쪽의 목록이 같은 자료를 봅니다. 둘이 저마다 상태를 가지면 처음의 어긋남이 되살아납니다. 그래서 <strong>둘을 모두 품은 부모</strong>가 상태를 갖고 아래로 내려 줍니다.', '반대로 한 곳에서만 쓰는 값은 그곳에 둡니다. 입력 중인 글자를 맨 위에 두면 글자 하나에 온 화면이 다시 렌더됩니다. 여러 층을 거쳐 내려야 하면 <strong>컨텍스트</strong>로 건너뛸 수 있지만, 먼저 두 층쯤은 그냥 넘기는 편이 읽기 쉽습니다.'],
      things: {}, trays: [blocks('App 아래의 조각', [['App', 'new'], ['개수', ''], ['목록', ''], ['입력', 'checking']], { stack: true })],
      cards: [{ title: '어디에 둘까', cols: ['값', '쓰는 곳', '둘 자리'], lines: timeline([[['items', '개수, 목록', 'App'], 1.6], [['입력 중 글자', '입력', '입력'], 2.2, '', 'checking'], [['남은 개수', '개수', '두지 않고 셈'], 2.8, '', '']]) }],
    },
    {
      kind: '요약', short: '정리', title: '사실만 적고 화면은 맡깁니다',
      body: ['<dl class="terms"><dt>컴포넌트</dt><dd>화면 조각을 돌려주는 함수</dd><dt>props</dt><dd>부모가 내려 주는 읽기만 하는 값</dd><dt>상태</dt><dd>바뀌면 다시 렌더하게 하는, 컴포넌트의 기억</dd><dt>렌더와 커밋</dt><dd>새 모습을 셈하는 일과 달라진 DOM을 고치는 일</dd></dl>', '그런데 화면 밖의 일도 있습니다. 서버에서 목록을 가져오고 채팅에 연결하는 일은 <strong>어디에</strong> 적어야 할까요?'],
      ...line('컴포넌트', 'React', 'HTML 나무'), packets: [call('React', '컴포넌트', 0, '렌더'), back('컴포넌트', 'React', 1.2, '새 모습'), give('React', 'HTML 나무', 2.6, '다른 곳만')],
      cards: [{ title: '상태를 만들기 전에', lines: still('다른 값으로 셈할 수 있나?', '누가 함께 쓰나?', '새 값으로 바꾸고 있나?') }],
    },
  ],
};
