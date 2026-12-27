import { marked, timeline } from '../kit.js';
import { back, call, give, legend, place, say, split, withGoods } from './kit.js';

const COUNTER = place({ 키오스크: [-290, 0], '주문 화면': [0, 290], '음료 공장': [0, 0], 라테: [0, -290] }, ['키오스크', '음료 공장'], ['주문 화면', '음료 공장'], ['음료 공장', '라테']);
const CALLERS = ['키오스크', '주문 화면', '전화 주문'];

export const create = {
  id: 'create',
  title: '객체 만들기 맡기기',
  summary: '생성 패턴 다섯: 팩토리 메서드, 추상 팩토리, 빌더, 프로토타입, 싱글턴',
  legend: withGoods,
  steps: [
    {
      kind: '문제', short: '흩어진 new', title: '컵 크기 하나에 세 곳이 깨집니다',
      body: ['<code>new</code>는 클래스로 객체를 새로 만드는 명령입니다(파이썬과 코틀린에서는 <code>new</code> 없이 <code>Latte()</code>라고 적습니다). 키오스크, 주문 화면, 전화 주문이 저마다 <code>new Latte()</code>로 라테를 만들었고, 잘 됐습니다. 어느 날 라테를 만들 때 컵 크기도 꼭 알려 주도록 바뀌었습니다. 그러자 <code>new Latte()</code>라고 적은 세 곳이 모두 깨졌습니다.', '<code>new Latte()</code>라고 적은 코드는 <strong>어느 클래스에 무엇을 넣어 만드는지</strong>까지 알고 있는 셈입니다. 그래서 만드는 방법이 바뀌면 그렇게 적은 곳을 전부 찾아 고쳐야 합니다. 객체를 만드는 일을 쓰는 일에서 떼어 놓는 패턴들을 <strong>생성 패턴</strong>이라고 합니다.'],
      legend, ...place({ 키오스크: [-290, 0], '주문 화면': [0, 290], '전화 주문': [290, 0], 라테: [0, 0] }, ['키오스크', '라테'], ['주문 화면', '라테'], ['전화 주문', '라테']),
      packets: CALLERS.flatMap((n, i) => [call(n, '라테', i * 0.3, 'new'), { ...call(n, '라테', 2.4 + i * 0.4, 'new'), stop: 0.6 }]), notes: [say('라테', 1.9, '컵 크기는요?', undefined, 'bad')],
      code: {
        TypeScript: 'new Latte();        // 전에는 됐습니다\nnew Latte("큰 컵"); // 이제 이래야 합니다',
        Python: 'Latte()         # 전에는 됐습니다\nLatte("큰 컵")  # 이제 이래야 합니다',
        Java: 'new Latte();        // 전에는 됐습니다\nnew Latte("큰 컵"); // 이제 이래야 합니다',
        Kotlin: 'Latte()         // 전에는 됐습니다\nLatte("큰 컵")  // 이제 이래야 합니다',
      },
      cards: [{ title: 'new Latte()라고 적은 곳', lines: CALLERS.map((n, i) => ({ cells: [n], then: [{ at: 1 + i * 0.3, state: 'new', note: '만들어짐' }, { at: 3 + i * 0.4, state: 'bad', note: '깨짐' }] })) }],
    },
    {
      kind: '해결', short: '만드는 함수', title: '만드는 일을 한곳에 맡깁니다',
      body: ['라테를 만드는 코드를 <code>makeDrink</code>라는 함수 하나로 모았습니다. 그림의 음료 공장이 이 함수입니다. 주문 화면과 키오스크는 “라테 주세요”라고 이름만 말하고, 완성된 라테를 받습니다. 컵 크기를 아는 곳은 음료 공장뿐이니 <strong>음료 공장 한 곳만</strong> 고치면 됩니다. 전화 주문도 똑같아서 그림에서는 뺐습니다.', '이렇게 만드는 일을 맡은 함수를 흔히 <strong>간단한 팩토리</strong>라고 부릅니다. 팩토리는 공장이라는 뜻입니다. GoF의 23가지에는 들지 않지만 자주 쓰고, 이것으로 충분할 때가 많습니다. 만드는 곳이 하나뿐이고 만드는 법도 간단하면 그냥 <code>new</code>를 쓰는 편이 읽기 쉽습니다.'],
      ...COUNTER, packets: [call('주문 화면', '음료 공장', 0, '라테'), call('음료 공장', '라테', 1.1, 'new 큰 컵'), give('음료 공장', '주문 화면', 2.3), call('키오스크', '음료 공장', 3.4, '라테'), call('음료 공장', '라테', 4.5, 'new 큰 컵'), give('음료 공장', '키오스크', 5.7)],
      code: {
        TypeScript: "function makeDrink(menu: string) {\n  if (menu === '홍차') return new Tea();\n  return new Latte('큰 컵');\n}",
        Python: "def make_drink(menu):\n  if menu == '홍차': return Tea()\n  return Latte('큰 컵')",
        Java: 'Drink makeDrink(String menu) {\n  if (menu.equals("홍차"))\n    return new Tea();\n  return new Latte("큰 컵");\n}',
        Kotlin: 'fun makeDrink(menu: String) =\n  if (menu == "홍차") Tea()\n  else Latte("큰 컵")',
      },
      cards: [{ title: '컵 크기 때문에 고칠 곳', lines: marked([['음료 공장', 2.1, '고침', 'checking'], ['주문 화면', 3.3, '그대로'], ['키오스크', 6.7, '그대로']]) }],
    },
    {
      kind: '개념', short: '팩토리 메서드', title: '무엇을 만들지는 자식이 정합니다',
      body: ['카페 지점이 둘로 늘었습니다. 주문을 받고, 음료를 만들고, 손님에게 주는 순서는 어느 지점이나 같습니다. 다른 것은 <strong>무엇을 만드는가</strong>뿐입니다. 서울점은 라테를, 제주점은 감귤 주스를 만듭니다.', '그래서 물려주는 쪽인 부모 클래스에는 순서를 적고, 만드는 자리는 <code>make()</code>라는 이름만 적어 비워 둡니다. 물려받는 쪽인 자식 클래스, 곧 서울점과 제주점이 그 빈칸을 채웁니다. 이것이 <strong>팩토리 메서드</strong>입니다. 새 지점이 생겨도 부모는 고치지 않습니다. 하지만 만드는 것 하나 때문에 클래스를 늘려야 하니, 이미 상속으로 나뉜 곳이 아니라면 앞의 만드는 함수가 더 가볍습니다.'],
      ...place({ 서울점: [-160, -200], 제주점: [-160, -400] }), trays: [
        { label: '부모 클래스', at: [0, 0], lines: ['받기', '?', '주기'].map((n, i) => ({ cells: [n], state: i === 1 ? 'passed' : '' })) },
        ...[['서울점', '라테', 0.8], ['제주점', '감귤', 2.6]].map(([label, drink, from], r) => ({ label, at: [0, (r + 1) * -200], lines: ['받기', drink, '주기'].map((n, i) => ({ cells: [n], at: i === 1 ? from + 0.8 : from, state: i === 1 ? 'new' : '' })) })),
      ],
      code: {
        TypeScript: 'abstract class Shop {\n  abstract make(): Drink; // 빈칸\n  order() { serve(this.make()); }\n}\nclass JejuShop extends Shop {\n  make() { return new Juice(); }\n}',
        Python: 'class Shop(ABC):\n  @abstractmethod\n  def make(self): ...  # 빈칸\n  def order(self): serve(self.make())\n\nclass JejuShop(Shop):\n  def make(self): return Juice()',
        Java: 'abstract class Shop {\n  abstract Drink make(); // 빈칸\n  void order() { serve(make()); }\n}\nclass JejuShop extends Shop {\n  Drink make() { return new Juice(); }\n}',
        Kotlin: 'abstract class Shop {\n  abstract fun make(): Drink // 빈칸\n  fun order() = serve(make())\n}\nclass JejuShop : Shop() {\n  override fun make() = Juice()\n}',
      },
      cards: [{ title: '빈칸 make()를 채운 것', cols: ['지점', '만드는 것'], lines: timeline([[['서울점', '라테'], 1.6, '채움'], [['제주점', '감귤 주스'], 3.4, '채움']]) }],
    },
    {
      kind: '개념', short: '추상 팩토리', title: '어울리는 것끼리 한 벌로 만듭니다',
      body: ['뜨거운 음료에는 종이컵과 막힌 뚜껑이, 차가운 음료에는 투명 컵과 빨대 뚜껑이 어울립니다. 컵과 뚜껑을 따로따로 만들면 종이컵에 빨대 뚜껑을 덮는 실수가 생깁니다. 그래서 <strong>함께 써야 하는 것들을 한 벌로</strong> 만들어 주는 객체를 둡니다. 이것이 <strong>추상 팩토리</strong>입니다.', '주문은 어느 세트에게나 똑같이 “컵 주세요, 뚜껑 주세요”라고 합니다. 뜨거운 세트를 차가운 세트로 바꿔 끼우면 컵과 뚜껑이 함께 바뀌니 짝이 어긋나지 않습니다. 새 세트를 더하기는 쉽습니다. 하지만 “컵 홀더도 주세요”처럼 만들 물건의 종류가 늘면 모든 세트를 고쳐야 합니다.'],
      ...split('주문', '차가운 세트', '뜨거운 세트', [3.3], [-9, 3.1]), off: { kubelet: [-9, 3.3], firewall: 3.1 },
      packets: [call('주문', '뜨거운 세트', 0, '컵, 뚜껑'), give('뜨거운 세트', '주문', 1.2, '종이컵'), give('뜨거운 세트', '주문', 2, '막힌 뚜껑'), call('주문', '차가운 세트', 3.6, '컵, 뚜껑'), give('차가운 세트', '주문', 4.8, '투명 컵'), give('차가운 세트', '주문', 5.6, '빨대 뚜껑')],
      notes: [say('차가운 세트', 3.2, '바꿔 끼움', 4.4)],
      code: {
        TypeScript: 'interface CupSet {\n  cup(): Cup;\n  lid(): Lid;\n}',
        Python: 'class CupSet(Protocol):\n  def cup(self) -> Cup: ...\n  def lid(self) -> Lid: ...',
        Java: 'interface CupSet {\n  Cup cup();\n  Lid lid();\n}',
        Kotlin: 'interface CupSet {\n  fun cup(): Cup\n  fun lid(): Lid\n}',
      },
      cards: [{ title: '한 벌로 받은 것', cols: ['세트', '컵', '뚜껑'], lines: timeline([[['뜨거운 세트', '종이컵', '막힌 뚜껑'], 3, '맞음'], [['차가운 세트', '투명 컵', '빨대 뚜껑'], 6.6, '맞음']]) }],
    },
    {
      kind: '개념', short: '빌더', title: '고를 것이 많으면 하나씩 말합니다',
      body: ['라테 하나에 샷 수, 우유 종류, 얼음, 시럽까지 고릅니다. 이것을 한꺼번에 넣으면 <code>new Drink(2, \'귀리\', true, false)</code>가 됩니다. <code>true</code>가 얼음을 넣으라는 말인지 시럽을 넣으라는 말인지, 읽는 사람은 알 수 없습니다.', '<strong>빌더</strong>는 고른 것을 이름과 함께 하나씩 받아 두는 객체입니다. 다 고르고 <code>build()</code>를 부르면 그때 완성된 음료를 내줍니다. 빠뜨린 것이 없는지 검사하기에도 좋은 때입니다. 타입스크립트의 <code>{ shots: 2 }</code>나 파이썬, 코틀린의 <code>shots=2</code>처럼 이름을 붙여 한 번에 넘겨도 됩니다. <strong>고를 것이 몇 개뿐이면</strong> 그쪽이 간단합니다.'],
      things: {}, trays: [{ label: '빌더가 받아 둔 것', at: [0, 0], stack: true, lines: [['컵', 0.3], ['샷 2개', 1], ['귀리 우유', 1.7], ['얼음', 2.4]].map(([n, at]) => ({ cells: [n], at, state: 'checking', then: [{ at: 3.4, state: 'new' }] })) }],
      code: {
        TypeScript: "const drink = new DrinkBuilder('라테')\n  .shots(2)\n  .milk('귀리')\n  .ice()\n  .build();",
        Python: "drink = (DrinkBuilder('라테')\n         .shots(2)\n         .milk('귀리')\n         .ice()\n         .build())",
        Java: 'Drink drink = new DrinkBuilder("라테")\n  .shots(2)\n  .milk("귀리")\n  .ice()\n  .build();',
        Kotlin: 'val drink = DrinkBuilder("라테")\n  .shots(2)\n  .milk("귀리")\n  .ice()\n  .build()',
      },
      cards: [{ title: '부른 순서', cols: ['부른 메서드', '생긴 일'], lines: timeline([[['shots(2)', '샷 2개를 받아 둠'], 1, '', ''], [["milk('귀리')", '귀리 우유를 받아 둠'], 1.7, '', ''], [['ice()', '얼음을 받아 둠'], 2.4, '', ''], [['build()', '라테를 내줌'], 3.4, '완성']]) }],
    },
    {
      kind: '개념', short: '프로토타입', title: '늘 마시던 주문을 복제합니다',
      body: ['빌더로도 고르는 일 자체는 줄지 않습니다. 민지는 늘 같은 라테에서 가끔 한 가지만 바꾸는데도 매번 처음부터 골라야 합니다. 그래서 늘 마시던 주문을 복제해 다른 곳만 고칩니다. 이렇게 <strong>이미 있는 객체를 본보기로 삼아 복제하는 것</strong>이 <strong>프로토타입</strong>입니다. 복제하는 일은 본보기 객체가 <code>clone()</code>으로 스스로 합니다. 그래서 부르는 쪽은 그 객체가 어떤 클래스인지 몰라도 됩니다.', '복제할 때는 객체가 가진 토핑 목록도 새로 만들어야 합니다. 두 주문이 목록 하나를 함께 쓰면, 오늘 주문에서 휘핑을 뺄 때 늘 마시던 주문에서도 휘핑이 사라집니다. 값이 몇 개뿐인 객체라면 복제하지 않고 새로 만드는 편이 쉽습니다.'],
      things: {}, trays: [{ label: '늘 마시던 주문', at: [0, 0], lines: ['라테', '샷', '휘핑'].map((n) => ({ cells: [n] })) }, { label: '오늘 주문', at: [0, -190], back: true, lines: ['라테', '샷', '휘핑'].map((n, i) => ({ cells: [n], at: 0.8 + i * 0.12, state: 'new', then: i === 2 ? [{ at: 2.4, state: 'lost' }] : [] })) }],
      code: {
        TypeScript: 'clone() { // 목록도 새로 만듭니다\n  return new Order([...this.toppings]);\n}\nconst today = usual.clone();\ntoday.toppings.pop();',
        Python: 'def clone(self):  # 목록도 새로 만듭니다\n  return Order(list(self.toppings))\n\ntoday = usual.clone()\ntoday.toppings.pop()',
        Java: 'public Order clone() { // 목록도 새로\n  return new Order(\n    new ArrayList<>(this.toppings));\n}\nOrder today = usual.clone();\ntoday.toppings.removeLast();',
        Kotlin: 'fun clone() = // 목록도 새로 만듭니다\n  Order(toppings.toMutableList())\n\nval today = usual.clone()\ntoday.toppings.removeLast()',
      },
      cards: [{ title: '복제한 뒤 휘핑을 빼면', cols: ['주문', '토핑'], lines: [{ cells: ['늘 마시던 주문', '샷, 휘핑'], then: [{ at: 2.6, state: 'new', note: '그대로' }] }, { cells: ['오늘 주문', '샷, 휘핑'], at: 0.8, state: '', then: [{ at: 2.4, state: 'checking', cells: ['오늘 주문', '샷'], note: '바뀜' }] }] }],
    },
    {
      kind: '개념', short: '싱글턴', title: '앱에 딱 하나만 있게 합니다',
      body: ['주문 번호는 어디서 주문하든 이어져야 합니다. 주문 화면과 키오스크가 번호표 객체를 따로 만들면 1번 손님이 둘 생깁니다. <strong>싱글턴</strong>은 객체를 <strong>하나만 만들고</strong>, 누구든 <code>Ticket.get()</code>으로 그 하나를 꺼내 쓰게 합니다.', '그림에서 번호표는 주문 화면이 처음 부를 때 만들어집니다. 다음에 키오스크가 부르면 새로 만들지 않고, 만들어 둔 번호표를 그대로 씁니다. 그래서 1번 다음에 2번이 나옵니다. 다른 코드가 <code>new Ticket()</code>으로 하나 더 만들지 못하도록, 객체를 만들 때 불리는 생성자를 <code>private</code>으로 막습니다.'],
      legend, ...place({ 키오스크: [-290, 0], '주문 화면': [0, 290], 번호표: [0, 0] }, ['키오스크', '번호표'], ['주문 화면', '번호표']), off: { controller: [-9, 1] },
      packets: [call('주문 화면', '번호표', 0, '번호?'), back('번호표', '주문 화면', 1.8, '1번'), call('키오스크', '번호표', 3, '번호?'), back('번호표', '키오스크', 4.8, '2번')],
      notes: [say('번호표', 1, '처음 만듦', 2.4), say('번호표', 4, '있던 것 씀', 5.4)],
      code: {
        TypeScript: 'class Ticket {\n  private static one?: Ticket;\n  private constructor() {}\n  static get() {\n    return this.one ??= new Ticket();\n  } }',
        Java: 'class Ticket {\n  private static final Ticket ONE =\n    new Ticket();\n  private Ticket() {}\n  static Ticket get() { return ONE; }\n}',
        Kotlin: 'class Ticket private constructor() {\n  companion object {\n    private val one = Ticket()\n    fun get() = one\n  } }',
      },
      cards: [{ title: '손님이 받은 번호', cols: ['주문한 곳', '번호'], lines: timeline([[['주문 화면', '1번'], 2.8], [['키오스크', '2번'], 5.8, '이어짐']]) }],
    },
    {
      kind: '문제', short: '싱글턴의 대가', title: '모두가 함께 쓰는 것이 되고 맙니다',
      body: ['싱글턴은 편한 만큼 말썽도 잦습니다. 코드가 맞는지 확인하는 작은 프로그램인 테스트를 둘 돌려 봅니다. 둘 다 첫 번호가 1번이기를 기대합니다. 그런데 테스트 1이 1번을 뽑고 나면, 테스트 2는 2번을 받아 실패합니다. 번호표가 하나뿐이라 <strong>앞에서 한 일이 그대로 남기</strong> 때문입니다. 또 어디서나 꺼내 쓸 수 있어, 누가 번호표를 쓰는지 겉으로 드러나지 않습니다.', '하나만 필요하다면 <strong>앱이 시작할 때 하나를 만들어 필요한 곳에 건네주면</strong> 됩니다. 테스트는 저마다 새것을 만들어 쓰면 됩니다. 이 방법은 일곱 번째 레슨에서 다시 봅니다. GoF의 한 사람인 에릭 감마도 2009년 인터뷰에서, 뺄 패턴을 고른다면 싱글턴이라고 말했습니다.'],
      legend, ...split('번호표', '테스트 1', '테스트 2'), packets: [call('테스트 1', '번호표', 0, '번호?'), back('번호표', '테스트 1', 1.2, '1번'), call('테스트 2', '번호표', 2.5, '번호?'), back('번호표', '테스트 2', 3.7, '2번')],
      notes: [say('테스트 2', 4.8, '1번이 아님', undefined, 'bad')],
      cards: [{ title: '첫 번호를 확인하는 테스트', cols: ['테스트', '기대', '받은 번호'], lines: timeline([[['테스트 1', '1번', '1번'], 2.2, '통과'], [['테스트 2', '1번', '2번'], 4.7, '실패', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '쓰는 쪽은 만드는 법을 모릅니다',
      body: ['<dl class="terms"><dt>팩토리 메서드</dt><dd>무엇을 만들지 자식 클래스가 정합니다</dd><dt>추상 팩토리</dt><dd>어울리는 것들을 한 벌로 만듭니다</dd><dt>빌더</dt><dd>고른 것을 하나씩 받아 마지막에 완성합니다</dd><dt>프로토타입</dt><dd>있는 객체를 복제해 고칩니다</dd><dt>싱글턴</dt><dd>하나만 만듭니다. 되도록 건네받는 쪽을 고릅니다</dd></dl>', '객체를 만들었으니 이제 이어 붙일 차례입니다. 다음에는 두 객체 사이에 하나를 더 세우는 네 가지 방법을 봅니다.'],
      ...COUNTER, packets: [call('주문 화면', '음료 공장', 0, '라테'), call('음료 공장', '라테', 1.1, 'new'), give('음료 공장', '주문 화면', 2.3)],
    },
  ],
};
