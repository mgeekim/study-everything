import { blocks, still, timeline } from '../kit.js';
import { back, call, give, legend, line, say } from './kit.js';

const CHAT = line('화면', '컴포넌트', '채팅 서버');

export const effect = {
  id: 'effect',
  title: 'effect와 key: 바깥과 맞추기',
  summary: '렌더 중에 하면 안 되는 일, effect와 정리, 두 번 도는 까닭, 필요 없는 effect, 늦게 온 답, key',
  legend,
  steps: [
    {
      kind: '개념', short: '깨끗한 렌더', title: '렌더하는 동안에는 셈만 합니다',
      body: ['컴포넌트 함수는 언제 몇 번 불릴지 모릅니다. React가 부르다 멈추고 다시 부를 수도 있습니다. 그래서 함수 안에서는 <strong>받은 값으로 모습을 셈하기만</strong> 합니다. 같은 값을 받으면 같은 모습이 나와야 합니다. 이런 함수를 순수하다고 합니다.', '함수 안에서 주문을 보내면 렌더할 때마다 주문이 갑니다. 사람이 눌러서 생긴 일은 <strong>누름을 받는 함수</strong>에 적습니다. 그러면 누른 만큼만 일어납니다.'],
      ...line('React', '컴포넌트', '서버'), packets: [call('React', '컴포넌트', 0, '렌더'), call('컴포넌트', '서버', 1, '주문'), call('React', '컴포넌트', 2.6, '렌더'), call('컴포넌트', '서버', 3.6, '주문')], notes: [say('컴포넌트', 4.6, '주문 두 번', undefined, 'bad')],
      code: 'function Buy() {\n  sendOrder();  // 렌더마다 주문한다\n  return <button onClick={sendOrder}>\n    주문</button>; // 누를 때만\n}',
    },
    {
      kind: '개념', short: 'effect', title: '화면에 나온 뒤 바깥과 맞춥니다',
      body: ['함께 쓰는 목록에 채팅이 있습니다. 채팅은 누가 눌러서가 아니라 <strong>화면에 보이는 동안</strong> 연결되어 있어야 합니다. 이렇게 React 바깥의 것과 맞추는 일을 <strong>effect</strong>에 적습니다. 커밋이 끝난 뒤에 실행됩니다.', '두 번째 칸의 배열은 effect가 쓰는 값의 목록입니다. 목록의 값이 바뀌면 effect를 다시 돌립니다. “언제 돌릴까”를 고르는 칸이 아닙니다. <strong>쓴 값은 모두 적습니다.</strong> 빼먹으면 옛 방에 연결된 채로 남습니다.'],
      ...CHAT, packets: [give('컴포넌트', '화면', 0, '커밋'), call('컴포넌트', '채팅 서버', 1.6, '연결'), back('채팅 서버', '컴포넌트', 2.9, '연결됨')],
      code: 'useEffect(() => {\n  const c = connect(room);\n  return () => c.close();\n}, [room]);',
      cards: [{ title: '차례', lines: timeline([['렌더', 0, '', ''], ['화면에 나옴', 1], ['effect 실행', 1.6], ['연결됨', 3.9]]) }],
    },
    {
      kind: '개념', short: '정리하기', title: '연결했으면 끊는 법도 적습니다',
      body: ['민지가 장보기 방에서 여행 방으로 옮깁니다. React는 effect가 돌려준 <strong>정리 함수</strong>를 먼저 불러 옛 방을 끊고, 새 방으로 다시 연결합니다. 화면에서 사라질 때도 정리 함수를 부릅니다.', '정리를 빼면 방을 옮길 때마다 연결이 <strong>하나씩 쌓입니다</strong>. 같은 말이 두 번 보이고 메모리가 늘어납니다. 연결은 끊기, 타이머는 멈추기, 듣기는 그만 듣기로 짝을 맞춥니다.'],
      ...CHAT, packets: [call('컴포넌트', '채팅 서버', 0, '장보기'), give('컴포넌트', '채팅 서버', 2.2, '끊음'), call('컴포넌트', '채팅 서버', 3.4, '여행')], notes: [say('컴포넌트', 1.4, '방을 옮김', 2.2)],
      cards: [{ title: '열린 연결', cols: ['방', '정리 있음', '정리 없음'], lines: [{ cells: ['장보기', '열림', '열림'], at: 1, state: 'new', note: '', then: [{ at: 3.2, cells: ['장보기', '닫힘', '열림'], state: 'bad', note: '쌓임' }] }, { cells: ['여행', '열림', '열림'], at: 4.4, state: 'new', note: '' }] }],
    },
    {
      kind: '개념', short: '두 번 돌기', title: '개발할 때 일부러 한 번 더 돌립니다',
      body: ['개발 중에 effect가 두 번 도는 것을 보고 고장이라 여기기 쉽습니다. <strong>엄격 모드</strong>(Strict Mode)가 일부러 연결하고, 끊고, 다시 연결해 봅니다. 정리를 제대로 적었는지 드러내려는 것입니다. 손님이 쓰는 배포판에서는 한 번만 합니다.', '그러니 “한 번만 돌게” 막는 표시를 넣으면 문제를 가릴 뿐입니다. 물어야 할 것은 “어떻게 한 번만 돌리지?”가 아니라 “<strong>끊었다 다시 이어도 괜찮은가?</strong>”입니다.'],
      ...CHAT, packets: [call('컴포넌트', '채팅 서버', 0, '연결'), give('컴포넌트', '채팅 서버', 1.4, '끊음'), call('컴포넌트', '채팅 서버', 2.8, '연결')],
      cards: [{ title: '개발할 때', cols: ['차례', '열린 연결'], lines: timeline([[['연결', '1개'], 1, '', ''], [['끊음', '0개'], 2.4, '', ''], [['다시 연결', '1개'], 3.8, '괜찮음']]) }],
    },
    {
      kind: '문제', short: '필요 없는 것', title: '셈할 수 있으면 effect가 아닙니다',
      body: ['남은 개수를 상태로 두고, items가 바뀌면 effect에서 개수를 고치는 코드를 자주 봅니다. 그러면 <strong>틀린 개수로 한 번</strong> 렌더하고, effect가 고친 뒤 또 렌더합니다. 느리고, 어긋날 틈도 생깁니다.', '셈할 수 있는 값은 <strong>렌더 중에 바로 셈합니다</strong>. 눌러서 생긴 일은 누름을 받는 함수에 적습니다. effect는 채팅, 지도, 타이머처럼 React가 모르는 바깥과 맞출 때만 남습니다.'],
      things: {}, trays: [blocks('effect로 맞추기', [['렌더', 'bad'], ['고침', 'checking'], ['렌더', 'new']], { step: 0.5 }), blocks('바로 셈하기', [['렌더', 'new']], { at: [0, -190], back: true, from: 2.6 })],
      code: '// 필요 없는 effect\nuseEffect(() => {\n  setLeft(count(items));\n}, [items]);\nconst left = count(items); // 이것이면 된다',
      cards: [{ title: '우유를 산 뒤 보이는 개수', cols: ['방법', '첫 렌더', '다음 렌더'], lines: timeline([[['effect', '3개', '2개'], 1.5, '두 번', 'bad'], [['바로 셈', '2개', '-'], 2.7, '한 번']]) }],
    },
    {
      kind: '문제', short: '늦은 답', title: '먼저 부탁한 답이 나중에 옵니다',
      body: ['검색 칸에 “우”를 치고 곧 “우유”를 칩니다. 부탁이 둘 나갔는데 “우”의 답이 더 늦게 오면, 칸에는 “우유”가 있고 아래에는 <strong>“우”의 결과</strong>가 보입니다. 이렇게 도착 순서에 따라 결과가 달라지는 것을 경쟁 상태라고 합니다.', '정리 함수에서 “이 답은 이제 필요 없음”이라고 표시하면 늦게 온 옛 답을 버립니다. 실제 앱에서는 저장해 두기, 다시 부탁하기까지 챙겨야 하니 <strong>자료를 가져오는 라이브러리</strong>나 프레임워크에 맡기는 편이 낫습니다.'],
      ...line('컴포넌트', '서버'), packets: [call('컴포넌트', '서버', 0, '우'), call('컴포넌트', '서버', 0.8, '우유'), back('서버', '컴포넌트', 2.2, '우유 답'), back('서버', '컴포넌트', 3.8, '우 답')], notes: [say('컴포넌트', 4.8, '옛 답은 버림')],
      code: 'let old = false;\nsearch(q).then((r) => {\n  if (!old) setResult(r);\n});\nreturn () => { old = true; };',
    },
    {
      kind: '문제', short: 'key', title: '줄을 번호로 부르면 짐이 뒤바뀝니다',
      body: ['목록을 그릴 때 줄마다 <code>key</code>를 붙입니다. React가 지난번의 어느 줄이 이번의 어느 줄인지 알아보는 <strong>이름표</strong>입니다. 여기에 0, 1, 2 같은 번호를 쓰면 맨 위에 “빵”을 넣는 순간 모든 줄의 번호가 밀립니다.', '우유 줄에 적어 둔 메모 “저지방”은 0번의 것이었습니다. 이제 0번은 빵이니 <strong>빵에 “저지방”</strong>이 붙습니다. 자료가 가진 변하지 않는 id를 쓰면 메모가 우유를 따라갑니다. 순서가 절대 바뀌지 않는 목록이라면 번호도 괜찮습니다.'],
      things: {}, trays: [{ label: '넣기 전', at: [0, 0], lines: [{ cells: ['우유'], state: 'new' }, { cells: ['달걀'] }] }, { label: '빵을 넣은 뒤', at: [0, -190], back: true, lines: [{ cells: ['빵'], at: 1.2, state: 'bad' }, { cells: ['우유'], at: 1.5 }, { cells: ['달걀'], at: 1.8 }] }],
      code: 'items.map((item) =>\n  <Item key={item.id} {...item} />)',
      cards: [{ title: '“저지방” 메모가 붙은 줄', cols: ['key', '넣기 전', '넣은 뒤'], lines: timeline([[['번호', '0 우유', '0 빵'], 2.4, '뒤바뀜', 'bad'], [['id', 'a1 우유', 'a1 우유'], 3.2, '따라감']]) }],
    },
    {
      kind: '요약', short: '정리', title: '렌더는 셈, 누름은 함수, 바깥은 effect',
      body: ['<dl class="terms"><dt>순수한 렌더</dt><dd>같은 값이면 같은 모습, 바깥은 건드리지 않음</dd><dt>effect</dt><dd>화면에 나온 뒤 React 바깥과 맞추는 일</dd><dt>정리 함수</dt><dd>다시 맞추기 전과 사라질 때 옛것을 끊는 일</dd><dt>key</dt><dd>목록의 줄을 알아보는 변하지 않는 이름표</dd></dl>', '이제 제대로 돌아갑니다. 그런데 오래된 휴대폰에서 여는 데 6초가 걸립니다. <strong>무엇부터</strong> 줄여야 할까요?'],
      ...CHAT, packets: [give('컴포넌트', '화면', 0, '커밋'), call('컴포넌트', '채팅 서버', 1.4, '연결')],
      cards: [{ title: '어디에 적을까', cols: ['일', '자리'], lines: still(['셈할 수 있는 값', '렌더 중'], ['눌러서 생긴 일', '누름 함수'], ['바깥과 맞추기', 'effect']) }],
    },
  ],
};
