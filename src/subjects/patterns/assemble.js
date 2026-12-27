import { marked, stack, timeline } from '../kit.js';
import { back, call, legend, place, say } from './kit.js';

const TREE = place({ '가족 세트': [0, 0], 주스: [-290, 0], '아침 세트': [0, -290], 라테: [-290, -290], 쿠키: [0, -580] }, ['가족 세트', '주스'], ['가족 세트', '아침 세트'], ['아침 세트', '라테'], ['아침 세트', '쿠키']);
const WAYS = { '할인 소식': [0, 0], '준비 알림': [-350, 0], 문자: [0, -400], 메일: [-350, -400] };
const PICTURES = ['라테', '홍차', '라테', '주스', '라테', '홍차'];
const KINDS = ['라테', '홍차', '주스'];

export const assemble = {
  id: 'assemble',
  title: '작은 것으로 크게 짜기',
  summary: '구조 패턴 셋: 컴포지트, 브리지, 플라이웨이트와 구조 패턴 일곱의 정리',
  legend,
  steps: [
    {
      kind: '문제', short: '세트 속 세트', title: '세트 안에 또 세트가 있습니다',
      body: ['가족 세트에는 주스와 아침 세트가 들어 있고, 아침 세트에는 다시 라테와 쿠키가 들어 있습니다. 지금 세트는 물건을 담은 상자일 뿐이라 자기 값을 모릅니다. 그래서 값을 더하는 코드가 하나 꺼낼 때마다 “이것도 세트인가?” 하고 <strong>매번 확인해야</strong> 합니다. 세트라면 열어서 안에 든 것을 또 확인합니다.', '지금은 두 겹이지만, 가족 세트 두 개를 묶은 파티 세트가 생기면 확인하는 코드도 한 겹 더 깊어집니다. 이름을 적거나 재고를 확인하는 코드에서도 같은 일이 되풀이됩니다.'],
      ...place({ 주스: [0, 0], 라테: [0, -290], 쿠키: [0, -500] }), zones: [{ label: '가족 세트', at: [-150, -640, 150, 110], side: true }, { label: '아침 세트', at: [-105, -605, 105, -185], side: true }],
      notes: [say('주스', 0.2, '세트인가?'), say('라테', 0.8, '세트인가?'), say('쿠키', 1.3, '세트인가?')],
      code: {
        TypeScript: 'for (const item of familySet.items) {\n  if (item instanceof SetMenu) {\n    for (const x of item.items) {\n      if (x instanceof SetMenu) // 또?',
        Python: 'for item in family_set.items:\n  if isinstance(item, SetMenu):\n    for x in item.items:\n      if isinstance(x, SetMenu):  # 또?',
        Java: 'for (var item : familySet.items) {\n  if (item instanceof SetMenu set) {\n    for (var x : set.items) {\n      if (x instanceof SetMenu) // 또?',
        Kotlin: 'for (item in familySet.items) {\n  if (item is SetMenu) {\n    for (x in item.items) {\n      if (x is SetMenu) // 또?',
      },
    },
    {
      kind: '해결', short: '컴포지트', title: '하나든 묶음이든 똑같이 묻습니다',
      body: ['이번에는 세트도 자기 값을 답할 수 있게 만듭니다. 음료, 쿠키, 세트에 모두 <code>price()</code>를 둡니다. 라테는 자기 값 4000원을 답하고, 세트는 <strong>안에 든 것들에게 값을 묻고 더해서</strong> 답합니다. 그래서 가족 세트는 주스와 아침 세트에게 똑같이 “값?” 하고 물으면 됩니다. 이렇게 하나짜리와 묶음을 같은 방법으로 다루는 것이 <strong>컴포지트</strong>입니다.', '세트가 몇 겹이든 “세트인가?” 하고 확인하는 코드가 없습니다. 컴퓨터의 폴더도 이런 모양입니다. 폴더의 크기를 물으면 안에 든 파일과 폴더의 크기를 모두 더해 알려 줍니다. 묶음 안에 묶음이 들어갈 일이 없다면 평범한 목록으로 충분합니다.'],
      ...TREE, packets: [call('가족 세트', '주스', 0, '값?'), back('주스', '가족 세트', 1.2, '3000'), call('가족 세트', '아침 세트', 0.4, '값?'), call('아침 세트', '라테', 1.6, '값?'), back('라테', '아침 세트', 2.8, '4000'), call('아침 세트', '쿠키', 2, '값?'), back('쿠키', '아침 세트', 3.2, '2000'), back('아침 세트', '가족 세트', 4.5, '6000')],
      notes: [say('아침 세트', 4.3, '4000+2000'), say('가족 세트', 5.6, '9000원')],
      code: {
        TypeScript: 'class SetMenu implements Item {\n  items: Item[] = [];\n  price() {\n    let sum = 0;\n    for (const x of this.items)\n      sum += x.price(); // 똑같이 묻기\n    return sum;\n  } }',
        Python: 'class SetMenu:\n  def __init__(self, items):\n    self.items = items\n  def price(self):  # 똑같이 묻기\n    return sum(x.price()\n               for x in self.items)',
        Java: 'class SetMenu implements Item {\n  List<Item> items = new ArrayList<>();\n  public int price() {\n    int sum = 0;\n    for (Item x : items)\n      sum += x.price(); // 똑같이 묻기\n    return sum;\n  } }',
        Kotlin: 'class SetMenu(val items: List<Item>) :\n    Item {\n  override fun price() =\n    items.sumOf { it.price() } // 묻기\n}',
      },
    },
    {
      kind: '문제', short: '곱해지는 클래스', title: '두 가지가 따로 늘면 곱해집니다',
      body: ['카페 앱이 보내는 알림에는 “음료가 준비됐어요”라는 준비 알림과 “오늘만 할인”이라는 할인 소식이 있습니다. 보내는 방법은 문자와 메일입니다. 짝마다 클래스를 하나씩 만들면 <code>ReadySms</code>, <code>ReadyMail</code>, <code>SaleSms</code>, <code>SaleMail</code>까지 네 개가 필요합니다.', '여기에 앱으로 보내는 방법을 더하면 클래스가 둘 늘고, 적립 안내라는 새 알림을 더하면 셋이 또 늡니다. <strong>무엇을 알리나</strong>와 <strong>어떻게 보내나</strong>는 서로 상관이 없는데 한 클래스에 함께 적었기 때문에, 클래스 수가 둘을 곱한 만큼 됩니다.'],
      things: {}, trays: ['준비 알림', '할인 소식', '적립 안내'].map((label, r) => ({ label, at: [0, r * -170], lines: ['문자', '메일', '앱'].map((n, i) => ({ cells: [n], at: r === 2 ? 2.4 + i * 0.2 : i === 2 ? 1.2 + r * 0.2 : 0.1, state: r === 2 || i === 2 ? 'bad' : '' })) })),
      cards: [{ title: '필요한 클래스', cols: ['알림', '보내는 방법', '클래스'], lines: timeline([[['2가지', '2가지', '4개'], 0.1, '', ''], [['2가지', '3가지', '6개'], 1.4, '앱 추가', 'bad'], [['3가지', '3가지', '9개'], 2.8, '적립 추가', 'bad']]) }],
    },
    {
      kind: '해결', short: '브리지', title: '둘로 나누고 다리로 잇습니다',
      body: ['알림과 보내는 방법을 <strong>따로따로</strong> 만듭니다. 알림 객체는 문자나 메일 같은 “보내는 부품”을 하나 갖고 있다가, 보낼 때 그 부품에게 맡깁니다. 첫 레슨에서 본 합성입니다. 알림이 셋, 방법이 셋이면 클래스는 아홉 개가 아니라 셋 더하기 셋, 여섯 개입니다. 이렇게 두 갈래를 나눠 놓고 다리처럼 잇는 것이 <strong>브리지</strong>입니다.', '그림에서 준비 알림은 문자로도 메일로도 나가지만 준비 알림 클래스는 하나입니다. 문자도 마찬가지로 하나를 두 알림이 씁니다. 지난 레슨의 어댑터는 이미 있는 코드를 나중에 맞추는 것이고, 브리지는 처음부터 둘로 나눠 만드는 것입니다. 한쪽만 늘어난다면 나눌 필요가 없습니다.'],
      ...place(WAYS, ['준비 알림', '문자'], ['준비 알림', '메일'], ['할인 소식', '문자']), zones: [{ label: '무엇을 알리나', at: [-445, -90, 90, 90] }, { label: '어떻게 보내나', at: [-445, -490, 90, -310], back: true }],
      packets: [call('준비 알림', '문자', 0, '준비됨'), call('준비 알림', '메일', 1.4, '준비됨'), call('할인 소식', '문자', 2.8, '할인')],
      code: {
        TypeScript: 'const ready = new Ready(new Sms());\nready.tell(42); // 42번 손님께 문자로\n\nconst mail = new Ready(new Mail());\nmail.tell(42);  // 같은 알림을 메일로',
        Python: 'ready = Ready(Sms())\nready.tell(42)  # 42번 손님께 문자로\n\nmail = Ready(Mail())\nmail.tell(42)   # 같은 알림을 메일로',
        Java: 'var ready = new Ready(new Sms());\nready.tell(42); // 42번 손님께 문자로\n\nvar mail = new Ready(new Mail());\nmail.tell(42);  // 같은 알림을 메일로',
        Kotlin: 'val ready = Ready(Sms())\nready.tell(42) // 42번 손님께 문자로\n\nval mail = Ready(Mail())\nmail.tell(42)  // 같은 알림을 메일로',
      },
    },
    {
      kind: '문제', short: '똑같은 그림', title: '주문마다 같은 그림을 따로 갖습니다',
      body: ['주방 화면은 오늘 받은 주문 천 개를 음료 그림과 함께 보여 줍니다. 지금은 주문 객체가 저마다 그림을 하나씩 따로 갖고 있어서, <strong>똑같은 라테 그림이 수백 장</strong> 메모리에 쌓입니다.', '그런데 음료는 라테, 홍차, 주스 세 가지뿐입니다. 그림 천 장 가운데 서로 다른 것은 세 장이고, 나머지 997장은 이미 있는 그림의 복사본입니다. 그림에서 빨간 것이 복사본입니다.'],
      things: {}, trays: [{ label: '주문마다 가진 그림', at: [0, 0], lines: PICTURES.map((n, i) => ({ cells: [n], at: 0.3 + i * 0.35, state: PICTURES.indexOf(n) < i ? 'bad' : '' })) }],
      cards: [{ title: '그림이 쓰는 메모리 (예)', cols: ['주문', '그림 200KB씩'], lines: timeline([[['1개', '200KB'], 0.3, '', ''], [['6개', '1.2MB'], 2.05, '', 'checking'], [['1000개', '200MB'], 2.8, '너무 많음', 'bad']]) }],
    },
    {
      kind: '해결', short: '플라이웨이트', title: '같은 것은 하나만 두고 함께 씁니다',
      body: ['그림은 음료마다 한 장만 만들어 두고, 주문들은 그 한 장을 <strong>함께 씁니다</strong>. 그림의 화살표처럼 라테를 시킨 1번, 3번, 5번 주문은 모두 같은 라테 그림을 가리킵니다. 번호나 손님 이름처럼 주문마다 다른 것만 주문이 따로 갖습니다. 이렇게 많은 객체가 똑같은 부분을 함께 써서 메모리를 아끼는 것이 <strong>플라이웨이트</strong>입니다. 권투의 가벼운 체급 이름입니다.', '함께 쓰는 그림은 바꾸면 안 됩니다. 한 주문이 라테 그림에 하트를 그려 넣으면 모든 라테 주문에 하트가 생깁니다. 객체가 아주 많아 메모리가 실제로 모자랄 때 씁니다. 몇십 개라면 코드만 복잡해집니다.'],
      things: {}, trays: [{ label: '주문', at: [-90, 0], lines: PICTURES.map((n, i) => ({ cells: [`${i + 1}번`, n] })) }, { label: '함께 쓰는 그림', at: [2, -200], back: true, lines: KINDS.map((n, i) => ({ cells: [n], at: [0.5, 0.9, 1.7][i], state: 'new' })) }],
      joins: PICTURES.map((n, i) => ({ from: [0, i], to: [1, KINDS.indexOf(n)], at: 0.6 + i * 0.4 })),
      code: {
        TypeScript: 'const pics = new Map<string, Pic>();\nfunction pictureOf(menu: string) {\n  if (!pics.has(menu))\n    pics.set(menu, new Pic(menu));\n  return pics.get(menu)!;\n}',
        Python: 'pics = {}\ndef picture_of(menu):\n  if menu not in pics:\n    pics[menu] = Pic(menu)\n  return pics[menu]',
        Java: 'Map<String, Pic> pics =\n  new HashMap<>();\nPic pictureOf(String menu) {\n  if (!pics.containsKey(menu))\n    pics.put(menu, new Pic(menu));\n  return pics.get(menu);\n}',
        Kotlin: 'val pics = mutableMapOf<String, Pic>()\nfun pictureOf(menu: String) =\n  pics.getOrPut(menu) { Pic(menu) }',
      },
      cards: [{ title: '주문 1000개의 그림 (예)', cols: ['', '저마다', '함께'], lines: timeline([[['그림 수', '1000장', '3장'], 2.8], [['메모리', '200MB', '0.6MB'], 3.2]]) }],
    },
    {
      kind: '개념', short: '구조 일곱', title: '이런 고민이면 이 이름입니다',
      body: ['지난 레슨과 이번 레슨에서 구조 패턴 일곱 가지를 모두 만났습니다. 공통점이 있습니다. 한 객체 안에 코드를 자꾸 더하는 대신 <strong>객체와 객체를 이어서</strong> 풉니다. 사이에 하나를 세우는 것이 넷, 여럿을 짜 맞추는 것이 셋입니다.', '카드의 왼쪽은 실제로 마주치는 고민이고 오른쪽은 그때 떠올릴 이름입니다. 고민이 먼저입니다. 이름부터 정하고 쓸 곳을 찾으면 필요 없는 객체가 생깁니다.'],
      things: {}, trays: [stack('사이에 세우기', [0, 0], ['어댑터', '데코레이터', '프록시', '퍼사드'].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.4, state: '' }))), { ...stack('짜 맞추기', [0, -250], ['컴포지트', '브리지', '플라이웨이트'].map((n, i) => ({ cells: [n], at: 1.9 + i * 0.4, state: 'new' }))), back: true }],
      cards: [{ title: '고민과 패턴', cols: ['고민', '패턴'], lines: [['부르는 방법이 안 맞다', '어댑터'], ['기능을 겹겹이 더한다', '데코레이터'], ['가기 전에 거르거나 미룬다', '프록시'], ['뒤쪽이 복잡하다', '퍼사드'], ['묶음 안에 묶음이 있다', '컴포지트'], ['두 가지가 따로 는다', '브리지'], ['같은 것이 너무 많다', '플라이웨이트']].map((cells, i) => ({ cells, at: 0.3 + i * 0.4, state: i < 4 ? '' : 'new' })) }],
    },
    {
      kind: '요약', short: '정리', title: '나누고, 묶고, 함께 씁니다',
      body: ['<dl class="terms"><dt>컴포지트</dt><dd>하나와 묶음을 똑같이 다룹니다</dd><dt>브리지</dt><dd>따로 늘어나는 두 갈래를 나눠 놓고 잇습니다</dd><dt>플라이웨이트</dt><dd>같은 부분은 하나만 두고 함께 씁니다</dd><dt>공통점</dt><dd>한 객체를 키우지 않고 객체끼리 잇습니다</dd></dl>', '객체를 만들고 이었으니 이제 일을 시킬 차례입니다. 다음에는 누가 무슨 일을 맡을지 나누는 행동 패턴을 봅니다.'],
      ...TREE, packets: [call('가족 세트', '주스', 0, '값?'), call('가족 세트', '아침 세트', 0.4, '값?'), call('아침 세트', '라테', 1.6, '값?'), call('아침 세트', '쿠키', 2, '값?'), back('주스', '가족 세트', 1.2, '3000'), back('라테', '아침 세트', 2.8, '4000'), back('쿠키', '아침 세트', 3.2, '2000'), back('아침 세트', '가족 세트', 4.5, '6000')],
      notes: [say('가족 세트', 5.6, '9000원')],
      cards: [{ title: '무엇이 줄었나', cols: ['패턴', '전', '후'], lines: marked([[['컴포지트', '매번 확인', '확인 없음'], 5.5], [['브리지', '클래스 9개', '6개'], 5.9], [['플라이웨이트', '그림 1000장', '3장'], 6.3]]) }],
    },
  ],
};
