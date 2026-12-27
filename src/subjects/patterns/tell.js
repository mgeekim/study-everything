import { timeline } from '../kit.js';
import { back, call, give, legend, line, pass, place, say } from './kit.js';

const READY = place({ 알림: [-290, 0], 주문: [0, 0], '주방 화면': [0, -290], 적립: [290, 0] }, ['주문', '알림'], ['주문', '주방 화면'], ['주문', '적립']);

export const tell = {
  id: 'tell',
  title: '알리고, 넘기고, 돌아보기',
  summary: '행동 패턴 일곱: 옵서버, 중재자, 책임 연쇄, 이터레이터, 메멘토, 비지터, 인터프리터',
  legend,
  steps: [
    {
      kind: '문제', short: '묻고 또 묻기', title: '다 됐는지 계속 물어봅니다',
      body: ['음료가 준비되면 손님에게 알림을 보내야 합니다. 그런데 알림을 보내는 객체는 음료가 언제 준비되는지 몰라, 주문에게 “됐어요?”라고 <strong>계속 물어봅니다</strong>. 대부분은 헛걸음입니다. 그렇다고 띄엄띄엄 물으면 준비된 것을 늦게 압니다.', '거꾸로 주문이 알림을 직접 부르게 할 수도 있습니다. 하지만 적립과 주방 화면도 그 소식이 필요해지면, 그때마다 주문 코드를 또 고쳐야 합니다. 주문이 소식을 받을 곳을 모두 외우게 되는 것입니다.'],
      ...line('알림', '주문'), packets: [0, 2.2, 4.4].flatMap((at, i) => [call('알림', '주문', at, '됐어요?'), back('주문', '알림', at + 1.1, i === 2 ? '네' : '아직')]),
      cards: [{ title: '물어본 횟수', cols: ['차례', '답'], lines: timeline([[['첫 번째', '아직'], 2.1, '헛걸음', 'passed'], [['두 번째', '아직'], 4.3, '헛걸음', 'passed'], [['세 번째', '네'], 6.5, '이제 앎']]) }],
    },
    {
      kind: '해결', short: '옵서버', title: '신청해 두면 때가 됐을 때 알려 줍니다',
      body: ['알림, 주방 화면, 적립이 주문에게 “준비되면 불러 주세요”라고 <strong>미리 신청</strong>합니다. 주문은 신청한 쪽을 목록에 적어 두었다가, 음료가 준비되면 목록을 돌며 모두에게 알립니다. 소식을 기다리며 지켜보는 쪽을 <strong>옵서버</strong>(관찰자)라고 하고, 이 패턴의 이름이 되었습니다.', '소식이 필요한 곳이 더 생겨도 그쪽에서 신청만 하면 되고, 주문 코드는 그대로입니다. 다만 화면을 닫을 때 신청을 취소하지 않으면 주문은 없어진 화면도 계속 부릅니다. 소식을 받을 곳이 늘 하나라면 직접 부르는 편이 분명합니다.'],
      ...READY, packets: ['알림', '주방 화면', '적립'].flatMap((n, i) => [call(n, '주문', i * 0.4, '신청'), call('주문', n, 3.4 + i * 0.4, '준비됨')]), notes: [say('주문', 2.5, '음료 준비됨')],
      cards: [{ title: '주문이 가진 목록', cols: ['신청한 쪽'], lines: ['알림', '주방 화면', '적립'].map((n, i) => ({ cells: [n], at: 1 + i * 0.4, note: '기다림', then: [{ at: 4.4 + i * 0.4, state: 'new', note: '소식 받음' }] })) }],
      code: {
        TypeScript: 'const list: (() => void)[] = [];\nfunction onReady(f: () => void) {\n  list.push(f); // 신청\n}\nlist.forEach((f) => f()); // 준비되면',
        Python: 'listeners = []\ndef on_ready(f):\n  listeners.append(f)  # 신청\n\nfor f in listeners: f()  # 준비되면',
        Java: 'List<Runnable> list =\n  new ArrayList<>();\nvoid onReady(Runnable f) {\n  list.add(f); // 신청\n}\nlist.forEach(Runnable::run); // 준비되면',
        Kotlin: 'val list = mutableListOf<() -> Unit>()\nfun onReady(f: () -> Unit) {\n  list.add(f) // 신청\n}\nlist.forEach { f -> f() } // 준비되면',
      },
    },
    {
      kind: '개념', short: '중재자', title: '서로 말하지 않고 가운데에 말합니다',
      body: ['음료를 고르는 화면에 온도, 얼음, 가격 칸이 있습니다. 손님이 뜨거운 음료를 고르면 얼음 칸을 끄고 가격도 고쳐야 합니다. 칸끼리 직접 부르면 온도 칸이 얼음 칸과 가격 칸을 알아야 하고, 칸이 늘수록 서로 알아야 할 것이 많아집니다.', '대신 온도 칸은 가운데의 <strong>중재자</strong>에게 “뜨겁게로 바뀌었다”라고만 말합니다. 그러면 중재자가 얼음 칸을 끄고 가격 칸을 고칩니다. 옵서버는 소식을 퍼뜨릴 뿐이지만, 중재자는 <strong>누구를 어떻게 바꿀지</strong> 압니다. 그 규칙이 모두 한곳에 모이니 중재자가 지나치게 커지기 쉽습니다. 칸이 두 개뿐이면 직접 불러도 됩니다.'],
      ...place({ 얼음: [-290, 0], 온도: [0, 290], 중재자: [0, 0], 가격: [0, -290] }, ['온도', '중재자'], ['중재자', '얼음'], ['중재자', '가격']), off: { svc: 2.6 }, // 얼음 칸이 꺼진다
      packets: [call('온도', '중재자', 0, '뜨겁게'), call('중재자', '얼음', 1.6, '끄기'), call('중재자', '가격', 2.2, '4000원')],
      cards: [{ title: '음료 고르는 화면', cols: ['칸', '값'], lines: [['온도', '차갑게', '뜨겁게', 0, '손님이 고름'], ['얼음', '많이', '없음', 2.6, '꺼짐'], ['가격', '4500원', '4000원', 3.2, '바뀜']].map(([n, was, now, at, note]) => ({ cells: [n, was], then: [{ at, state: 'new', cells: [n, now], note }] })) }],
    },
    {
      kind: '문제', short: '찾아다니기', title: '누가 해 줄지 손님이 알아야 합니다',
      body: ['화면의 칸들은 중재자로 정리했습니다. 이번에는 환불을 누가 처리할지가 문제입니다. 민지가 직원에게 3만 원을 환불해 달라고 했더니, 직원은 5천 원까지만 돌려줄 수 있다고 합니다. 그래서 민지가 점장을 찾아가 처음부터 다시 말합니다.', '헛걸음하지 않으려면 <strong>누가 얼마까지 돌려줄 수 있는지</strong> 민지가 외워야 하고, 그 금액이 바뀌면 다시 외워야 합니다. 중재자처럼 가운데에 하나를 두어도, 이번에는 그 하나가 모두의 금액을 외워야 합니다.'],
      ...place({ 직원: [-290, 0], 민지: [0, 0], 점장: [0, -290], 본사: [290, 0] }, ['민지', '직원'], ['민지', '점장'], ['민지', '본사']),
      packets: [call('민지', '직원', 0, '3만 원'), back('직원', '민지', 1.2, '안 됩니다'), call('민지', '점장', 2.5, '3만 원'), back('점장', '민지', 3.7, '됩니다')],
      cards: [{ title: '민지가 외워야 하는 것 (예)', cols: ['사람', '돌려줄 수 있는 금액'], lines: timeline([[['직원', '5천 원까지'], 2.2, '헛걸음', 'passed'], [['점장', '5만 원까지'], 4.7, '환불됨'], [['본사', '그보다 큰 금액'], 4.7, '', '']]) }],
    },
    {
      kind: '해결', short: '책임 연쇄', title: '할 수 있는 사람이 나올 때까지 넘깁니다',
      body: ['이번에는 직원, 점장, 본사를 한 줄로 세우고 저마다 자기가 돌려줄 수 있는 금액만 알게 합니다. 민지가 직원에게 3만 원을 환불해 달라고 하면, 직원은 자기 금액을 넘으니 직접 점장에게 넘깁니다. 점장은 5만 원까지 되니 “됩니다”라고 답하고, 본사까지는 가지 않습니다. 이렇게 <strong>자기가 할 수 없으면 다음으로 넘기는 것</strong>이 <strong>책임 연쇄</strong>입니다.', '민지는 첫 사람에게만 말하면 되고, 누가 처리할지 몰라도 됩니다. 줄에 새 사람을 끼우거나 순서를 바꾸기도 쉽습니다. 대신 아무도 처리하지 못한 채 끝날 수 있으니, 맨 끝 사람은 “거절”이라도 꼭 답하게 합니다. 누가 할지 처음부터 정해져 있다면 그 사람을 바로 부릅니다.'],
      ...line('민지', '직원', '점장', '본사'), packets: [...pass(['민지', '직원', '점장'], 0, '3만 원'), back('점장', '직원', 3.4, '됩니다'), back('직원', '민지', 4.6, '됩니다')], notes: [say('직원', 1, '5천 원까지', 2.2), say('점장', 2.2, '5만 원까지')], off: { queue: 2.2 }, // 본사까지 가지 않는다
      code: {
        TypeScript: "refund(won: number): string {\n  if (won <= this.max) return '됩니다';\n  if (!this.next) return '거절';\n  return this.next.refund(won);\n}",
        Python: "def refund(self, won):\n  if won <= self.max: return '됩니다'\n  if not self.next: return '거절'\n  return self.next.refund(won)",
        Java: 'String refund(int won) {\n  if (won <= max) return "됩니다";\n  if (next == null) return "거절";\n  return next.refund(won);\n}',
        Kotlin: 'fun refund(won: Int): String {\n  if (won <= max) return "됩니다"\n  return next?.refund(won) ?: "거절"\n}',
      },
    },
    {
      kind: '개념', short: '이터레이터', title: '속을 모르고도 하나씩 꺼냅니다',
      body: ['주문 화면이 주문 목록을 하나씩 보여 주려고 합니다. 목록은 한 줄로 담겨 있을 수도 있고, 세트 속에 음료가 든 모양일 수도 있습니다. 화면이 그 속을 알고 직접 꺼내면, 담는 방법이 바뀔 때 화면도 고쳐야 합니다. 그래서 <strong>“다음 것 주세요”에 답하는 객체</strong>를 사이에 둡니다. 이것이 <strong>이터레이터</strong>입니다.', '화면은 “다음 것 주세요”라는 뜻의 <code>next()</code>만 “끝”이 나올 때까지 되풀이합니다. 어디까지 꺼냈는지는 이터레이터가 기억합니다. 요즘 언어는 대개 이 기능을 갖추고 있습니다. 자바스크립트의 <code>for…of</code>도 속에서 <code>next()</code>를 부르므로, 배열이라면 직접 만들 일이 없습니다.'],
      ...line('주문 화면', '이터레이터'), packets: [['라테', 0], ['쿠키', 2.3], ['끝', 4.6]].flatMap(([n, at]) => [call('주문 화면', '이터레이터', at, 'next'), back('이터레이터', '주문 화면', at + 1.2, n)]),
      trays: [{ label: '주문 목록', at: [-90, -520], back: true, lines: ['라테', '쿠키'].map((n, i) => ({ cells: [n], then: [{ at: 1 + i * 2.3, state: 'checking' }, { at: 2.2 + i * 2.3, state: 'passed' }] })) }],
      cards: [{ title: '화면이 받은 것', cols: ['next()', '답'], lines: timeline([[['첫 번째', '라테'], 2.2], [['두 번째', '쿠키'], 4.5], [['세 번째', '끝'], 6.8, '그만 부름', 'passed']]) }],
    },
    {
      kind: '개념', short: '메멘토', title: '속은 감춘 채 지금 모습을 맡깁니다',
      body: ['민지가 장바구니를 이것저것 바꾸다가 “아까 그대로 해 주세요”라고 합니다. 그러려면 아까의 모습을 저장해 두어야 합니다. 그런데 다른 객체가 장바구니의 속을 꺼내 적으면 감춰 둔 것까지 드러납니다. 그래서 <strong>장바구니가 스스로</strong> 자기 모습을 적어 봉투에 넣고 봉합니다. 이 봉투가 <strong>메멘토</strong>입니다.', '보관함은 봉투를 맡아 둘 뿐 <strong>열어 보지 않습니다</strong>. 봉투를 돌려받은 장바구니가 직접 열어 그때 모습으로 돌아갑니다. 커맨드의 되돌리기는 한 일을 하나씩 거꾸로 하고, 메멘토는 예전 모습을 통째로 되살립니다. 담긴 것이 아주 많으면 저장할 때마다 메모리도 많이 듭니다.'],
      legend: { write: '봉투' }, ...line('장바구니', '보관함'), packets: [give('장바구니', '보관함', 0.3, '아까 모습'), give('보관함', '장바구니', 3.6, '아까 모습')], notes: [say('보관함', 1.4, '열지 않음', 3.6), say('장바구니', 2.2, '홍차로 바꿈', 3.5), say('장바구니', 4.7, '아까 그대로')],
      code: {
        TypeScript: 'save(): Memento {\n  return new Memento([...this.items]);\n}\nrestore(m: Memento) {\n  this.items = [...m.items];\n}',
        Python: 'def save(self):\n  return Memento(list(self.items))\n\ndef restore(self, m):\n  self.items = list(m.items)',
        Java: 'Memento save() {\n  return new Memento(\n    List.copyOf(items));\n}\nvoid restore(Memento m) {\n  items = new ArrayList<>(m.items());\n}',
        Kotlin: 'fun save() = Memento(items.toList())\n\nfun restore(m: Memento) {\n  items = m.items.toMutableList()\n}',
      },
      cards: [{ title: '어디에 무엇이 들었나', cols: ['곳', '든 것'], lines: [{ cells: ['장바구니', '라테, 쿠키'], then: [{ at: 2.2, state: 'checking', cells: ['장바구니', '홍차'], note: '바꿈' }, { at: 4.6, state: 'new', cells: ['장바구니', '라테, 쿠키'], note: '되돌림' }] }, { cells: ['봉투', '라테, 쿠키'], at: 0.3, note: '그대로' }] }],
    },
    {
      kind: '개념', short: '비지터', title: '새 일이 물건을 찾아다닙니다',
      body: ['포장비 계산, 세금 계산처럼 라테와 쿠키로 할 일이 자꾸 늘어납니다. 그때마다 라테와 쿠키의 코드에 더하면 상관없는 계산으로 가득 찹니다. 그래서 포장비 계산이라는 <strong>일 하나를 따로 객체로</strong> 만들어 물건마다 들르게 합니다. 이것이 <strong>비지터</strong>, 곧 방문자입니다.', '주문이 라테에게 포장비 계산을 받아들이라고(<code>accept</code>) 합니다. 그러면 라테는 포장비 계산에게 “음료예요”(<code>drink</code>)라고 알려 컵값을 더하게 합니다. 쿠키는 “과자예요”(<code>snack</code>)라고 알려 봉투값을 더하게 합니다. 세금 계산은 객체를 하나 더 만들면 되고 라테와 쿠키는 그대로입니다. 거꾸로 샌드위치 같은 새 종류가 생기면 계산 객체를 모두 고쳐야 합니다.'],
      ...place({ '포장비 계산': [-290, -290], 라테: [-290, 0], 쿠키: [0, -290], 주문: [0, 0] }, ['주문', '라테'], ['주문', '쿠키'], ['라테', '포장비 계산'], ['쿠키', '포장비 계산']), packets: [call('주문', '라테', 0, 'accept'), call('라테', '포장비 계산', 1.2, '음료예요'), call('주문', '쿠키', 2.8, 'accept'), call('쿠키', '포장비 계산', 4, '과자예요')],
      code: {
        TypeScript: 'class Packing implements Visitor {\n  won = 0;\n  drink() { this.won += 300; } // 컵\n  snack() { this.won += 100; } // 봉투\n}\nitems.forEach((x) => x.accept(pack));',
        Python: 'class Packing:\n  won = 0\n  def drink(self): self.won += 300\n  def snack(self): self.won += 100\n\nfor x in items: x.accept(pack)',
        Java: 'class Packing implements Visitor {\n  int won = 0;\n  public void drink() { won += 300; }\n  public void snack() { won += 100; }\n}\nitems.forEach(x -> x.accept(pack));',
        Kotlin: 'class Packing : Visitor {\n  var won = 0\n  override fun drink() { won += 300 }\n  override fun snack() { won += 100 }\n}\nitems.forEach { it.accept(pack) }',
      },
      cards: [{ title: '포장비 (예)', cols: ['찾아간 곳', '더한 값', '합'], lines: timeline([[['라테', '300원', '300원'], 2.2], [['쿠키', '100원', '400원'], 5]]) }],
    },
    {
      kind: '개념', short: '인터프리터', title: '작은 말의 규칙을 객체로 짭니다',
      body: ['사장님이 “아침 그리고 단골이면 할인”처럼 할인 조건을 직접 적고 싶어 합니다. 앱은 이 말을 “아침?”, “단골?”, “그리고”로 나누어 <strong>낱말마다 객체를 하나씩</strong> 만들고 서로 잇습니다. “그리고”는 양쪽에 차례로 물어, 둘 다 “네”일 때만 “네”라고 답합니다. 이렇게 작은 말의 뜻을 풀어내는 것이 <strong>인터프리터</strong>, 곧 해석기입니다.', '큰 것이 작은 것에게 물어 답을 모으는 모양은 컴포지트와 같습니다. “또는”이라는 낱말이 필요하면 객체를 하나 더하면 됩니다. 하지만 말의 규칙이 복잡해지면 객체가 너무 많아집니다. 앱에서 직접 만들 일은 드물고, 보통은 이미 있는 도구를 씁니다.'],
      ...place({ 그리고: [0, 0], '아침?': [-290, 0], '단골?': [0, -290] }, ['그리고', '아침?'], ['그리고', '단골?']), packets: [call('그리고', '아침?', 0, '맞나요?'), back('아침?', '그리고', 1.2, '네'), call('그리고', '단골?', 2.5, '맞나요?'), back('단골?', '그리고', 3.7, '네')], notes: [say('그리고', 4.7, '둘 다 네, 할인')],
      code: {
        TypeScript: 'type Rule = (o: Order) => boolean;\n// 자바스크립트에서는 함수도 객체입니다\nconst and = (a: Rule, b: Rule): Rule =>\n  (o) => a(o) && b(o);\nconst rule = and(isMorning, isRegular);',
        Python: '# 파이썬에서는 함수도 객체입니다\ndef both(a, b):\n  return lambda o: a(o) and b(o)\n\nrule = both(is_morning, is_regular)',
        Java: 'interface Rule { boolean ok(Order o); }\n// 자바에서는 람다도 객체입니다\nRule and(Rule a, Rule b) {\n  return o -> a.ok(o) && b.ok(o);\n}\nRule rule = and(isMorning, isRegular);',
        Kotlin: 'typealias Rule = (Order) -> Boolean\n// 코틀린에서는 함수도 객체입니다\nfun and(a: Rule, b: Rule): Rule =\n  { o -> a(o) && b(o) }\nval rule = and(isMorning, isRegular)',
      },
    },
    {
      kind: '요약', short: '정리', title: '서로 덜 알수록 고치기 쉽습니다',
      body: ['<dl class="terms"><dt>옵서버</dt><dd>신청한 모두에게 소식을 알립니다</dd><dt>중재자</dt><dd>가운데에서 규칙대로 조정합니다</dd><dt>책임 연쇄</dt><dd>할 수 있는 쪽이 나올 때까지 넘깁니다</dd><dt>이터레이터, 메멘토</dt><dd>하나씩 꺼내 주고, 모습을 맡겨 둡니다</dd><dt>비지터, 인터프리터</dt><dd>할 일을 떼어 보내고, 작은 말을 풉니다</dd></dl>', 'GoF의 23가지를 모두 만났습니다. 다음에는 이 책에는 없지만 앱을 짜면 거의 날마다 마주치는 패턴을 봅니다.'],
      ...READY, packets: ['알림', '주방 화면', '적립'].map((n, i) => call('주문', n, i * 0.4, '준비됨')),
    },
  ],
};
