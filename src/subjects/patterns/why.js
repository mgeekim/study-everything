import { still, timeline } from '../kit.js';
import { back, call, legend, place, say, split } from './kit.js';

const FILES = ['주문', '환불', '영수증', '통계'];
const DRINKS = ['라테', '샷', '휘핑', '샷휘핑', '시럽', '샷시럽', '휘핑시럽', '셋 다'];

export const why = {
  id: 'why',
  title: '왜 패턴일까',
  summary: '번지는 변경, 바뀌는 것 떼기, 인터페이스, 상속과 합성, 패턴의 뜻과 세 갈래',
  legend,
  steps: [
    {
      kind: '문제', short: '번지는 변경', title: '하나 바꾸는데 네 곳을 고칩니다',
      body: ['작은 카페의 주문 앱이 있습니다. 카드로만 돈을 받다가, 사장님이 “간편 결제도 받아 주세요”라고 부탁했습니다. 부탁은 하나인데 고칠 파일은 넷입니다. 주문, 환불, 영수증, 통계 파일이 저마다 “카드라면 이렇게”라고 적어 두었기 때문입니다.', '다음에 상품권이 생기면 네 곳을 또 고칩니다. 그때 환불 파일을 빠뜨리면, 상품권으로 산 손님만 돈을 돌려받지 못합니다. <strong>부탁은 하나인데 고칠 곳이 번지는 것</strong>, 디자인 패턴이 줄이려는 문제가 이것입니다.'],
      things: {}, trays: [
        { label: '주문 앱의 파일', at: [0, 0], lines: FILES.map((n, i) => ({ cells: [n], then: [{ at: 1.2 + i * 0.6, state: 'bad' }] })) },
        { label: '새 부탁', at: [0, -190], back: true, lines: [{ cells: ['간편'], at: 0.3, state: 'new' }] },
      ],
      code: {
        TypeScript: "if (how === 'card') payCard(won);\nif (how === 'easy') payEasy(won);",
        Python: "if how == 'card': pay_card(won)\nif how == 'easy': pay_easy(won)",
        Java: 'if (how.equals("card")) payCard(won);\nif (how.equals("easy")) payEasy(won);',
        Kotlin: 'if (how == "card") payCard(won)\nif (how == "easy") payEasy(won)',
      },
      cards: [{ title: '간편 결제를 더하려면', cols: ['파일', '고칠 내용'], lines: FILES.map((n, i) => ({ cells: [n, ['결제 방법 고르기', '돌려주는 방법 고르기', '결제 이름 적기', '방법마다 세기'][i]], then: [{ at: 1.2 + i * 0.6, state: 'bad', note: '고침' }] })) }],
    },
    {
      kind: '해결', short: '떼어 놓기', title: '바뀌는 것을 따로 모읍니다',
      body: ['앱을 다시 들여다보니 주문을 받고, 영수증을 내고, 매출을 세는 순서는 결제 방법이 늘어도 <strong>그대로</strong>입니다. 자주 바뀌는 것은 “돈을 어떻게 받고 돌려주나”뿐입니다. 그래서 네 파일에 흩어져 있던 그 부분만 떼어, 결제 방법마다 파일 하나로 모읍니다.', '이제 간편 결제를 더할 때는 새 파일 하나를 쓰면 됩니다. 이미 잘 돌아가는 네 파일은 건드리지 않습니다. 앞으로 볼 패턴은 거의 모두 이 일을 합니다. <strong>무엇이 바뀌는지 찾아, 바뀌지 않는 것에서 떼어 놓습니다.</strong>'],
      things: {}, trays: [
        { label: '그대로인 파일', at: [0, 0], lines: FILES.map((n) => ({ cells: [n] })) },
        { label: '결제 방법 파일', at: [0, -190], back: true, lines: [{ cells: ['카드'] }, { cells: ['간편'], at: 1, state: 'new' }, { cells: ['상품권'], at: 2.2, state: 'new' }] },
      ],
      cards: [{ title: '새 결제 방법을 더할 때', cols: ['부탁', '새로 쓰는 파일', '고치는 파일'], lines: timeline([[['간편 결제', '1개', '0개'], 1], [['상품권', '1개', '0개'], 2.2]]) }],
    },
    {
      kind: '개념', short: '인터페이스', title: '누구인지 말고, 할 수 있는 일을 봅니다',
      body: ['결제 방법을 떼어 놓았어도, 주문 코드가 “카드 결제야, 돈 받아”라고 콕 집어 부르면 간편 결제로 바꿀 때 주문 코드도 고쳐야 합니다. 그래서 “돈을 받는 부품은 모두 <code>pay</code>라는 이름으로 부를 수 있어야 한다”라고 약속합니다. 어떤 일을 할 수 있는지만 적은 이 약속이 <strong>인터페이스</strong>입니다.', '그림에서 주문은 두 번 모두 똑같이 <code>pay</code>를 부릅니다. 카드 결제를 간편 결제로 바꿔 끼워도 주문은 <strong>고칠 것이 없습니다</strong>. 디자인 패턴을 처음 모은 책은 이것을 “구현이 아니라 인터페이스에 맞춰 짜라”라고 적었습니다. 구현은 약속한 일을 실제로 하는 코드입니다.'],
      ...split('주문', '간편 결제', '카드 결제', [2.8], [-9, 2.5]), off: { browser: [-9, 2.8], ram: 2.5 }, packets: [call('주문', '카드 결제', 0, 'pay'), back('카드 결제', '주문', 1.3, '성공'), call('주문', '간편 결제', 3.2, 'pay'), back('간편 결제', '주문', 4.5, '성공')],
      notes: [say('간편 결제', 2.7, '바꿔 끼움', 4)],
      code: {
        TypeScript: 'interface Payment {\n  pay(won: number): boolean;\n}\nfunction order(p: Payment) {\n  return p.pay(4500);\n}',
        Python: 'class Payment(Protocol):\n  def pay(self, won: int) -> bool: ...\n\ndef order(p: Payment):\n  return p.pay(4500)',
        Java: 'interface Payment {\n  boolean pay(int won);\n}\nboolean order(Payment p) {\n  return p.pay(4500);\n}',
        Kotlin: 'interface Payment {\n  fun pay(won: Int): Boolean\n}\nfun order(p: Payment) = p.pay(4500)',
      },
    },
    {
      kind: '문제', short: '상속의 덫', title: '토핑 셋에 클래스가 여덟 개입니다',
      body: ['<strong>클래스</strong>는 객체를 만드는 설계도이고, 객체는 그 설계도로 만든 물건 하나하나입니다. 이미 있는 설계도를 물려받아 조금 보탠 새 설계도를 만드는 것이 <strong>상속</strong>입니다. 라테 클래스를 물려받아 “샷 라테” 클래스를 만드는 식입니다. 토핑이 하나일 때는 편합니다.', '그런데 휘핑이 생기면 “휘핑 라테”뿐 아니라 “샷과 휘핑 라테”도 있어야 합니다. 토핑이 하나 늘 때마다 클래스가 두 배가 됩니다. 게다가 한번 “휘핑 라테”로 만든 객체는 끝까지 휘핑 라테입니다. 손님이 마음을 바꿔 휘핑을 빼 달라고 하면 다른 클래스로 새로 만들어야 합니다.'],
      things: {}, trays: [0, 1].map((r) => ({ label: r ? '시럽까지 더하면' : '라테의 클래스', at: [0, r * -190], back: r === 1, lines: DRINKS.slice(r * 4, r * 4 + 4).map((n, i) => ({ cells: [n], tile: r ? ['시럽', '＋샷', '＋휘핑', '셋 다'][i] : n, at: r ? 2.4 + i * 0.15 : i ? (i === 1 ? 0.6 : 1.4 + (i - 2) * 0.15) : 0, state: r ? 'bad' : '' })) })),
      cards: [{ title: '토핑 수와 라테 클래스 수', cols: ['토핑', '클래스'], lines: timeline([[['없음', '1개'], 0, '', ''], [['샷', '2개'], 0.6, '', ''], [['샷, 휘핑', '4개'], 1.4, '', 'checking'], [['샷, 휘핑, 시럽', '8개'], 2.4, '두 배씩', 'bad']]) }],
    },
    {
      kind: '해결', short: '합성', title: '물려받지 말고, 가지고 있습니다',
      body: ['이번에는 토핑이 든 라테를 종류마다 만들지 않습니다. 라테, 샷, 휘핑, 시럽 클래스를 하나씩만 만들고, 라테 객체가 <strong>토핑 객체를 갖고 있게</strong> 합니다. 이렇게 작은 객체를 모아 큰 객체를 만드는 것이 <strong>합성</strong>입니다.', '손님이 샷을 더해 달라고 하면 라테에 샷을 넣고, 휘핑을 빼 달라고 하면 휘핑만 꺼냅니다. 앞에서는 클래스가 여덟 개였는데 이제 네 개면 됩니다. 상속이 늘 나쁜 것은 아닙니다. “라테는 음료다”처럼 정말로 그 종류이고 갈래가 적으면 상속이 더 간단합니다.'],
      things: {}, trays: [
        { label: '클래스는 네 개', at: [0, 0], lines: ['라테', '샷', '휘핑', '시럽'].map((n) => ({ cells: [n] })) },
        { label: '손님의 라테 한 잔', at: [0, -190], back: true, lines: [{ cells: ['라테'], at: 0, state: 'new' }, { cells: ['샷'], at: 0.8, state: 'new' }, { cells: ['휘핑'], at: 1.6, state: 'new', then: [{ at: 3.4, state: 'lost' }] }, { cells: ['시럽'], at: 2.4, state: 'new' }] },
      ],
      code: {
        TypeScript: 'latte.add(shot);\nlatte.add(whip);\nlatte.add(syrup);\nlatte.remove(whip); // 휘핑만 뺍니다',
        Python: 'latte.add(shot)\nlatte.add(whip)\nlatte.add(syrup)\nlatte.remove(whip)  # 휘핑만 뺍니다',
        Java: 'latte.add(shot);\nlatte.add(whip);\nlatte.add(syrup);\nlatte.remove(whip); // 휘핑만 뺍니다',
        Kotlin: 'latte.add(shot)\nlatte.add(whip)\nlatte.add(syrup)\nlatte.remove(whip) // 휘핑만 뺍니다',
      },
      cards: [{ title: '라테 한 잔에 일어난 일', cols: ['손님의 말', '새 클래스'], lines: timeline([[['샷 추가요', '없음'], 0.8, '넣음'], [['휘핑도요', '없음'], 1.6, '넣음'], [['시럽도요', '없음'], 2.4, '넣음'], [['휘핑은 빼 주세요', '없음'], 3.4, '뺌', 'checking']]) }],
    },
    {
      kind: '개념', short: '디자인 패턴', title: '자주 쓰는 풀이에 붙인 이름입니다',
      body: ['프로그램을 만들다 보면 비슷한 문제를 자꾸 만나고, 많은 사람이 비슷하게 풀어 왔습니다. 어떤 문제를 어떻게 풀고 그 대가는 무엇인지 정리해 이름을 붙인 것이 <strong>디자인 패턴</strong>입니다. 1994년에 나온 책 『Design Patterns』가 23가지를 모아 널리 알렸습니다. 지은이가 네 명이라 이 네 사람과 책을 <strong>GoF</strong>(Gang of Four)라고 부릅니다.', '이름이 있으면 말이 짧아집니다. 민지가 “라테를 샷 객체로 감싸고, 그것을 다시 휘핑 객체로 감싸자”라고 길게 설명하는 대신 “데코레이터로 하자”라고 말합니다. 그 이름을 아는 준호는 문제와 풀이와 대가를 한꺼번에 떠올립니다. 데코레이터는 세 번째 레슨에서 자세히 봅니다.'],
      ...place({ 민지: [0, 0], 준호: [0, -280] }, ['민지', '준호']), packets: [call('민지', '준호', 0, '데코레이터'), back('준호', '민지', 3, '좋아요')],
      cards: [{ title: '준호가 떠올린 것', cols: ['항목', '내용'], lines: timeline([[['이름', '데코레이터'], 1, '', ''], [['문제', '토핑 조합마다 클래스가 는다'], 1.5, '', ''], [['풀이', '토핑 객체로 겹겹이 감싼다'], 2, '', ''], [['대가', '작은 객체가 많아진다'], 2.5, '', '']]) }],
    },
    {
      kind: '개념', short: '세 갈래', title: '만들기, 잇기, 일 나누기',
      body: ['GoF는 23가지를 하는 일에 따라 셋으로 나눴습니다. 객체를 <strong>어떻게 만들지</strong> 다루는 생성 패턴이 5가지, 객체를 <strong>어떻게 이어 붙일지</strong> 다루는 구조 패턴이 7가지, 객체끼리 <strong>일을 어떻게 나눌지</strong> 다루는 행동 패턴이 11가지입니다. 그림에는 갈래마다 셋씩만 놓았습니다.', '이 주제도 이 순서로 갑니다. 23가지를 한 번씩 만나되 이름을 외울 필요는 없습니다. “무엇이 바뀔 때 무엇이 그대로인가”를 떠올릴 수 있으면 됩니다. 마지막 두 레슨에서는 23가지 밖의 패턴과 실제 코드를 봅니다.'],
      things: {}, trays: [['생성', ['팩토리', '빌더', '싱글턴']], ['구조', ['어댑터', '프록시', '퍼사드']], ['행동', ['전략', '상태', '옵서버']]].map(([label, names], r) => ({ label, at: [0, r * -170], lines: names.map((n, i) => ({ cells: [n], at: 0.4 + r * 0.9 + i * 0.2, state: ['new', '', 'checking'][r] })) })),
      cards: [{ title: 'GoF의 23가지', cols: ['갈래', '수', '묻는 것'], lines: timeline([[['생성', '5', '누가 어떻게 만드나'], 0.4, '', ''], [['구조', '7', '어떻게 이어 붙이나'], 1.3, '', ''], [['행동', '11', '누가 무슨 일을 맡나'], 2.2, '', '']]) }],
    },
    {
      kind: '개념', short: '모양은 여럿', title: '베껴 쓰는 코드가 아닙니다',
      body: ['패턴은 붙여 넣는 코드가 아니라 <strong>생각의 틀</strong>입니다. 같은 패턴도 언어와 상황에 따라 모양이 다릅니다. 그림의 주문은 할인을 직접 계산하지 않고, 할인 부품에 값을 건네 깎인 값을 받습니다. 이렇게 계산하는 방법을 부품으로 떼어 바꿔 끼우는 패턴이 <strong>전략</strong>입니다.', '1994년의 책은 이런 부품을 클래스로 만들었습니다. 요즘 언어에서는 함수 하나면 충분할 때가 많습니다. 그림에서 할인 객체를 할인 함수로 바꿔 끼워도 주문이 건네는 값과 받는 답은 똑같습니다. 그러니 둘 다 전략입니다. 책의 그림과 다르게 생겼다고 틀린 것이 아닙니다.'],
      ...split('주문', '할인 함수', '할인 객체', [2.8], [-9, 2.5]), off: { browser: [-9, 2.8], ram: 2.5 }, packets: [call('주문', '할인 객체', 0, '4500원'), back('할인 객체', '주문', 1.3, '4000원'), call('주문', '할인 함수', 3.2, '4500원'), back('할인 함수', '주문', 4.5, '4000원')],
      notes: [say('할인 함수', 2.7, '바꿔 끼움', 4)],
      code: {
        TypeScript: '// 할인 객체\norder.off = new MorningOff();\n// 할인 함수\norder.off = (won) => won - 500;',
        Python: '# 할인 객체\norder.off = MorningOff()\n# 할인 함수\norder.off = lambda won: won - 500',
        Java: '// 할인 객체\norder.off = new MorningOff();\n// 할인 함수\norder.off = won -> won - 500;',
        Kotlin: '// 할인 객체\norder.off = MorningOff()\n// 할인 함수\norder.off = { won -> won - 500 }',
      },
      cards: [{ title: '주문이 받은 답', cols: ['할인 부품', '4500원을 건네면'], lines: timeline([[['할인 객체', '4000원'], 2.3], [['할인 함수', '4000원'], 5.5, '같은 답']]) }],
    },
    {
      kind: '요약', short: '정리', title: '바뀌는 것을 떼어 놓는 이름들',
      body: ['<dl class="terms"><dt>인터페이스</dt><dd>누구인지는 가리고 할 수 있는 일만 적은 약속</dd><dt>합성</dt><dd>물려받는 대신 작은 객체를 갖고 있기</dd><dt>디자인 패턴</dt><dd>상황, 문제, 풀이, 대가를 묶어 이름 붙인 것</dd><dt>GoF 23가지</dt><dd>생성 5, 구조 7, 행동 11</dd></dl>', '다음에는 첫 갈래인 생성 패턴을 봅니다. <code>new Latte()</code> 한 줄이 왜 문제가 되는지에서 시작합니다.'],
      things: {}, trays: [{ label: '그대로인 것', at: [0, 0], lines: [{ cells: ['주문'] }, { cells: ['영수증'] }] }, { label: '바뀌는 것', at: [0, -190], back: true, lines: [{ cells: ['카드'], state: 'new' }, { cells: ['간편'], state: 'new' }] }],
      cards: [{ title: '패턴을 만날 때마다 물을 것', lines: still('무엇이 바뀌나?', '무엇이 그대로인가?', '대가는 무엇인가?') }],
    },
  ],
};
