import { timeline } from '../kit.js';
import { back, call, legend, line, pass, place, round, say } from './kit.js';

const FRONT = line('주문', '앞의 객체', '뒤의 객체');
const PARTS = { 재고: [-290, 0], 결제: [0, -290], 알림: [290, 0] };
// 감싼 모습: 바깥 점선이 안쪽 점선과 라테를 품는다
const wrapped = (outer, inner) => ({ ...line('주문', outer, inner, '라테'), zones: [{ label: `${outer} 객체`, at: [-135, -975, 135, -165], side: true }, { label: `${inner} 객체`, at: [-95, -940, 95, -445], side: true }] });
// 안쪽으로 값을 묻고, 바깥으로 나오며 값이 바뀐다
const ask = (outer, inner, a, b, c) => [...pass(['주문', outer, inner, '라테'], 0, '값?'), back('라테', inner, 3.5, a), back(inner, outer, 4.7, b), back(outer, '주문', 5.9, c)];

export const wrap = {
  id: 'wrap',
  title: '사이에 하나 세우기',
  summary: '구조 패턴 넷: 어댑터, 데코레이터, 프록시, 퍼사드와 넷의 차이',
  legend,
  steps: [
    {
      kind: '문제', short: '안 맞는 모양', title: '새 결제사는 부르는 법이 다릅니다',
      body: ['카페 주문 앱의 주문 코드는 돈을 받을 때 어디서나 <code>pay(4500)</code>이라고 부릅니다. 지금 쓰는 카드 결제는 이 부름을 알아듣습니다. 그런데 수수료가 싼 새 결제사가 준 코드에는 <code>pay</code>가 없고 <code>charge</code>만 있습니다. 둘 다 돈을 받는 일을 하는데 <strong>부르는 방법이 달라</strong> 바로 바꿔 끼울 수 없습니다.', '결제사가 준 코드는 우리가 고칠 수 없습니다. 그렇다고 주문 코드에서 <code>pay</code>를 모두 찾아 <code>charge</code>로 바꾸면, 다음에 결제사를 또 바꿀 때 같은 일을 되풀이합니다.'],
      ...place({ '카드 결제': [-290, 0], 주문: [0, 0], '새 결제사': [0, -290] }, ['주문', '카드 결제'], ['주문', '새 결제사']),
      packets: [call('주문', '카드 결제', 0, 'pay'), back('카드 결제', '주문', 1.2, '참'), { ...call('주문', '새 결제사', 2.6, 'pay'), stop: 0.6 }], notes: [say('새 결제사', 3.3, 'pay가 없음', undefined, 'bad')],
      code: {
        TypeScript: '// 주문이 부르는 모양\npay(won: number): boolean;\n// 새 결제사가 받는 모양\ncharge(r: { amount: number }): string;',
        Python: '# 주문이 부르는 모양\ndef pay(won: int) -> bool: ...\n# 새 결제사가 받는 모양\ndef charge(r: Request) -> str: ...',
        Java: '// 주문이 부르는 모양\nboolean pay(int won);\n// 새 결제사가 받는 모양\nString charge(Request r);',
        Kotlin: '// 주문이 부르는 모양\nfun pay(won: Int): Boolean\n// 새 결제사가 받는 모양\nfun charge(r: Request): String',
      },
    },
    {
      kind: '해결', short: '어댑터', title: '가운데서 부르는 법을 바꿔 줍니다',
      body: ['주문과 새 결제사 사이에 작은 객체를 하나 세웁니다. 주문은 이 객체를 전처럼 <code>pay</code>로 부릅니다. 그러면 이 객체가 새 결제사를 <code>charge</code>로 대신 부릅니다. 결제사가 <code>"ok"</code>라는 글자로 답하면, 주문이 기다리는 참으로 바꿔 돌려줍니다. 모양이 다른 콘센트를 이어 주는 어댑터와 같아서 이름도 <strong>어댑터</strong>입니다.', '주문도 결제사도 고치지 않았습니다. 다음에 결제사가 또 바뀌면 어댑터만 새로 씁니다. 양쪽 코드가 모두 우리 것이라면, 어댑터를 끼우기보다 한쪽의 이름을 고치는 편이 낫습니다.'],
      ...line('주문', '어댑터', '새 결제사'), packets: [call('주문', '어댑터', 0, 'pay'), call('어댑터', '새 결제사', 1.8, 'charge'), back('새 결제사', '어댑터', 3, '"ok"'), back('어댑터', '주문', 4.8, '참')],
      notes: [say('어댑터', 1.1, 'charge로 바꿈', 2.6), say('어댑터', 4.1, '참으로 바꿈', 5.6)],
      code: {
        TypeScript: "class Adapter implements Payment {\n  constructor(private api: NewPay) {}\n  pay(won: number) {\n    const r = { amount: won };\n    return this.api.charge(r) === 'ok';\n  } }",
        Python: "class Adapter:\n  def __init__(self, api):\n    self.api = api\n  def pay(self, won):\n    r = Request(amount=won)\n    return self.api.charge(r) == 'ok'",
        Java: 'class Adapter implements Payment {\n  private final NewPay api;\n  Adapter(NewPay a) { api = a; }\n  public boolean pay(int won) {\n    var r = new Request(won);\n    return api.charge(r).equals("ok");\n  } }',
        Kotlin: 'class Adapter(val api: NewPay) :\n    Payment {\n  override fun pay(won: Int): Boolean {\n    val r = Request(amount = won)\n    return api.charge(r) == "ok"\n  } }',
      },
    },
    {
      kind: '문제', short: '늘어나는 토핑', title: '토핑이 늘 때마다 라테를 고칩니다',
      body: ['돈을 받는 문제는 어댑터로 풀었습니다. 이번에는 그 앞의 일을 봅시다. 주문은 <code>pay(4500)</code>이라고 부르기 전에, 받을 돈이 얼마인지부터 알아야 합니다. 4500원은 라테 4000원에 샷 500원을 더한 값이었습니다. 손님이 휘핑까지 올리면 700원을 더해 5200원입니다.', '지금은 라테가 이 계산을 혼자 다 합니다. 샷이 있는지, 휘핑이 있는지 하나씩 확인해 값을 더합니다. 그래서 시럽이 새로 생기면 잘 되던 라테 코드를 또 고쳐야 합니다. 홍차에도 샷이나 휘핑을 올릴 수 있게 하려면 같은 계산을 홍차에도 적어야 합니다. 이번에는 부르는 방법이 안 맞는 것이 아닙니다. 부르는 방법은 그대로 두고 <strong>할 일만 더하고 싶은 것</strong>입니다.'],
      ...line('주문', '라테'), packets: [call('주문', '라테', 0, '값?'), back('라테', '주문', 2.8, '5200')], notes: [say('라테', 1.1, '혼자 다 더함')],
      code: {
        TypeScript: 'class Latte {\n  price() {\n    const shot = this.shot ? 500 : 0;\n    const whip = this.whip ? 700 : 0;\n    return 4000 + shot + whip;\n  } }',
        Python: 'class Latte:\n  def price(self):\n    shot = 500 if self.shot else 0\n    whip = 700 if self.whip else 0\n    return 4000 + shot + whip',
        Java: 'class Latte {\n  boolean shot, whip;\n  int price() {\n    int shot = this.shot ? 500 : 0;\n    int whip = this.whip ? 700 : 0;\n    return 4000 + shot + whip;\n  } }',
        Kotlin: 'class Latte(val shot: Boolean,\n            val whip: Boolean) {\n  fun price() = 4000 +\n    (if (shot) 500 else 0) +\n    (if (whip) 700 else 0)\n}',
      },
    },
    {
      kind: '해결', short: '데코레이터', title: '감싸서 하나씩 더합니다',
      body: ['라테에는 자기 값 4000원만 남기고, 샷과 휘핑을 저마다 객체로 만듭니다. 그리고 라테와 주문 사이에 세웁니다. 그림의 점선처럼 샷 객체가 라테를 안에 품고, 휘핑 객체가 그 샷을 다시 품습니다. 주문이 값을 물으면 물음은 라테까지 들어갑니다. 라테가 4000원이라고 답하면 샷이 500원을, 휘핑이 700원을 더해 5200원이 나옵니다. 이렇게 <strong>같은 방법으로 부를 수 있는 객체로 감싸 기능을 더하는 것</strong>이 <strong>데코레이터</strong>입니다.', '셋 모두 <code>price()</code>로 부릅니다. 그래서 주문은 몇 겹인지 몰라도 되고, 새 토핑이 생겨도 라테와 주문 코드는 그대로입니다. 값만 더한다면 첫 레슨의 토핑 목록이 더 간단합니다. 감싸기는 토핑마다 하는 일이 다를 때 씁니다.'],
      ...wrapped('휘핑', '샷'), packets: ask('휘핑', '샷', '4000', '4500', '5200'), notes: [say('샷', 4.4, '+500원'), say('휘핑', 5.6, '+700원')],
      code: {
        TypeScript: 'class Shot implements Drink {\n  constructor(private inner: Drink) {}\n  price() {\n    return this.inner.price() + 500;\n  } }\nconst cup = new Whip(new Shot(latte));',
        Python: 'class Shot:\n  def __init__(self, inner):\n    self.inner = inner\n  def price(self):\n    return self.inner.price() + 500\n\ncup = Whip(Shot(latte))',
        Java: 'class Shot implements Drink {\n  private final Drink inner;\n  Shot(Drink d) { inner = d; }\n  public int price() {\n    return inner.price() + 500;\n  } }\nDrink cup = new Whip(new Shot(latte));',
        Kotlin: 'class Shot(val inner: Drink) : Drink {\n  override fun price() =\n    inner.price() + 500\n}\nval cup = Whip(Shot(latte))',
      },
    },
    {
      kind: '개념', short: '감싸는 순서', title: '먼저 감싼 것부터 계산합니다',
      body: ['할인도 라테를 감쌀 수 있습니다. 그림에서는 500원 쿠폰이 4000원짜리 라테를 먼저 감싸고, 10% 할인이 그 바깥을 감쌌습니다. 값은 안쪽부터 바뀌니 3500원이 되었다가 3150원이 됩니다. 거꾸로 10%를 먼저 깎고 쿠폰을 쓰면 3600원을 거쳐 3100원입니다. 같은 할인 둘인데 <strong>감싼 순서가 달라 값이 다릅니다</strong>.', '여러 겹이 되면 값이 어디서 바뀌었는지 찾기도 어려워집니다. 그래서 감싸는 코드는 한곳에 모아 두고, 순서가 중요하다면 그 까닭을 함께 적어 둡니다.'],
      ...wrapped('10% 할인', '쿠폰'), packets: ask('10% 할인', '쿠폰', '4000', '3500', '3150'), notes: [say('쿠폰', 4.4, '-500원'), say('10% 할인', 5.6, '-10%')],
      cards: [{ title: '4000원 라테의 값', cols: ['안쪽 → 바깥', '안쪽 뒤', '바깥 뒤'], lines: [
        { cells: ['쿠폰 → 10%', '', ''], then: [{ at: 4.5, state: 'checking', cells: ['쿠폰 → 10%', '3500원', ''] }, { at: 6.9, state: 'new', cells: ['쿠폰 → 10%', '3500원', '3150원'], note: '그림' }] },
        { cells: ['10% → 쿠폰', '3600원', '3100원'], at: 7.4, state: 'checking', note: '거꾸로' }] }],
    },
    {
      kind: '개념', short: '프록시', title: '진짜에게 가기 전에 먼저 받습니다',
      body: ['값 계산은 끝났습니다. 이번에는 주문 화면에 보이는 메뉴 사진이 문제입니다. 부르는 방법도 맞고 더할 일도 없는데, 사진이 멀리 있는 사진 서버에서 와서 느립니다. 그래서 주문 화면과 사진 서버 사이에, 사진을 달라는 부탁을 <strong>대신 받는 객체</strong>를 세웠습니다. 이 객체는 처음에만 사진 서버에 다녀오고, 받은 사진을 기억해 둡니다. 두 번째부터는 바로 줍니다. 이런 대리인이 <strong>프록시</strong>입니다.', '주문 화면은 사진 서버를 직접 부를 때와 똑같이 프록시를 부릅니다. 프록시는 기억하는 일 말고도, 자격이 있는 사람만 들여보내거나 꼭 필요할 때까지 일을 미루는 데 씁니다. 대신 화면 코드만 봐서는 프록시가 있는지 몰라서, 오래된 사진이 나와도 까닭을 찾기 어렵습니다.'],
      ...line('주문 화면', '프록시', '사진 서버'), packets: [...round(['주문 화면', '프록시', '사진 서버'], 0, '사진?', '사진'), call('주문 화면', '프록시', 5.1, '사진?'), back('프록시', '주문 화면', 6.2, '사진')],
      notes: [say('프록시', 3.5, '사진 기억함')], off: { server: 5.1 },
      cards: [{ title: '라테 사진을 달라고 하면 (예)', cols: ['부탁', '사진을 준 곳', '걸린 시간'], lines: timeline([[['첫 번째', '사진 서버', '0.8초'], 4.6, '', 'checking'], [['두 번째', '프록시', '0.01초'], 7.2, '바로']]) }],
    },
    {
      kind: '문제', short: '복잡한 뒤쪽', title: '화면이 할 일의 순서를 다 압니다',
      body: ['주문 하나를 끝내려면 재고를 줄이고, 돈을 받고, 알림을 보내야 합니다. 지금은 주문 화면의 코드가 이 순서를 알고 세 곳을 <strong>하나하나 직접</strong> 부릅니다.', '매장에 키오스크를 두면 키오스크 코드에도 같은 순서를 적어야 합니다. 순서가 바뀌면 두 곳을 모두 고칩니다. 한 곳에서 재고 줄이기를 빠뜨리면 다 팔린 음료를 또 팔게 됩니다.'],
      ...place({ ...PARTS, '주문 화면': [0, 0] }, ['주문 화면', '재고'], ['주문 화면', '결제'], ['주문 화면', '알림']),
      packets: [call('주문 화면', '재고', 0, '줄이기'), call('주문 화면', '결제', 1.3, '돈 받기'), back('결제', '주문 화면', 2.5, '성공'), call('주문 화면', '알림', 3.8, '알리기')],
      cards: [{ title: '주문 화면에 적힌 순서', cols: ['차례', '하는 일'], lines: [['재고 줄이기', 0, 1], ['돈 받기', 1.3, 3.5], ['알림 보내기', 3.8, 4.8]].map(([job, from, to], i) => ({ cells: [`${i + 1}`, job], then: [{ at: from, state: 'checking' }, { at: to, state: 'new', note: '끝' }] })) }],
    },
    {
      kind: '해결', short: '퍼사드', title: '창구 하나만 부르면 됩니다',
      body: ['주문 화면과 뒤쪽 세 곳 사이에 <strong>간단한 창구</strong>를 하나 둡니다. 이제 주문 화면은 주문 창구의 <code>place(order)</code> 하나만 부릅니다. 재고, 결제, 알림을 순서대로 부르는 일은 창구가 맡습니다. 복잡한 속을 가리는 건물의 앞면에 빗대어 <strong>퍼사드</strong>라고 합니다. 앞면이라는 뜻의 프랑스어에서 온 말입니다.', '키오스크도 같은 창구를 부르면 되고, 순서가 바뀌면 창구만 고칩니다. 뒤쪽을 막아 버리는 것은 아니어서, 재고만 보고 싶은 화면은 재고를 직접 불러도 됩니다. 창구 하나에 온갖 일을 몰아넣으면 창구가 너무 커지니, 주문과 환불처럼 일이 다르면 창구도 나눕니다.'],
      ...place({ ...PARTS, '주문 창구': [0, 0], '주문 화면': [0, 290] }, ['주문 화면', '주문 창구'], ['주문 창구', '재고'], ['주문 창구', '결제'], ['주문 창구', '알림']),
      packets: [call('주문 화면', '주문 창구', 0, 'place'), call('주문 창구', '재고', 1.2, '줄이기'), call('주문 창구', '결제', 2.4, '돈 받기'), back('결제', '주문 창구', 3.5, '성공'), call('주문 창구', '알림', 4.6, '알리기'), back('주문 창구', '주문 화면', 5.8, '완료')],
      code: {
        TypeScript: 'class OrderDesk {\n  place(order: Order) {\n    this.stock.take(order); // 줄이기\n    this.payment.pay(4500); // 돈 받기\n    this.notice.send(order); // 알리기\n  } }',
        Python: 'class OrderDesk:\n  def place(self, order):\n    self.stock.take(order)  # 줄이기\n    self.payment.pay(4500)  # 돈 받기\n    self.notice.send(order)  # 알리기',
        Java: 'class OrderDesk {\n  void place(Order order) {\n    stock.take(order);   // 줄이기\n    payment.pay(4500);   // 돈 받기\n    notice.send(order);  // 알리기\n  } }',
        Kotlin: 'class OrderDesk {\n  fun place(order: Order) {\n    stock.take(order)   // 줄이기\n    payment.pay(4500)   // 돈 받기\n    notice.send(order)  // 알리기\n  } }',
      },
    },
    {
      kind: '개념', short: '넷의 차이', title: '자리는 같고 하는 일이 다릅니다',
      body: ['넷 모두 부르는 쪽과 뒤의 객체 사이에 객체를 하나 세웁니다. 그래서 자리만 보면 구별이 안 됩니다. 들어온 부탁이 <strong>어떻게 바뀌어 나가는지</strong>를 차례로 봅시다.', '어댑터는 <code>pay</code>를 받아 <code>charge</code>로 바꿔 부릅니다. 데코레이터는 같은 물음을 안으로 전하고, 돌아온 답에 자기 몫을 더합니다(그림에서는 돌아오는 답을 줄였습니다). 프록시는 뒤로 보낼지 말지를 정해서, 그림처럼 자기가 바로 답하기도 합니다. 퍼사드는 부탁 하나를 받아 뒤쪽의 여러 일로 나눠 시킵니다.'],
      ...FRONT,
      packets: [
        call('주문', '앞의 객체', 0, 'pay'), call('앞의 객체', '뒤의 객체', 1.05, 'charge'),
        call('주문', '앞의 객체', 1.6, '값?'), call('앞의 객체', '뒤의 객체', 2.65, '값?'),
        call('주문', '앞의 객체', 3.2, '사진?'), back('앞의 객체', '주문', 4.25, '사진'),
        call('주문', '앞의 객체', 5.3, 'place'), call('앞의 객체', '뒤의 객체', 6.35, '줄이기'), call('앞의 객체', '뒤의 객체', 7.4, '돈 받기'),
      ],
      notes: [say('앞의 객체', 0.6, '어댑터', 2.05), say('앞의 객체', 2.25, '데코레이터', 3.65), say('앞의 객체', 3.85, '프록시', 5.4), say('앞의 객체', 5.6, '퍼사드', 8.4)],
      cards: [{ title: '앞의 객체가 하는 일', cols: ['이름', '부르는 방법', '세운 까닭'], lines: timeline([[['어댑터', '바꾼다', '서로 안 맞아서'], 1, '', ''], [['데코레이터', '그대로', '기능을 더하려고'], 2.6, '', ''], [['프록시', '그대로', '거르거나 미루려고'], 4.2, '', ''], [['퍼사드', '새로 만든다', '뒤쪽이 복잡해서'], 6.3, '', '']]) }],
    },
    {
      kind: '요약', short: '정리', title: '양쪽은 그대로, 사이만 바뀝니다',
      body: ['<dl class="terms"><dt>어댑터</dt><dd>서로 다른 부르는 방법을 이어 줍니다</dd><dt>데코레이터</dt><dd>같은 방법으로 부르는 객체로 감싸 기능을 더합니다</dd><dt>프록시</dt><dd>부탁을 대신 받아 기억하거나, 막거나, 미룹니다</dd><dt>퍼사드</dt><dd>복잡한 뒤쪽을 창구 하나로 보여 줍니다</dd></dl>', '구조 패턴은 셋이 남았습니다. 다음에는 세트 안에 든 세트, 곱절로 느는 클래스, 똑같은 그림 천 장을 다룹니다.'],
      ...FRONT, packets: round(['주문', '앞의 객체', '뒤의 객체'], 0, '부탁', '답'),
      cards: [{ title: '왜 사이에 세우나?', cols: ['까닭', '패턴'], lines: [['부르는 방법이 안 맞는다', '어댑터'], ['기능을 더하고 싶다', '데코레이터'], ['막거나 미루고 싶다', '프록시'], ['여럿을 하나로 줄이고 싶다', '퍼사드']].map((cells) => ({ cells })) }],
    },
  ],
};
