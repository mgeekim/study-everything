import { blocks, still, timeline } from '../kit.js';
import { checked, give, legend, line, say, split } from './kit.js';

export const own = {
  id: 'own',
  title: '소유권: 주인은 하나',
  summary: '주인이 사라지면 함께 치워지는 값, 스택과 힙, 옮겨 가는 주인, 복사와 clone, 함수에 넘기기',
  legend,
  steps: [
    {
      kind: '개념', short: '주인', title: '일기장에는 주인이 한 명입니다',
      body: ['Rust에서는 모든 값에 <strong>주인</strong>이 있습니다. 주인은 그 값을 담은 변수입니다. 규칙은 셋입니다. 값마다 주인이 있다, 주인은 <strong>한 번에 하나</strong>다, 주인이 사라지면 값도 치워진다. 이것을 소유권이라고 합니다.', '주인이 사라지는 때는 정해져 있습니다. 변수를 만든 중괄호가 끝날 때입니다. 이 범위를 스코프라고 합니다. 치우라는 줄을 적지 않아도 컴파일러가 그 자리에 넣어 줍니다.'],
      things: {}, trays: [{ label: 'diary의 자리', at: [0, 0], lines: [{ cells: ['일기'], at: 0.8, state: 'new', then: [{ at: 3, state: 'lost' }] }] }],
      code: '{\n  let diary = String::from("일기");\n  println!("{diary}");\n} // diary가 끝나며 글도 치워진다',
      cards: [{ title: '일어난 일', lines: timeline([['주인 diary가 생김', 0.8], ['글을 화면에 찍음', 1.9, '', ''], ['중괄호가 끝나 치움', 3, '저절로', 'lost']]) }],
    },
    {
      kind: '개념', short: '스택과 힙', title: '작은 쪽지와 큰 창고',
      body: ['메모리에는 두 자리가 있습니다. <strong>스택</strong>은 책상 위에 쪽지를 쌓듯 쓰는 곳입니다. 크기가 정해진 값을 놓고, 함수가 끝나면 위에서부터 치웁니다. 아주 빠릅니다. <strong>힙</strong>은 창고입니다. 글처럼 크기가 바뀌는 것을 두고, 자리를 찾아 빌려야 합니다.', '<code>String</code>은 둘을 다 씁니다. 스택에는 <strong>글이 있는 곳, 길이, 빌린 크기</strong>가 적힌 쪽지가 있고, 진짜 글은 힙에 있습니다. 주인이 가진 것은 쪽지입니다. 잘못되는 일은 거의 힙에서 생깁니다.'],
      things: {}, trays: [blocks('스택의 쪽지', [['주소'], ['길이'], ['크기']], { step: 0.4 }), blocks('힙의 글', [['여', 'new'], ['행', 'new'], ['일', 'new'], ['기', 'new']], { at: [0, -190], back: true, from: 2, step: 0.25 })],
      cards: [{ title: 'String 쪽지 (예)', cols: ['칸', '값'], lines: timeline([[['주소', '힙의 0x5a0'], 0.4, '', ''], [['길이', '12바이트'], 0.8, '', ''], [['빌린 크기', '12바이트'], 1.2, '', '']]) }],
    },
    {
      kind: '문제', short: '쪽지가 둘', title: '쪽지만 베끼면 두 번 치우게 됩니다',
      body: ['<code>let b = a;</code>라고 쓰면 어떻게 될까요? 글까지 베끼면 느리니 쪽지만 베낀다고 해 봅시다. 이제 a와 b가 <strong>같은 글</strong>을 가리킵니다. 둘 다 주인이라면 끝날 때 둘 다 치우려 합니다.', '같은 자리를 두 번 치우는 것을 <strong>이중 해제</strong>라고 합니다. 첫 번째로 치운 뒤 다른 것이 놓였다면, 두 번째에는 남의 것을 치웁니다. C에서는 이런 코드가 그냥 만들어집니다.'],
      ...split('일기장', '민지', '준호'), packets: [give('민지', '일기장', 0, '치우기'), give('준호', '일기장', 1.6, '또 치우기')], notes: [say('일기장', 2.7, '없는데?', undefined, 'bad')],
      cards: [{ title: '주인이 둘이라면', cols: ['차례', '일어난 일'], lines: timeline([[['a가 끝남', '글을 치움'], 1.1, '', ''], [['b가 끝남', '또 치움'], 2.7, '사고', 'bad']]) }],
    },
    {
      kind: '해결', short: '이동', title: '넘겨주면 나는 더 쓸 수 없습니다',
      body: ['Rust에서 <code>let b = a;</code>는 주인을 <strong>옮깁니다</strong>. 쪽지가 b로 가고, a는 그때부터 쓸 수 없는 이름이 됩니다. 이것을 이동(move)이라고 합니다. 글은 힙에 그대로 있으니 아무리 길어도 빠릅니다.', '넘겨준 뒤 a를 쓰면 컴파일러가 막습니다. 주인이 늘 하나이니 치우는 것도 늘 한 번입니다. 오류 글에는 <strong>어느 줄에서 넘겼고 어느 줄에서 또 썼는지</strong>가 함께 나옵니다.'],
      ...line('민지', '준호'), packets: [give('민지', '준호', 0.4, '일기장')], notes: [say('민지', 1.6, '이제 빈손')],
      code: 'let a = String::from("일기");\nlet b = a;        // 주인이 b로\nprintln!("{a}");  // 여기서 막힌다',
      cards: [checked('컴파일러의 답', ['error[E0382]', 2.6, '', 'bad'], ['borrow of moved value: `a`', 2.9, '이미 넘김', 'bad'])],
    },
    {
      kind: '개념', short: '함수에 넘기기', title: '함수에 건네도 주인이 바뀝니다',
      body: ['함수에 값을 넣는 것도 넘겨주는 일입니다. <code>keep(diary)</code>라고 부르면 일기장은 함수의 것이 되고, 함수가 끝나면 <strong>거기서 치워집니다</strong>. 부른 쪽에서 다시 쓰려고 하면 막힙니다.', '처음 배울 때 가장 많이 막히는 곳입니다. 함수가 값을 돌려주게 해서 되받을 수도 있지만 번거롭습니다. 잠깐 보여 주기만 할 때 쓰는 방법이 <strong>빌려주기</strong>이고, 다음 레슨에서 봅니다.'],
      ...line('민지', '일기 앱'), packets: [give('민지', '일기 앱', 0.4, '일기장')], notes: [say('일기 앱', 1.8, '다 쓰고 치움')],
      code: 'fn keep(d: String) { println!("{d}"); }\n\nkeep(diary);\nprintln!("{diary}"); // 막힌다',
      cards: [checked('일기장의 주인', ['처음: 부른 쪽', 0, '', ''], ['keep 안: 함수', 1.4], ['keep이 끝남: 치워짐', 2.4, '', 'lost'], ['다시 쓰기', 3, 'E0382', 'bad'])],
    },
    {
      kind: '개념', short: '복사', title: '숫자는 그냥 베낍니다',
      body: ['숫자나 참·거짓처럼 스택에만 있는 작은 값은 옮기지 않고 <strong>베낍니다</strong>. 치울 힙이 없으니 둘이 되어도 문제가 없습니다. 이런 타입에는 <code>Copy</code>라는 표시가 붙어 있습니다.', '글까지 통째로 하나 더 필요하면 <code>a.clone()</code>이라고 <strong>직접 적습니다</strong>. 힙의 글을 새로 베끼니 길면 느립니다. 일부러 눈에 띄게 만들어, 값비싼 일이 몰래 일어나지 않게 했습니다. 막힐 때마다 clone을 붙이면 돌아가기는 하지만, 정말 두 벌이 필요한지 먼저 생각해 봅니다.'],
      things: {}, trays: [blocks('숫자 n과 m', [['7'], ['7', 'new']], { step: 0.6 }), blocks('일기 a와 b', [['일기'], ['일기', 'new']], { at: [0, -190], back: true, from: 2, step: 0.8 })],
      code: 'let n = 7;\nlet m = n;         // 베낌, n도 쓸 수 있다\nlet b = a.clone(); // 글까지 새로 베낌',
      cards: [{ title: '= 를 쓰면', cols: ['값', '일어나는 일'], lines: timeline([[['숫자, bool', '베낌'], 1], [['String, Vec', '주인이 옮겨 감'], 1.6, '', 'checking'], [['clone()', '통째로 베낌'], 2.8]]) }],
    },
    {
      kind: '개념', short: '메모리 말고도', title: '열어 둔 파일도 주인과 함께 닫힙니다',
      body: ['치워야 하는 것은 메모리만이 아닙니다. 열어 둔 파일, 네트워크 연결, 잠가 둔 자물쇠도 다 쓰면 돌려줘야 합니다. Rust에서는 이것들도 주인이 있어서 <strong>주인이 사라질 때 저절로</strong> 닫히고 풀립니다.', '치울 때 할 일은 <code>Drop</code>이라는 이름으로 적어 둡니다. 도중에 오류가 나서 함수를 빨리 빠져나가도 빠짐없이 돌아갑니다. 청소부가 있는 언어는 메모리는 치워 주지만 파일은 <strong>언제 닫힐지</strong> 정해 주지 않아서, 사람이 따로 챙겨야 합니다.'],
      ...line('일기 앱', '파일'), packets: [give('일기 앱', '파일', 0, '열기'), give('일기 앱', '파일', 1.4, '쓰기'), give('일기 앱', '파일', 3, '닫기')],
      code: '{\n  let mut f = File::create("d.txt")?;\n  f.write_all(b"diary")?;\n} // f가 끝나며 파일이 닫힌다',
      cards: [{ title: '주인이 사라질 때', lines: timeline([['파일: 닫힘', 4], ['자물쇠: 풀림', 4.2], ['메모리: 돌려줌', 4.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '주인이 하나라 한 번만 치웁니다',
      body: ['<dl class="terms"><dt>소유권</dt><dd>값마다 주인이 하나 있고, 주인이 사라지면 치워지는 규칙</dd><dt>이동</dt><dd>주인이 바뀌는 일. 옛 이름은 더 쓸 수 없음</dd><dt>Copy와 clone</dt><dd>작은 값은 저절로, 큰 값은 직접 적어 베끼기</dd><dt>스택과 힙</dt><dd>크기가 정해진 자리, 빌려 쓰는 자리</dd></dl>', '일기를 친구에게 보여 줄 때마다 아예 줘 버리고 되받아야 한다면 불편합니다. <strong>주인은 그대로 두고</strong> 잠깐 보여 줄 수는 없을까요?'],
      ...line('민지', '준호'), packets: [give('민지', '준호', 0.4, '일기장')],
      cards: [{ title: '값을 건네기 전에', lines: still('내가 뒤에 또 쓰나?', '안 쓰면 넘겨준다', '쓰면 빌려준다', '두 벌이 필요하면 clone') }],
    },
  ],
};
