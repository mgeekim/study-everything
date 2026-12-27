import { process, timeline } from '../kit.js';
import { back, call, give, legend, line, place, say } from './kit.js';

const SQUARE = (a, b, c, d) => ({ [a]: [0, 0], [b]: [-290, 0], [c]: [-290, -290], [d]: [0, -290] });
const MVC = place(SQUARE('민지', '컨트롤러', '모델', '뷰'), ['민지', '컨트롤러'], ['컨트롤러', '모델'], ['모델', '뷰'], ['뷰', '민지']);

export const app = {
  id: 'app',
  title: '앱의 뼈대가 되는 패턴',
  summary: 'GoF 23가지 밖의 패턴: 의존성 주입, 리포지터리, MVC, MVVM, 한 방향 흐름',
  legend,
  steps: [
    {
      kind: '문제', short: '속에서 만들기', title: '테스트하는데 진짜 돈이 나갑니다',
      body: ['주문 클래스가 자기 속에서 카드 결제 부품(<code>CardPay</code>)을 만듭니다. 개발자가 주문이 잘 되는지 보려고 테스트를 돌리면, 주문은 늘 이 카드 결제를 부릅니다. 그래서 테스트할 때마다 <strong>진짜 카드사에서 4,500원이 결제됩니다</strong>.', '테스트할 때만 다른 결제 부품을 쓰고 싶어도, 부품이 주문 클래스 속에 박혀 있어 밖에서 바꿔 끼울 수 없습니다. 주문이 결제를 <strong>쓰는 것</strong>은 괜찮습니다. 문제는 주문이 결제 부품을 <strong>직접 만드는 것</strong>입니다.'],
      ...line('테스트', '주문', '카드 결제', '카드사'), zones: [process('주문 클래스 속', 1, 2)],
      packets: [call('테스트', '주문', 0, '주문하기'), call('주문', '카드 결제', 1.8, '4500원'), call('카드 결제', '카드사', 3, '4500원')], notes: [say('주문', 1, '직접 만듦', 2.6), say('카드사', 4, '진짜 결제됨', undefined, 'bad')],
      code: {
        TypeScript: 'class Order {\n  private pay = new CardPay(); // 여기!\n  submit(won: number) {\n    return this.pay.pay(won);\n  }\n}',
        Python: 'class Order:\n  def __init__(self):\n    self.card = CardPay()  # 여기!\n  def submit(self, won):\n    return self.card.pay(won)',
        Java: 'class Order {\n  private CardPay pay =\n    new CardPay(); // 여기!\n  boolean submit(int won) {\n    return pay.pay(won);\n  }\n}',
        Kotlin: 'class Order {\n  private val pay = CardPay() // 여기!\n  fun submit(won: Int) = pay.pay(won)\n}',
      },
    },
    {
      kind: '해결', short: '의존성 주입', title: '필요한 것은 밖에서 건네받습니다',
      body: ['이제 주문은 결제 부품을 만들지 않습니다. 주문을 만드는 쪽이 생성자로 <strong>넣어 줍니다</strong>. 테스트는 늘 “성공”이라고만 답하는 가짜 결제를 넣으니 돈이 나가지 않습니다. 실제 앱은 같은 자리에 카드 결제를 넣습니다. 주문 클래스의 코드는 어느 쪽이든 똑같습니다.', '주문에게 결제처럼, 일하는 데 필요한 부품을 의존성이라고 합니다. 그것을 밖에서 넣어 주므로 <strong>의존성 주입</strong>(DI)이라고 합니다. GoF의 23가지에는 들지 않는 패턴입니다. 날짜를 글자로 바꾸는 함수처럼 바꿔 끼울 일이 없는 것까지 넣어 줄 필요는 없습니다.'],
      ...place({ 테스트: [0, 0], 주문: [0, -280], '카드 결제': [-290, -280], '가짜 결제': [0, -560] }, ['테스트', '주문'], ['주문', '가짜 결제', undefined, [1]]), zones: [process('주문 클래스 속', 1)], off: { ram: -1 },
      packets: [call('테스트', '주문', 0, '가짜 넣기'), call('테스트', '주문', 1.5, '주문하기'), call('주문', '가짜 결제', 2.7, '4500원'), back('가짜 결제', '주문', 4, '성공'), back('주문', '테스트', 5.2, '성공')], notes: [say('카드 결제', 0, '실제 앱에서만'), say('가짜 결제', 3.7, '돈은 안 나감')],
      code: {
        TypeScript: 'class Order {\n  constructor(private pay: Payment) {}\n  submit(won: number) {\n    return this.pay.pay(won); }\n}\nnew Order(new FakePay()).submit(4500);',
        Python: 'class Order:\n  def __init__(self, payment):\n    self.payment = payment\n  def submit(self, won):\n    return self.payment.pay(won)\n\nOrder(FakePay()).submit(4500)',
        Java: 'class Order {\n  private final Payment pay;\n  Order(Payment p) { pay = p; }\n  boolean submit(int won) {\n    return pay.pay(won); }\n}\nnew Order(new FakePay()).submit(4500);',
        Kotlin: 'class Order(private val pay: Payment) {\n  fun submit(won: Int) = pay.pay(won)\n}\nOrder(FakePay()).submit(4500)',
      },
    },
    {
      kind: '개념', short: '조립하는 곳', title: '만들고 잇는 일은 시작할 때 한 번',
      body: ['모두가 넣어 주기만 기다리면 부품은 누가 만들까요? 앱이 켜질 때 <strong>맨 처음 실행되는 파일</strong>이 만듭니다. 주문에 넣을 번호표와 카드 결제를 먼저 만들고, 둘을 넣어 주문을 만들고, 그 주문을 넣어 주문 화면을 만듭니다. 그 뒤로는 이어 둔 길을 따라 일이 흐릅니다.', '앱이 어떤 부품을 쓰는지 알고 싶으면 이 파일만 보면 됩니다. 번호표도 여기서 하나만 만들어 넣으면 싱글턴이 필요 없습니다. 부품이 수백 개가 되면 이 일을 대신해 주는 도구인 <strong>DI 컨테이너</strong>를 쓰기도 합니다. 스프링과 앵귤러에 들어 있습니다.'],
      ...place({ '주문 화면': [0, 0], 주문: [0, -280], 번호표: [-290, -280], '카드 결제': [0, -560] }, ['주문 화면', '주문', undefined, [3]], ['주문', '번호표', undefined, [2.1]], ['주문', '카드 결제', undefined, [2.1]]),
      off: { controller: [-1, 0.3], ram: [-1, 1.2], gateway: [-1, 2.1], music: [-1, 3] }, notes: [say('번호표', 0.3, '1. 만듦'), say('카드 결제', 1.2, '2. 만듦'), say('주문', 2.1, '3. 둘을 넣음'), say('주문 화면', 3, '4. 주문 넣음')],
      packets: [call('주문 화면', '주문', 4, '주문하기'), call('주문', '카드 결제', 5.2, '4500원')],
      code: {
        TypeScript: '// main.ts: 만들고 잇는 유일한 곳\nconst ticket = new Ticket();\nconst pay = new CardPay();\nconst order = new Order(pay, ticket);\nnew Screen(order).open();',
        Python: '# main.py: 만들고 잇는 유일한 곳\nticket = Ticket()\npay = CardPay()\norder = Order(pay, ticket)\nScreen(order).open()',
        Java: '// Main.java: 만들고 잇는 유일한 곳\nvar ticket = new Ticket();\nvar pay = new CardPay();\nvar order = new Order(pay, ticket);\nnew Screen(order).open();',
        Kotlin: '// Main.kt: 만들고 잇는 유일한 곳\nval ticket = Ticket()\nval pay = CardPay()\nval order = Order(pay, ticket)\nScreen(order).open()',
      },
    },
    {
      kind: '개념', short: '리포지터리', title: '저장하는 방법을 목록 뒤에 감춥니다',
      body: ['주문 처리 코드에 DB에게 보내는 말인 SQL이 섞여 있으면, 할인 규칙을 고치려다 SQL까지 건드리게 됩니다. 그래서 DB와 이야기하는 일만 맡는 객체를 사이에 둡니다. 주문 처리는 이 객체를 <strong>주문이 담긴 평범한 목록처럼</strong> 씁니다. 이것이 <strong>리포지터리</strong>입니다.', '주문 처리는 “42번 주문 주세요”라고만 합니다. 리포지터리가 이 말을 SQL로 바꿔 DB에 묻고, DB가 준 표의 한 줄을 주문 객체로 바꿔 돌려줍니다. 테스트할 때는 DB 대신 배열에 담아 두는 리포지터리로 바꿔 끼우면 됩니다. 저장할 것이 몇 개 없는 작은 앱이라면 한 겹을 더하는 일이 번거롭기만 할 수 있습니다.'],
      ...line('주문 처리', '리포지터리', 'DB'), zones: [process('주문 처리는 모르는 곳', 2)],
      packets: [call('주문 처리', '리포지터리', 0, '42번 주문'), call('리포지터리', 'DB', 1.7, 'SELECT'), back('DB', '리포지터리', 3, '표의 한 줄'), back('리포지터리', '주문 처리', 4.7, '주문 객체')], notes: [say('리포지터리', 1, 'SQL로 바꿈', 2.5), say('리포지터리', 4, '객체로 바꿈')],
      code: {
        TypeScript: 'interface Orders {\n  find(id: number): Order | undefined;\n  add(order: Order): void;\n}',
        Python: 'class Orders(Protocol):\n  def find(self, id): ...  # 없으면 None\n  def add(self, order: Order): ...',
        Java: 'interface Orders {\n  Optional<Order> find(int id);\n  void add(Order order);\n}',
        Kotlin: 'interface Orders {\n  fun find(id: Int): Order?\n  fun add(order: Order)\n}',
      },
    },
    {
      kind: '문제', short: '뒤섞인 화면', title: '화면 파일 하나가 모든 일을 합니다',
      body: ['주문 화면 파일 하나가 버튼을 그리고, 눌린 버튼을 알아채고, 값을 계산하고, 담은 목록까지 갖고 있습니다. 버튼 색을 바꾸려다 할인 계산을 건드리게 됩니다. 같은 계산을 키오스크에서도 쓰고 싶지만 <strong>화면에 붙어 있어 떼어 갈 수 없습니다</strong>.', '버튼 색 같은 화면의 모양은 자주 바뀌고, 값을 계산하는 규칙은 가끔 바뀝니다. 이렇게 따로 바뀌는 것들이 한 파일에 섞여 있어서 생기는 문제입니다. 지금부터 볼 세 가지는 모두 <strong>화면과 규칙을 떼어 놓는</strong> 방법이고, 셋 다 GoF의 23가지에는 들지 않습니다.'],
      things: {}, trays: [{ label: '주문 화면 파일', at: [0, 0], lines: [['그리기', ''], ['입력', ''], ['계산', 'bad'], ['목록', 'bad']].map(([n, s], i) => ({ cells: [n], then: [{ at: 0.4 + i * 0.6, state: s || 'checking' }] })) }],
      cards: [{ title: '한 파일에 섞인 일', cols: ['일', '바뀌는 때', '키오스크도 쓸까'], lines: [['그리기', '자주', '아니요'], ['입력 알아채기', '자주', '아니요'], ['값 계산', '가끔', '네'], ['담은 목록', '가끔', '네']].map((cells, i) => ({ cells, then: [{ at: 0.4 + i * 0.6, state: i < 2 ? 'checking' : 'bad', note: i < 2 ? '' : '묶임' }] })) }],
    },
    {
      kind: '개념', short: 'MVC', title: '데이터, 화면, 입력으로 나눕니다',
      body: ['한 파일에 섞여 있던 일을 셋이 나눠 맡습니다. <strong>모델</strong>은 담은 목록과 값을 계산하는 규칙을 갖고, <strong>뷰</strong>는 그것을 화면에 그립니다. <strong>컨트롤러</strong>는 손님이 누른 것을 받아 모델에게 일을 시킵니다. 영어 이름의 첫 글자를 따서 MVC라고 합니다.', '민지가 담기를 누르면 컨트롤러가 모델에게 라테를 담으라고 합니다. 모델이 “바뀌었다”고 알리면 뷰가 화면을 다시 그립니다. 앞에서 본 옵서버로 알리는 것입니다. 다만 이름이 같아도 제품마다 모양이 다릅니다. 서버에서 웹 페이지를 만드는 MVC에서는 보통 컨트롤러가 모델에서 데이터를 받아 뷰에 건넵니다.'],
      ...MVC, packets: [call('민지', '컨트롤러', 0, '담기 누름'), call('컨트롤러', '모델', 1.3, '라테 담아'), call('모델', '뷰', 2.8, '바뀌었어'), back('뷰', '민지', 4.2, '새 화면')],
      cards: [{ title: '민지가 담기를 눌렀을 때', cols: ['누가', '한 일'], lines: timeline([[['컨트롤러', '담으라고 시킴'], 1, '', ''], [['모델', '목록에 담고 알림'], 2.3, '', ''], [['뷰', '목록을 다시 그림'], 3.8, '', '']]) }],
    },
    {
      kind: '개념', short: 'MVVM', title: '화면에 보일 값을 따로 준비합니다',
      body: ['모델에는 <code>4500</code>이라는 숫자가 있지만 화면에는 “4,500원”이라고 보여야 합니다. 담은 것이 없으면 주문 버튼도 꺼야 합니다. 이렇게 <strong>화면에 보일 값을 미리 준비하는 객체</strong>가 <strong>뷰모델</strong>입니다. 모델, 뷰, 뷰모델로 나누는 이 방식을 MVVM이라고 합니다.', '뷰의 글자와 버튼은 뷰모델의 값에 이어져 있어, 값이 바뀌면 화면도 저절로 바뀝니다. 이것을 데이터 바인딩이라고 하고, 보통 화면을 만드는 도구가 해 줍니다. 뷰모델은 뷰가 어떻게 생겼는지 모르므로 화면을 띄우지 않고도 테스트할 수 있습니다. 화면이 아주 단순하면 얻는 것보다 일이 많습니다.'],
      ...line('뷰', '뷰모델', '모델'), packets: [call('뷰', '뷰모델', 0, '담기'), call('뷰모델', '모델', 1.3, '라테 담아'), back('모델', '뷰모델', 2.6, '4500'), back('뷰모델', '뷰', 4.6, '4,500원')], notes: [say('뷰모델', 3.7, '글자로 바꿈', 5.4), say('뷰', 5.6, '저절로 바뀜')],
      cards: [{ title: '같은 값의 다른 모습', cols: ['있는 곳', '합계', '주문 버튼'], lines: timeline([[['모델', '4500', '모름'], 2.3, '', ''], [['뷰모델', '"4,500원"', '켬'], 3.7, '', 'checking'], [['뷰', '4,500원', '눌리는 버튼'], 5.6, '바뀜']]) }],
    },
    {
      kind: '개념', short: '한 방향 흐름', title: '데이터는 한쪽으로만 돕니다',
      body: ['화면이 많아지고 저마다 값을 바꾸면, 담은 수가 틀렸을 때 누가 바꿨는지 찾기 어렵습니다. 그래서 앱의 값을 모두 <strong>스토어</strong> 한곳에 두고, 뷰는 읽기만 합니다. 값을 바꾸고 싶은 뷰는 “라테 담기”처럼 하고 싶은 일을 적은 쪽지를 보냅니다. 이 쪽지를 <strong>액션</strong>이라고 합니다.', '액션은 먼저 디스패처로 갑니다. 액션을 받아 스토어에 전하는 객체입니다. 스토어가 값을 바꾸고 알리면 뷰가 다시 그립니다. 늘 이 방향으로만 돌기 때문에, 받은 액션을 차례로 보면 값이 왜 바뀌었는지 알 수 있습니다. 페이스북이 만든 Flux가 이런 방식이고, Redux는 디스패처를 따로 두지 않습니다. 화면 하나에서만 쓰는 값까지 이렇게 돌리면 일만 늘어납니다.'],
      // 뷰를 앞으로 당겨 디스패처와 스토어를 잇는 선이 뷰의 이름표를 지나지 않게 한다
      ...place({ 디스패처: [-290, 0], 스토어: [0, -290], 뷰: [60, 60] }, ['뷰', '디스패처'], ['디스패처', '스토어'], ['스토어', '뷰']), legend: { ask: '부르기', write: '액션' },
      packets: [give('뷰', '디스패처', 0, '라테 담기'), give('디스패처', '스토어', 1.3, '라테 담기'), call('스토어', '뷰', 2.8, '바뀌었어')], notes: [say('뷰', 3.9, '다시 그림')],
      cards: [{ title: '스토어가 받은 액션 (예)', cols: ['액션', '담은 수'], lines: [{ cells: ['쿠키 담기', '1개'] }, { cells: ['라테 담기', '2개'], at: 2.3, state: 'new', note: '방금' }] }],
    },
    {
      kind: '요약', short: '정리', title: '화면, 규칙, 저장을 따로 둡니다',
      body: ['<dl class="terms"><dt>의존성 주입</dt><dd>필요한 부품을 밖에서 건네받습니다</dd><dt>리포지터리</dt><dd>저장 방법을 목록 같은 모양 뒤에 감춥니다</dd><dt>MVC</dt><dd>모델, 뷰, 컨트롤러로 나눕니다</dd><dt>MVVM</dt><dd>화면에 보일 값을 뷰모델이 준비하고, 뷰는 저절로 따라 바뀝니다</dd><dt>한 방향 흐름</dt><dd>뷰 → 액션 → 스토어 → 뷰로만 돕니다</dd></dl>', '마지막 레슨에서는 이미 쓰고 있던 코드 속에서 패턴을 찾아보고, 언제 쓰지 말아야 하는지 정리합니다.'],
      ...line('주문 화면', '주문 처리', '리포지터리', 'DB'), zones: [process('화면', 0), process('규칙', 1), process('저장', 2, 3)],
      packets: [call('주문 화면', '주문 처리', 0, '주문하기'), call('주문 처리', '리포지터리', 1.2, '주문 저장'), call('리포지터리', 'DB', 2.4, 'INSERT')],
    },
  ],
};
