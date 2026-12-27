import { blocks, still, timeline } from '../kit.js';
import { back, call, checked, legend, line, say, split } from './kit.js';

const LEND = split('일기장', '민지', '준호');

export const borrow = {
  id: 'borrow',
  title: '빌림: 보여 주고 돌려받기',
  summary: '참조, 여럿이 읽기, 혼자 쓰기, 함께 못 하는 까닭, 빌림이 끝나는 때, 조각 빌리기',
  legend,
  steps: [
    {
      kind: '해결', short: '빌려주기', title: '주인은 그대로 두고 보여 줍니다',
      body: ['값 앞에 <code>&amp;</code>를 붙이면 넘겨주지 않고 <strong>빌려줍니다</strong>. 함수는 일기를 읽고 돌려주고, 주인은 여전히 부른 쪽입니다. 이렇게 빌린 것을 <strong>참조</strong>라고 합니다. 진짜 값이 있는 곳을 가리키는 쪽지입니다.', '빌린 쪽은 주인이 아니니 끝나도 치우지 않습니다. 그래서 부른 뒤에도 일기를 계속 쓸 수 있습니다. 함수가 값을 <strong>보기만 한다면</strong> 넘겨받지 말고 빌리게 하는 것이 기본입니다.'],
      ...line('준호', '일기장'), packets: [call('준호', '일기장', 0.2, '&diary'), back('일기장', '준호', 1.6, '6')],
      code: 'fn read(d: &String) -> usize {\n  d.len()\n}\n\nlet n = read(&diary);\nprintln!("{diary} {n}"); // 잘 된다',
      cards: [{ title: 'diary의 주인', cols: ['때', '주인'], lines: timeline([[['부르기 전', '부른 쪽'], 0, '', ''], [['read 안', '부른 쪽'], 1.2, '빌림', 'checking'], [['부른 뒤', '부른 쪽'], 2.6, '그대로']]) }],
    },
    {
      kind: '개념', short: '여럿이 읽기', title: '읽기만 한다면 몇 명이든 됩니다',
      body: ['한 일기를 친구 여럿이 어깨 너머로 읽어도 글은 바뀌지 않습니다. 그래서 <code>&amp;</code>로 빌린 읽기는 <strong>몇이든 함께</strong> 할 수 있습니다. 공유 참조라고 합니다.', '대신 빌린 쪽은 고칠 수 없습니다. <code>&amp;diary</code>를 받은 함수가 글을 덧붙이려 하면 컴파일러가 막습니다. 함수의 모양만 보아도 “이 함수는 내 일기를 <strong>바꾸지 않는구나</strong>”를 알 수 있어 읽기 편합니다.'],
      ...LEND, packets: [call('민지', '일기장', 0, '읽기'), call('준호', '일기장', 0.4, '읽기'), back('일기장', '민지', 1.6, '글'), back('일기장', '준호', 2, '글')],
      cards: [{ title: '지금 빌려 간 것', cols: ['누가', '무엇을'], lines: timeline([[['민지', '읽기 &'], 1], [['준호', '읽기 &'], 1.4]]) }],
    },
    {
      kind: '개념', short: '혼자 쓰기', title: '고칠 때는 한 사람만 가집니다',
      body: ['고치려면 <code>&amp;mut</code>로 빌립니다. mut은 바꿀 수 있다(mutable)는 뜻입니다. 이렇게 빌린 동안에는 <strong>다른 누구도</strong> 그 값을 읽거나 쓸 수 없습니다. 주인도 마찬가지입니다. 배타 참조라고 합니다.', '두 사람이 같은 쪽에 동시에 쓰면 글이 엉킵니다. 규칙을 한 줄로 줄이면 이렇습니다. <strong>읽는 사람 여럿, 또는 쓰는 사람 하나.</strong> 둘을 함께 할 수는 없습니다. Rust에서 가장 중요한 규칙입니다.'],
      ...LEND, packets: [call('민지', '일기장', 0, '쓰기'), { ...call('준호', '일기장', 1.4, '쓰기'), stop: 0.6 }], notes: [say('일기장', 2.4, '민지가 쓰는 중', undefined, 'bad')],
      code: 'let a = &mut diary;\nlet b = &mut diary; // 막힌다\na.push(\'!\');',
      cards: [checked('컴파일러의 답', ['error[E0499]', 2.4, '', 'bad'], ['두 번째 &mut을 빌릴 수 없음', 2.7, 'a가 아직 씀', 'bad'])],
    },
    {
      kind: '문제', short: '왜 안 되나', title: '읽는 사이에 자리가 옮겨집니다',
      body: ['읽기만 하는 것인데 왜 쓰기와 함께 못 할까요? 목록의 첫 칸을 빌려 보고 있는데, 다른 줄이 목록에 하나를 더합니다. 자리가 모자라면 목록은 <strong>더 큰 자리로 이사</strong>합니다. 보고 있던 첫 칸은 이미 버린 자리입니다.', '다른 언어에서는 이런 코드가 만들어지고, 어떤 날은 되고 어떤 날은 이상한 값이 나옵니다. Rust는 만들 때 막습니다. 스레드가 하나뿐이어도 생기는 문제라, 이 규칙은 <strong>늘</strong> 지켜야 합니다.'],
      things: {}, trays: [{ label: '옛 자리', at: [0, 0], lines: ['1', '2', '3'].map((n, i) => ({ cells: [n], state: i ? '' : 'checking', then: [{ at: 1.4, state: i ? 'lost' : 'bad' }] })) }, { label: '새 자리', at: [0, -190], back: true, lines: ['1', '2', '3', '4'].map((n, i) => ({ cells: [n], at: 1.4 + i * 0.15, state: i === 3 ? 'new' : '' })) }],
      code: 'let first = &list[0]; // 첫 칸을 봄\nlist.push(4);         // 막힌다\nprintln!("{first}");',
      cards: [checked('컴파일러의 답', ['error[E0502]', 2.6, '', 'bad'], ['보는 중인 목록은 고칠 수 없음', 2.9, '', 'bad'])],
    },
    {
      kind: '개념', short: '끝나는 때', title: '마지막으로 쓴 곳에서 돌려줍니다',
      body: ['방금 코드는 줄의 순서만 바꾸면 됩니다. 첫 칸을 <strong>먼저 찍고</strong> 그다음에 더합니다. 빌림은 중괄호가 끝날 때까지가 아니라 <strong>마지막으로 쓴 곳</strong>에서 끝나기 때문입니다.', '그래서 막혔을 때 먼저 해 볼 일은 “빌린 것을 언제까지 쓰나?”를 보는 것입니다. 쓰는 줄을 앞으로 옮기거나, 필요한 숫자만 베껴 두면 풀리는 일이 많습니다.'],
      things: {}, trays: [{ label: 'first를 빌린 동안', at: [0, 0], stack: true, lines: [{ cells: ['빌림'], at: 0.4, state: 'checking', then: [{ at: 2.2, state: 'passed' }] }, { cells: ['찍기'], at: 1.2, state: 'checking', then: [{ at: 2.2, state: 'passed' }] }, { cells: ['더하기'], at: 2.4, state: 'new' }] }],
      code: 'let first = &list[0];\nprintln!("{first}"); // 여기서 돌려줌\nlist.push(4);        // 이제 된다',
      cards: [{ title: '빌림의 길이', cols: ['줄', 'first'], lines: timeline([[['1', '빌림'], 0.4, '', 'checking'], [['2', '마지막으로 씀'], 1.2, '', 'checking'], [['3', '돌려준 뒤'], 2.4, '됨']]) }],
    },
    {
      kind: '개념', short: '조각 빌리기', title: '일부만 가리켜 빌립니다',
      body: ['일기의 첫 글자만 필요할 때 새로 베낄 필요는 없습니다. 시작하는 곳과 길이만 적힌 쪽지를 빌리면 됩니다. 이것을 <strong>슬라이스</strong>라고 합니다. 글의 조각은 <code>&amp;str</code>, 목록의 조각은 <code>&amp;[T]</code>입니다.', '번호로 “3번째 글자”라고 적어 두면, 글을 지운 뒤에도 3이라는 숫자는 남아 엉뚱한 곳을 가리킵니다. 슬라이스는 원래 글을 빌린 것이라 <strong>쓰는 동안 원래 글을 지울 수 없습니다</strong>. 컴파일러가 둘을 묶어 봅니다.'],
      things: {}, trays: [{ label: '일기의 조각', at: [0, 0], lines: ['첫', '날', '바', '다'].map((n, i) => ({ cells: [n], then: i < 2 ? [{ at: 0.8, state: 'checking' }] : [] })) }],
      code: 'let word = first(&diary); // 조각을 빌림\ndiary.clear();            // 막힌다\nprintln!("{word}");',
      cards: [checked('컴파일러의 답', ['error[E0502]', 2, '', 'bad'], ['word가 아직 diary를 빌리고 있음', 2.3, '', 'bad'])],
    },
    {
      kind: '개념', short: '막혔을 때', title: '규칙과 싸우지 말고 모양을 바꿉니다',
      body: ['검사원이 거절하면 대개 <strong>누가 주인인지가 흐린</strong> 것입니다. 차례로 해 봅니다. 빌린 것을 빨리 쓰고 끝낼 수 있나? 넘겨줘도 되나? 필요한 부분만 빌릴 수 있나? 그래도 안 되면 clone으로 한 벌 더 만들고, 느리면 그때 고칩니다.', '검사원은 완벽하지 않습니다. 사람이 보기에 안전한 코드도 <strong>증명할 수 없으면</strong> 거절합니다. 위험한 것을 놓치는 것보다 낫다고 정한 것입니다. 서로가 서로를 가리키는 자료는 특히 만들기 까다로워서, 목록에 담고 번호로 가리키는 방법을 자주 씁니다.'],
      things: {}, trays: [blocks('해 볼 차례', [['빨리 끝내기', 'new'], ['넘겨주기', 'new'], ['나눠 빌리기', 'new'], ['clone', 'checking']], { stack: true })],
      cards: [{ title: '막힌 까닭과 풀기', cols: ['오류', '먼저 해 볼 것'], lines: timeline([[['E0382 넘긴 뒤 씀', '&로 빌려주기'], 0.6], [['E0499 두 번 고침', '차례로 고치기'], 1.4], [['E0502 읽다가 고침', '읽기를 먼저 끝내기'], 2.2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '여럿이 읽거나, 혼자 쓰거나',
      body: ['<dl class="terms"><dt>참조</dt><dd>넘겨받지 않고 빌려서 가리키는 것</dd><dt>공유 참조 &amp;</dt><dd>읽기만, 여럿이 함께</dd><dt>배타 참조 &amp;mut</dt><dd>고칠 수 있음, 한 번에 하나</dd><dt>슬라이스</dt><dd>글이나 목록의 일부를 빌린 것</dd></dl>', '빌린 쪽지가 주인보다 <strong>오래 남으면</strong> 어떻게 될까요? 첫 레슨의 “버린 자리” 사고가 바로 그것입니다.'],
      ...LEND, packets: [call('민지', '일기장', 0, '읽기'), call('준호', '일기장', 0.4, '읽기')],
      cards: [{ title: '함께 할 수 있나', cols: ['', '읽기', '쓰기'], lines: still(['읽기', '됨', '안 됨'], ['쓰기', '안 됨', '안 됨']) }],
    },
  ],
};
