import { marked, still, timeline } from '../kit.js';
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
      body: ['아침 할인, 단골 할인, 생일 할인이 차례로 생겼습니다. 값을 정하는 <code>price</code> 함수의 <code>if</code>가 그때마다 한 줄씩 길어집니다. 개발자가 비 오는 날 할인을 더하려고 이 함수를 열었다가, 잘 되던 생일 할인을 망가뜨릴 수도 있습니다. 그래서 다른 할인까지 모두 다시 확인해야 합니다.', '값을 깎는 <strong>방법</strong>은 계속 바뀌는데, 깎은 값으로 결제하는 일은 늘 그대로입니다. 바뀌는 것과 그대로인 것이 한 함수에 섞여 있습니다.'],
      things: {}, trays: [{ label: 'price 함수 속의 if', at: [0, 0], lines: [...marked([['아침', 1.6, '', 'checking'], ['단골', 1.6, '', 'checking'], ['생일', 2.4, '', 'bad']]), later('비', 0.6)] }],
      code: {
        TypeScript: 'if (morning) return won - 500;\nif (regular) return won * 0.9;\nif (birthday) return 0;\n// 비 오는 날은 또 여기에…',
        Python: 'if morning: return won - 500\nif regular: return won * 0.9\nif birthday: return 0\n# 비 오는 날은 또 여기에…',
        Java: 'if (morning) return won - 500;\nif (regular) return won * 9 / 10;\nif (birthday) return 0;\n// 비 오는 날은 또 여기에…',
        Kotlin: 'if (morning) return won - 500\nif (regular) return won * 9 / 10\nif (birthday) return 0\n// 비 오는 날은 또 여기에…',
      },
      cards: [{ title: '비 오는 날 할인을 더한 뒤', cols: ['할인', '확인'], lines: timeline([[['비', '새로 적음'], 0.6, '추가됨'], [['아침, 단골', '다시 해야 함'], 1.6, '', 'checking'], [['생일', '실수로 깨짐'], 2.4, '잘못됨', 'bad']]) }],
    },
    {
      kind: '해결', short: '전략', title: '방법을 떼어 내 바꿔 끼웁니다',
      body: ['할인 방법 하나하나를 따로 떼어 부품으로 만듭니다. 어느 부품이든 원래 값을 받으면 깎은 값을 돌려줍니다. 주문은 지금 끼워진 부품에게 “4500원이면 얼마?”라고 물을 뿐, 그것이 어떤 할인인지 모릅니다. 이렇게 같은 일을 하는 <strong>여러 방법을 바꿔 끼우는 것</strong>이 <strong>전략</strong>입니다.', '어떤 할인을 끼울지는 주문을 만드는 코드가 고릅니다. 비 오는 날 할인이 생기면 부품을 하나 더 만들면 되고, 생일 할인은 손대지 않습니다. 방법이 두 가지뿐이고 더 늘지 않을 것 같으면 <code>if</code> 하나가 더 읽기 쉽습니다.'],
      ...split('주문', '단골 할인', '아침 할인', [2.6], [-9, 2.5]), off: { browser: [-9, 2.6], ram: 2.5 }, // 끼우지 않은 할인은 흐리게
      packets: [call('주문', '아침 할인', 0, '4500원'), back('아침 할인', '주문', 1.3, '4000원'), call('주문', '단골 할인', 3.4, '4500원'), back('단골 할인', '주문', 4.7, '4050원')], notes: [say('주문', 2.4, '바꿔 끼움', 3.4)],
      code: {
        TypeScript: 'type Off = (won: number) => number;\nconst morning: Off = (w) => w - 500;\nconst regular: Off = (w) => w * 0.9;\nconst order = { off: morning };\norder.off = regular; // 바꿔 끼움\norder.off(4500); // 4050',
        Python: 'morning = lambda w: w - 500\nregular = lambda w: w * 0.9\norder = Order(off=morning)\norder.off = regular  # 바꿔 끼움\norder.off(4500)      # 4050.0',
        Java: 'interface Off { int price(int won); }\nOff morning = w -> w - 500;\nOff regular = w -> w * 9 / 10;\nvar order = new Order(morning);\norder.off = regular; // 바꿔 끼움\norder.off.price(4500); // 4050',
        Kotlin: 'val morning = { w: Int -> w - 500 }\nval regular = { w: Int -> w * 9 / 10 }\nval order = Order(off = morning)\norder.off = regular // 바꿔 끼움\norder.off(4500) // 4050',
      },
    },
    {
      kind: '문제', short: '베낀 순서', title: '순서를 바꾸면 음료마다 고칩니다',
      body: ['할인 문제는 전략으로 풀었습니다. 이번에는 음료를 만드는 코드를 봅시다. 라테와 홍차는 만드는 순서가 같고, 라테에는 우유를, 홍차에는 레몬을 넣는 것만 다릅니다. 그런데 개발자가 이 순서를 라테 클래스와 홍차 클래스에 <strong>똑같이 베껴</strong> 적어 두었습니다.', '어느 날 재료를 음료보다 나중에 넣기로 했습니다. 개발자가 라테만 고치고 홍차를 빠뜨리면, 홍차는 계속 예전 순서로 만들어집니다. 전략은 할인 방법을 통째로 바꿔 끼웠습니다. 여기서는 <strong>순서는 함께 쓰고 그 안의 한 칸만</strong> 달라야 합니다.'],
      things: {}, trays: [
        { label: '라테', at: [0, -170], lines: [{ cells: ['컵'] }, { cells: ['우유'], then: [{ at: 1, state: 'lost' }] }, { cells: ['음료'] }, later('우유', 1), { cells: ['뚜껑'] }] },
        { label: '홍차', at: [0, -340], lines: ['컵', '레몬', '음료', '뚜껑'].map((n, i) => ({ cells: [n], then: i === 1 ? [{ at: 2.4, state: 'bad' }] : [] })) },
      ],
      cards: [{ title: '재료를 나중에 넣기로 한 날', cols: ['클래스', '개발자가 한 일'], lines: timeline([[['라테', '순서를 고침'], 1, '새 순서'], [['홍차', '빠뜨림'], 2.4, '예전 순서', 'bad']]) }],
    },
    {
      kind: '해결', short: '템플릿 메서드', title: '순서는 부모가, 한 칸은 자식이',
      body: ['이번에는 컵을 놓고, 음료를 따르고, 재료를 넣고, 뚜껑을 덮는 순서를 부모 클래스에 한 번만 적습니다. 음료마다 다른 <strong>재료를 넣는 칸</strong>은 비워 둡니다. 순서가 또 바뀌어도 부모만 고치면 됩니다. 부모를 물려받은 라테는 빈칸에 우유를, 홍차는 레몬을 채웁니다. 이것이 <strong>템플릿 메서드</strong>입니다. 템플릿은 빈칸이 있는 틀을 말합니다.', '앞에서 본 팩토리 메서드는 그 빈칸이 “객체 만들기”인 경우입니다. 전략은 부품을 언제든 바꿔 끼우지만, 이쪽은 상속이라 라테 객체를 만든 뒤에는 그 칸을 바꿀 수 없습니다. 음료마다 순서까지 다르다면 맞지 않습니다.'],
      things: {}, trays: [['부모가 적은 순서', '?', 0.3, 0.3], ['라테', '우유', 1.4, 2.2], ['홍차', '레몬', 1.7, 3]].map(([label, mix, at, fill], r) => ({ label, at: [0, r * -170], lines: ['컵', '음료', mix, '뚜껑'].map((n, i) => (i === 2 ? later(n, fill, r ? 'new' : 'checking') : later(n, at, ''))) })),
      code: {
        TypeScript: 'abstract class Recipe {\n  make() { // 순서는 여기에만\n    return [this.cup(), this.pour(),\n      this.add(), this.lid()];\n  }\n  abstract add(): string; // 자식이 채움',
        Python: 'class Recipe(ABC):\n  def make(self):  # 순서는 여기에만\n    return [self.cup(), self.pour(),\n            self.add(), self.lid()]\n  @abstractmethod\n  def add(self): ...  # 자식이 채움',
        Java: 'abstract class Recipe {\n  List<String> make() { // 순서는 여기에만\n    return List.of(cup(), pour(),\n      add(), lid());\n  }\n  abstract String add(); // 자식이 채움',
        Kotlin: 'abstract class Recipe {\n  // 순서는 여기에만\n  fun make() = listOf(\n    cup(), pour(), add(), lid())\n  abstract fun add(): String // 자식이 채움',
      },
    },
    {
      kind: '문제', short: '엉키는 상태', title: '버튼마다 지금 어떤 때인지 묻습니다',
      body: ['주문은 “결제 전”이었다가 “제조 중”이 됩니다. 지금이 어느 때인지를 <strong>상태</strong>라고 합니다. 취소 버튼을 누르면 결제 전에는 그냥 지우고, 제조 중에는 거절해야 합니다. 결제 버튼과 찾기 버튼도 할 일이 상태마다 달라, 버튼마다 상태를 묻는 <code>if</code>가 되풀이됩니다.', '여기에 “준비됨”이라는 상태를 더하려면 <strong>버튼 수만큼 고쳐야</strong> 합니다. 개발자가 취소 버튼 하나를 빠뜨리면, 이미 다 만든 음료가 취소되는 일이 생깁니다.'],
      things: {}, trays: ['결제', '취소', '찾기'].map((label, r) => ({ label: `${label} 버튼의 if`, at: [0, r * -290], stack: true, lines: ['결제 전', '제조 중', '준비됨'].map((n, i) => ({ ...(i < 2 ? { cells: [n] } : later(n, 0.6 + r * 0.7, r === 1 ? 'lost' : 'new')) })) })),
      cards: [{ title: '“준비됨”을 더하려면', cols: ['고칠 곳', '한 일'], lines: timeline([[['결제 버튼', 'if 한 줄 더함'], 0.6, '추가됨'], [['취소 버튼', '빠뜨림'], 1.3, '잘못됨', 'bad'], [['찾기 버튼', 'if 한 줄 더함'], 2, '추가됨']]) }],
    },
    {
      kind: '해결', short: '상태', title: '지금의 상태가 대신 답합니다',
      body: ['이번에는 “결제 전”과 “제조 중”을 저마다 객체로 만들고, 그 상태일 때 버튼마다 할 일을 그 안에 적습니다. 주문은 버튼이 눌리면 <strong>지금 상태를 맡은 객체에게 넘기기만</strong> 합니다. 이것이 <strong>상태</strong> 패턴입니다.', '민지가 결제를 누르면 결제 전 객체가 돈을 받고, 주문의 상태를 제조 중으로 바꿉니다. 그다음 취소를 누르면 이번에는 제조 중 객체가 받아 거절합니다. 새 상태가 생기면 객체를 하나 더하고, 그 상태로 넘어가는 곳만 이어 줍니다. 상태가 두세 개이고 다르게 할 일이 하나뿐이면 <code>if</code>가 낫습니다.'],
      ...place({ 민지: [0, 290], 주문: [0, 0], '결제 전': [-290, 0], '제조 중': [0, -290] }, ['민지', '주문'], ['주문', '결제 전', undefined, [-9, 3.3]], ['주문', '제조 중', undefined, [3.3]]), off: { svc: 3.3, ram: [-9, 3.3] }, // 지금 상태가 아닌 객체는 흐리게
      packets: [call('민지', '주문', 0, '결제'), call('주문', '결제 전', 1.1, '결제'), back('결제 전', '주문', 2.2, '제조 중으로'), call('민지', '주문', 3.7, '취소'), call('주문', '제조 중', 4.8, '취소'), back('제조 중', '주문', 5.9, '안 됨')], notes: [say('주문', 3.2, '상태 바뀜', 4.6)],
      code: {
        TypeScript: 'class Order {\n  now: State = new Unpaid(); // 결제 전\n  // 지금 상태에게 넘기기만 합니다\n  pay() { this.now.pay(this); }\n  cancel() { this.now.cancel(this); }\n}',
        Python: 'class Order:\n  def __init__(self):\n    self.now = Unpaid()  # 결제 전\n  # 지금 상태에게 넘기기만 합니다\n  def pay(self): self.now.pay(self)\n  def cancel(self):\n    self.now.cancel(self)',
        Java: 'class Order {\n  State now = new Unpaid(); // 결제 전\n  // 지금 상태에게 넘기기만 합니다\n  void pay() { now.pay(this); }\n  void cancel() { now.cancel(this); }\n}',
        Kotlin: 'class Order {\n  var now: State = Unpaid() // 결제 전\n  // 지금 상태에게 넘기기만 합니다\n  fun pay() = now.pay(this)\n  fun cancel() = now.cancel(this)\n}',
      },
    },
    {
      kind: '개념', short: '전략과 상태', title: '누가 바꾸는지가 다릅니다',
      body: ['둘 다 객체를 하나 끼워 두고 일을 넘기기 때문에 코드의 모양은 거의 같습니다. 다른 것은 <strong>누가, 왜 바꾸는가</strong>입니다.', '전략은 <strong>쓰는 쪽이 하나를 골라</strong> 끼웁니다. 단골 할인을 끼웠다면 보통 그대로 두고, 할인끼리는 서로를 모릅니다. 상태는 일이 진행되면서 <strong>차례로 넘어갑니다</strong>. 결제가 끝나면 “결제 전” 객체가 다음 차례인 “제조 중”으로 바꾸는 식이라, 다음 상태를 아는 객체도 있습니다.'],
      things: {}, trays: [
        { label: '전략: 하나를 고름', at: [0, 0], stack: true, lines: marked([['아침', 0.5, '', 'passed'], ['단골', 0.5], ['생일', 0.5, '', 'passed']]) },
        { label: '상태: 차례로 넘어감', at: [0, -290], stack: true, lines: ['결제 전', '제조 중', '준비됨'].map((n, i) => ({ cells: [n], then: [{ at: 1.6 + i * 1.1, state: 'checking' }, ...(i < 2 ? [{ at: 2.7 + i * 1.1, state: 'passed' }] : [])] })) },
      ],
      cards: [{ title: '모양은 같고 뜻이 다르다', cols: ['', '전략', '상태'], lines: still(['예', '할인 방법', '주문의 진행'], ['누가 바꾸나', '쓰는 쪽', '주로 상태 객체'], ['서로를 아나', '모른다', '다음을 알기도 한다']) }],
    },
    {
      kind: '개념', short: '커맨드', title: '부탁을 물건으로 만듭니다',
      body: ['담기 버튼이 <code>cart.add(latte)</code>를 바로 부르면 라테는 담기지만, 어떤 부탁이었는지는 남지 않습니다. 그래서 “장바구니에 라테를 담아라”라는 <strong>부탁 자체를 객체로</strong> 만듭니다. 이것이 <strong>커맨드</strong>, 곧 명령입니다.', '버튼은 명령의 <code>run()</code>만 부르고, 장바구니에 라테를 담는 일은 명령이 시킵니다. 그래서 버튼은 장바구니를 몰라도 되고, 같은 명령을 단축키에도 붙일 수 있습니다. 부탁이 객체로 남아 있으니 모아 두거나, 나중에 하거나, 되돌릴 수도 있습니다. 바로 하고 끝낼 일이라면 메서드를 그냥 부르면 됩니다.'],
      ...COMMAND, packets: [call('담기 버튼', '담기 명령', 0, 'run'), call('담기 명령', '장바구니', 2, 'add 라테')], notes: [say('담기 명령', 1.1, '라테를 담아라')],
      cards: [{ title: '누가 무엇을 아나', cols: ['객체', '아는 것'], lines: timeline([[['담기 버튼', 'run()을 부르면 된다'], 0, '', ''], [['담기 명령', '어디에, 무엇을 담을지'], 1, '', 'checking'], [['장바구니', '담는 방법'], 3, '라테 담김']]) }],
      code: {
        TypeScript: 'const addLatte = {\n  run: () => cart.add(latte),\n  undo: () => cart.remove(latte),\n};\naddLatte.run(); // 버튼이 하는 일',
        Python: 'class AddLatte:\n  def run(self): cart.add(latte)\n  def undo(self): cart.remove(latte)\n\nadd_latte = AddLatte()\nadd_latte.run()  # 버튼이 하는 일',
        Java: 'var addLatte = new Command() {\n  public void run() {\n    cart.add(latte); }\n  public void undo() {\n    cart.remove(latte); }\n};\naddLatte.run(); // 버튼이 하는 일',
        Kotlin: 'val addLatte = object : Command {\n  override fun run() = cart.add(latte)\n  override fun undo() =\n    cart.remove(latte)\n}\naddLatte.run() // 버튼이 하는 일',
      },
    },
    {
      kind: '개념', short: '되돌리기', title: '한 일을 쌓아 두고 거꾸로 꺼냅니다',
      body: ['명령마다 하는 방법 <code>run()</code>과 되돌리는 방법 <code>undo()</code>를 짝으로 적습니다. 앱은 명령을 실행할 때마다 그 명령을 기록에 쌓아 둡니다. 되돌리기는 <strong>맨 위의 명령을 꺼내 <code>undo()</code>를 부르는 일</strong>입니다.', '라테, 쿠키, 주스를 차례로 담은 뒤 되돌리기를 두 번 누르면, 마지막에 담은 주스부터 빠지고 다음에 쿠키가 빠집니다. 되돌리기 버튼은 무엇을 담았는지 몰라도 됩니다. 모든 일을 되돌릴 수 있는 것은 아닙니다. 이미 보낸 문자는 거둘 수 없으니 “취소 안내 보내기” 같은 다른 명령이 필요합니다.'],
      things: {}, trays: [
        { label: '장바구니', at: [0, 0], lines: ['라테', '쿠키', '주스'].map((n, i) => later(n, 0.3 + i * 0.6, 'new', i ? [{ at: i === 2 ? 3 : 4.4, state: 'lost' }] : [])) },
        { label: '실행한 명령', at: [62, -260], stack: true, lines: ['라테 담기', '쿠키 담기', '주스 담기'].map((n, i) => later(n, 0.3 + i * 0.6, '', i ? [{ at: i === 2 ? 2.5 : 3.9, state: 'checking' }, { at: i === 2 ? 3 : 4.4, state: 'hidden' }] : [])) },
      ],
      code: {
        TypeScript: 'const done: Command[] = [];\nfunction run(c: Command) {\n  c.run(); done.push(c);\n}\nconst undo = () => done.pop()?.undo();',
        Python: 'done = []\ndef run(c):\n  c.run()\n  done.append(c)\ndef undo():\n  if done: done.pop().undo()',
        Java: 'Deque<Command> done =\n  new ArrayDeque<>();\nvoid run(Command c) {\n  c.run(); done.push(c);\n}\nvoid undo() {\n  if (!done.isEmpty())\n    done.pop().undo(); }',
        Kotlin: 'val done = mutableListOf<Command>()\nfun run(c: Command) {\n  c.run(); done.add(c)\n}\nfun undo() {\n  done.removeLastOrNull()?.undo()\n}',
      },
      cards: [{ title: '되돌리기를 누르면', cols: ['누른 횟수', '꺼낸 명령', '남은 것'], lines: timeline([[['한 번', '주스 담기', '라테, 쿠키'], 3, '', 'checking'], [['두 번', '쿠키 담기', '라테'], 4.4, '', 'checking']]) }],
    },
    {
      kind: '요약', short: '정리', title: '바뀌는 것을 떼어 맡겼습니다',
      body: ['<dl class="terms"><dt>전략</dt><dd>방법을 부품으로 만들어 바꿔 끼웁니다</dd><dt>템플릿 메서드</dt><dd>순서는 부모가 적고 빈칸은 자식이 채웁니다</dd><dt>상태</dt><dd>지금 상태를 맡은 객체가 대신 답합니다</dd><dt>커맨드</dt><dd>부탁을 객체로 만들어 쌓고 되돌립니다</dd></dl>', '지금까지는 한 객체가 다른 한 객체에게 일을 맡겼습니다. 다음에는 여럿에게 알리고, 차례로 넘기고, 하나씩 돌아보는 방법을 봅니다.'],
      ...split('주문', '단골 할인', '아침 할인', [-9], [-9, -8]), packets: [call('주문', '단골 할인', 0, '4500원'), back('단골 할인', '주문', 1.3, '4050원')], off: { ram: -9 },
    },
  ],
};
