import { marked, timeline } from '../kit.js';
import { back, call, legend, line, place, say, split } from './kit.js';

const COMMAND = line('담기 버튼', '담기 명령', '장바구니');
const later = (name, at, state = 'new', then = []) => ({ cells: [name], at, state, then });

export const behave = {
  id: 'behave',
  title: '할 일 나눠 맡기기',
  summary: '행동 패턴 넷: 전략, 템플릿 메서드, 상태, 커맨드와 되돌리기',
  legend,
  steps: [
    {
      kind: '문제', short: '길어지는 if', title: '할인이 늘 때마다 같은 곳을 고칩니다',
      body: ['아침 할인, 단골 할인, 생일 할인이 차례로 생겼습니다. 주문 코드의 <code>if</code>가 그때마다 한 줄씩 길어집니다. 비 오는 날 할인을 더하려고 이 함수를 열었다가, 잘 되던 생일 할인을 망가뜨릴 수도 있습니다.', '값을 정하는 <strong>방법</strong>은 계속 바뀌는데, 값을 받아 결제하는 주문은 그대로입니다. 바뀌는 것과 그대로인 것이 한 함수에 섞여 있습니다.'],
      things: {}, trays: [{ label: 'price 함수 속의 if', at: [0, 0], lines: ['아침', '단골', '생일', '비'].map((n, i) => (i < 3 ? { cells: [n], then: i === 2 ? [{ at: 1.8, state: 'bad' }] : [] } : later(n, 1, 'checking'))) }],
      code: 'if (morning) return won - 500;\nif (regular) return won * 0.9;\nif (birthday) return 0;\n// 비 오는 날은 또 여기에…',
      cards: [{ title: '비 오는 날 할인을 더한 뒤', cols: ['할인', '확인'], lines: marked([[['아침, 단골', '다시 해야 함'], 1.4, '', 'checking'], [['생일', '실수로 깨짐'], 1.8, '잘못됨', 'bad']]) }],
    },
    {
      kind: '해결', short: '전략', title: '방법을 떼어 내 바꿔 끼웁니다',
      body: ['할인 방법 하나하나를 “값을 넣으면 깎은 값을 주는” 부품으로 떼어 냅니다. 주문은 끼워진 부품에게 물어볼 뿐 어떤 할인인지 모릅니다. 이렇게 같은 일을 하는 <strong>여러 방법을 바꿔 끼우는 것</strong>이 <strong>전략</strong>입니다.', '비 오는 날 할인은 부품 하나를 더하면 되고, 생일 할인은 손대지 않습니다. 부품을 고르는 일은 주문을 쓰는 쪽이 합니다. 방법이 두 가지뿐이고 더 늘지 않을 것 같으면 <code>if</code> 하나가 더 읽기 쉽습니다.'],
      ...split('주문', '단골 할인', '아침 할인', [2.6], [-9, 2.5]), packets: [call('주문', '아침 할인', 0, '4500'), back('아침 할인', '주문', 1.3, '4000'), call('주문', '단골 할인', 3.1, '4500'), back('단골 할인', '주문', 4.4, '4050')], notes: [say('주문', 2.4, '바꿔 끼움', 3.3)],
      code: 'type Off = (won: number) => number;\nconst morning: Off = (w) => w - 500;\nconst regular: Off = (w) => w * 0.9;\n\nconst order = { off: morning };\norder.off = regular; // 바꿔 끼움',
    },
    {
      kind: '개념', short: '템플릿 메서드', title: '순서는 부모가, 한 칸은 자식이',
      body: ['라테도 홍차도 만드는 순서는 같습니다. 컵을 놓고, 우리고, 섞고, 뚜껑을 덮습니다. 다른 것은 <strong>섞는 칸</strong>뿐이라 라테는 우유를, 홍차는 레몬을 넣습니다. 부모 클래스가 전체 순서를 적고 다른 칸만 자식이 채우는 것이 <strong>템플릿 메서드</strong>입니다.', '부모가 순서대로 가다가 그 칸에서 자식의 메서드를 부릅니다. 앞에서 본 팩토리 메서드는 그 칸이 “만들기”인 경우입니다. 전략은 부품을 끼우는 합성이고, 이쪽은 <strong>상속</strong>이라 돌아가는 중에 바꿀 수 없습니다. 순서까지 자주 달라진다면 맞지 않습니다.'],
      things: {}, trays: [['라테', '우유', 0], ['홍차', '레몬', 0.3]].map(([label, mix, d], r) => ({ label, at: [0, r * -190], back: r === 1, lines: ['컵', '우리기', mix, '뚜껑'].map((n, i) => later(n, 0.4 + i * 0.8 + d, i === 2 ? 'new' : '')) })),
      code: 'abstract class Recipe {\n  make() {\n    return [this.cup(), this.brew(),\n      this.mix(), this.lid()];\n  }\n  abstract mix(): string; // 자식이 채움',
      cards: [{ title: '누가 적은 코드인가', cols: ['칸', '라테', '홍차'], lines: timeline([[['컵, 우리기', '부모', '부모'], 0.7, '같음', ''], [['섞기', '우유', '레몬'], 2.3, '저마다'], [['뚜껑', '부모', '부모'], 3.1, '같음', '']]) }],
    },
    {
      kind: '문제', short: '엉키는 상태', title: '버튼마다 지금 어떤 때인지 묻습니다',
      body: ['“취소” 버튼은 결제 전이면 그냥 지우고, 결제했으면 돈을 돌려주고, 제조 중이면 거절해야 합니다. “결제”와 “찾기” 버튼도 저마다 같은 질문을 합니다. <strong>메서드마다 상태를 묻는 <code>if</code></strong>가 되풀이됩니다.', '상태를 하나 더하면 버튼 수만큼 고칩니다. “준비됨”을 더하면서 취소 버튼만 고치지 않으면, 이미 나온 음료가 취소되는 식의 구멍이 생깁니다.'],
      things: {}, trays: ['결제', '취소', '찾기'].map((label, r) => ({ label: `${label} 버튼의 if`, at: [0, r * -290], stack: true, lines: ['결제 전', '제조 중', '준비됨'].map((n, i) => ({ ...(i < 2 ? { cells: [n] } : later(n, 0.6 + r * 0.7, r === 1 ? 'lost' : 'checking')) })) })),
      cards: [{ title: '“준비됨”을 더하려면', cols: ['고칠 메서드', '한 일'], lines: timeline([[['pay()', 'if 한 줄 더함'], 0.6, '', 'checking'], [['cancel()', '빠뜨림'], 1.3, '잘못됨', 'bad'], [['pickUp()', 'if 한 줄 더함'], 2, '', 'checking']]) }],
    },
    {
      kind: '해결', short: '상태', title: '지금의 상태가 대신 답합니다',
      body: ['상태 하나를 객체 하나로 만들고, 그 상태일 때 할 일을 모두 그 안에 적습니다. 주문은 <strong>지금 상태 객체에게 그대로 넘기기만</strong> 합니다. 이것이 <strong>상태</strong> 패턴입니다.', '결제 전 객체는 “결제”라는 부탁을 받으면 돈을 받고, 주문의 상태를 제조 중으로 바꿉니다. 그다음 취소를 누르면 똑같은 버튼인데도 제조 중 객체가 거절합니다. 새 상태는 객체 하나를 더하고, 그 상태로 넘어가는 곳만 이어 주면 됩니다. 상태가 두세 개이고 상태마다 다른 일이 하나뿐이면 <code>if</code>가 낫습니다.'],
      ...place({ 민지: [0, 290], 주문: [0, 0], '결제 전': [-290, 0], '제조 중': [0, -290] }, ['민지', '주문'], ['주문', '결제 전', undefined, [-9, 3.9]], ['주문', '제조 중', undefined, [3.9]]),
      packets: [call('민지', '주문', 0, '결제'), call('주문', '결제 전', 1.2, '결제'), back('결제 전', '주문', 2.7, '다음 상태'), call('민지', '주문', 4.2, '취소'), call('주문', '제조 중', 5.4, '취소'), back('제조 중', '주문', 6.7, '안 됨')], notes: [say('주문', 3.8, '제조 중으로', 5.2)],
      code: 'interface State {\n  cancel(o: Order): string;\n}\n// Order 안에서는 넘기기만 합니다\ncancel() {\n  return this.now.cancel(this); }',
    },
    {
      kind: '개념', short: '전략과 상태', title: '누가 바꾸는지가 다릅니다',
      body: ['둘 다 객체를 하나 갖고 있다가 일을 넘깁니다. 코드의 모양은 거의 같습니다. 다른 것은 <strong>누가, 왜 바꾸는가</strong>입니다.', '전략은 <strong>쓰는 쪽이 골라</strong> 끼웁니다. 아침 할인과 단골 할인은 서로를 모르고, 고른 뒤에는 보통 그대로 둡니다. 상태는 일이 진행되면서 <strong>스스로 다음으로 넘어갑니다</strong>. “결제 전” 다음은 “제조 중”이라는 순서가 있고, 어떤 상태는 다음 상태를 압니다. 뒤쪽 블록은 하나를 고르는 모습이고, 앞쪽 블록은 아래부터 차례로 넘어가는 모습입니다.'],
      things: {}, trays: [
        { label: '상태: 차례로 넘어감', at: [0, 0], stack: true, lines: ['결제 전', '제조 중', '준비됨'].map((n, i) => ({ cells: [n], then: [{ at: 0.4 + i * 1.2, state: 'checking' }, ...(i < 2 ? [{ at: 1.6 + i * 1.2, state: 'passed' }] : [])] })) },
        { label: '전략: 하나를 고름', at: [0, -290], stack: true, lines: ['아침', '단골', '생일'].map((n, i) => ({ cells: [n], then: i === 1 ? [{ at: 0.8, state: 'new' }] : [] })) },
      ],
      cards: [{ title: '모양은 같고 뜻이 다르다', cols: ['', '전략', '상태'], lines: timeline([[['누가 바꾸나', '쓰는 쪽', '객체 스스로'], 0.8, '', ''], [['서로를 아나', '모른다', '다음을 알기도 한다'], 1.6, '', ''], [['예', '할인 방법', '주문의 진행'], 2.8, '', '']]) }],
    },
    {
      kind: '개념', short: '커맨드', title: '부탁을 물건으로 만듭니다',
      body: ['버튼이 <code>cart.add(latte)</code>를 바로 부르면 그 부탁은 흔적 없이 끝납니다. 대신 “장바구니에 라테를 담아라”라는 <strong>부탁 자체를 객체로</strong> 만듭니다. 누구에게, 무엇을, 어떻게 할지가 다 들어 있어서 <code>run()</code>만 부르면 됩니다. 이것이 <strong>커맨드</strong>입니다.', '버튼은 장바구니를 몰라도 되고, 같은 명령을 단축키에도 붙일 수 있습니다. 물건이 되었으니 <strong>모아 두고, 나중에 하고, 되돌릴</strong> 수 있습니다. 바로 하고 끝낼 일이라면 메서드를 그냥 부르면 됩니다.'],
      ...COMMAND, packets: [call('담기 버튼', '담기 명령', 0, 'run'), call('담기 명령', '장바구니', 1.4, 'add')],
      cards: [{ title: '누가 무엇을 아나', cols: ['객체', '아는 것'], lines: timeline([[['담기 버튼', 'run()만 부르면 된다'], 0.2, '', ''], [['담기 명령', '장바구니에, 라테를, 담기'], 1, '', 'checking'], [['장바구니', '라테가 들어옴'], 2.4, '담김']]) }],
      code: 'const addLatte = {\n  run: () => cart.push(latte),\n  undo: () => cart.pop(),\n};\naddLatte.run();',
    },
    {
      kind: '개념', short: '되돌리기', title: '한 일을 쌓아 두고 거꾸로 꺼냅니다',
      body: ['명령마다 하는 방법 <code>run()</code>과 되돌리는 방법 <code>undo()</code>를 짝으로 적습니다. 명령을 실행할 때마다 기록에 쌓아 두면, 되돌리기는 <strong>맨 위의 명령을 꺼내 <code>undo()</code>를 부르는 일</strong>이 됩니다.', '그림에서 라테, 쿠키, 주스를 차례로 담은 뒤 되돌리기를 두 번 누르면 주스와 쿠키가 빠집니다. 되돌리기 버튼은 무엇을 담았는지 전혀 모릅니다. 모든 일이 되돌려지지는 않습니다. 이미 보낸 문자처럼 되돌릴 수 없는 일은 “취소 안내 보내기” 같은 다른 명령이 필요합니다.'],
      things: {}, trays: [
        { label: '장바구니', at: [0, 0], lines: ['라테', '쿠키', '주스'].map((n, i) => later(n, 0.3 + i * 0.6, 'new', i ? [{ at: i === 2 ? 2.8 : 3.8, state: 'lost' }] : [])) },
        { label: '실행한 명령', at: [0, -210], back: true, lines: ['담기 1', '담기 2', '담기 3'].map((n, i) => later(n, 0.3 + i * 0.6, '', i ? [{ at: i === 2 ? 2.6 : 3.6, state: 'checking' }, { at: i === 2 ? 3.2 : 4.2, state: 'hidden' }] : [])) },
      ],
      code: 'const done: Command[] = [];\nfunction run(c: Command) {\n  c.run(); done.push(c);\n}\nconst undo = () => done.pop()?.undo();',
      cards: [{ title: '되돌리기를 누르면', cols: ['누른 횟수', '꺼낸 명령', '남은 것'], lines: timeline([[['한 번', '주스 담기', '라테, 쿠키'], 2.8, '', 'checking'], [['두 번', '쿠키 담기', '라테'], 3.8, '', 'checking']]) }],
    },
    {
      kind: '요약', short: '정리', title: '방법, 칸, 상태, 부탁을 떼어 냈습니다',
      body: ['<dl class="terms"><dt>전략</dt><dd>방법을 부품으로 만들어 바꿔 끼웁니다</dd><dt>템플릿 메서드</dt><dd>순서는 부모가 적고 한 칸을 자식이 채웁니다</dd><dt>상태</dt><dd>지금 상태를 맡은 객체가 대신 답합니다</dd><dt>커맨드</dt><dd>부탁을 객체로 만들어 쌓고 되돌립니다</dd></dl>', '지금까지는 한 객체가 다른 한 객체에게 일을 맡겼습니다. 다음에는 여럿에게 알리고, 차례로 넘기고, 하나씩 돌아보는 방법을 봅니다.'],
      ...split('주문', '단골 할인', '아침 할인'), packets: [call('주문', '단골 할인', 0, '4500'), back('단골 할인', '주문', 1.3, '4050')],
    },
  ],
};
