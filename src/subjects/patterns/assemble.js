import { marked, timeline } from '../kit.js';
import { back, call, legend, place, say } from './kit.js';

const TREE = place({ '가족 세트': [0, 0], 주스: [-290, 0], '아침 세트': [0, -290], 라테: [-290, -290], 쿠키: [0, -580] }, ['가족 세트', '주스'], ['가족 세트', '아침 세트'], ['아침 세트', '라테'], ['아침 세트', '쿠키']);
const WAYS = { '준비 알림': [0, 0], 메일: [-290, 0], '할인 소식': [-290, -290], 문자: [0, -290] };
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
      body: ['가족 세트에는 주스와 아침 세트가 들어 있고, 아침 세트에는 다시 라테와 쿠키가 들어 있습니다. 값을 더하는 코드는 꺼낸 것이 음료인지 세트인지 <strong>매번 물어봐야</strong> 합니다. 세트라면 열어서 그 안을 또 물어봅니다.', '지금은 두 겹이지만 “가족 세트 두 개를 묶은 파티 세트”가 생기면 물어보는 코드도 한 겹 더 깊어집니다. 값뿐 아니라 이름 적기, 재고 확인에도 같은 코드가 되풀이됩니다.'],
      things: {}, trays: [['가족 세트', ['주스', '세트'], 0.5], ['아침 세트', ['라테', '쿠키'], 2]].map(([label, names, at], r) => ({ label, at: [r * 62, r * -190], back: r === 1, lines: names.map((n, i) => ({ cells: [n], ...(r ? { at: at + i * 0.5, state: 'checking' } : { then: [{ at: at + i * 0.6, state: i ? 'checking' : 'passed' }] }) })) })),
      code: 'for (const item of familySet.items) {\n  if (item instanceof SetMenu) {\n    for (const x of item.items) {\n      if (x instanceof SetMenu) // 또?',
    },
    {
      kind: '해결', short: '컴포지트', title: '하나든 묶음이든 똑같이 묻습니다',
      body: ['음료, 쿠키, 세트가 모두 <code>price()</code>를 할 줄 알게 합니다. 음료는 자기 값을 답하고, 세트는 <strong>안에 든 것들에게 똑같이 묻고 더해서</strong> 답합니다. 묻는 쪽은 상대가 하나짜리인지 묶음인지 가리지 않습니다. 이렇게 나무처럼 뻗은 구조를 하나처럼 다루는 것이 <strong>컴포지트</strong>입니다.', '세트가 몇 겹이든 코드는 한 줄도 늘지 않습니다. 폴더 안에 폴더가 있는 파일 탐색기도 같은 모양입니다. 겹칠 일이 없는 평범한 목록이라면 반복문 하나로 충분합니다.'],
      ...TREE, packets: [call('가족 세트', '주스', 0, '값?'), back('주스', '가족 세트', 1.2, '3000'), call('가족 세트', '아침 세트', 0.4, '값?'), call('아침 세트', '라테', 1.6, '값?'), back('라테', '아침 세트', 2.8, '4000'), call('아침 세트', '쿠키', 2, '값?'), back('쿠키', '아침 세트', 3.2, '2000'), back('아침 세트', '가족 세트', 4.5, '6000')],
      notes: [say('가족 세트', 5.6, '9000원')],
      code: 'class SetMenu implements Item {\n  constructor(private items: Item[]) {}\n  price(): number {\n    return this.items.reduce(\n      (sum, x) => sum + x.price(), 0);\n  } }',
    },
    {
      kind: '문제', short: '곱해지는 클래스', title: '두 가지가 따로 늘면 곱해집니다',
      body: ['알림에는 “음료가 준비됐어요”라는 준비 알림과 “오늘만 할인”이라는 할인 소식이 있습니다. 보내는 방법은 문자와 메일입니다. 상속으로 만들면 <code>ReadySms</code>, <code>ReadyMail</code>, <code>SaleSms</code>, <code>SaleMail</code>, 네 개가 필요합니다.', '여기에 앱 알림을 더하면 클래스가 둘 늘고, 새 알림 종류를 더하면 셋이 또 늡니다. <strong>무엇을 알리나</strong>와 <strong>어떻게 보내나</strong>는 서로 상관없는데, 한 클래스에 붙여 놓아 곱셈이 되었습니다.'],
      things: {}, trays: ['준비 알림', '할인 소식', '적립 안내'].map((label, r) => ({ label, at: [0, r * -170], lines: ['문자', '메일', '앱'].map((n, i) => ({ cells: [n], at: r === 2 ? 2.4 + i * 0.2 : i === 2 ? 1.2 + r * 0.2 : 0.1, state: r === 2 || i === 2 ? 'bad' : '' })) })),
      cards: [{ title: '필요한 클래스', cols: ['알림 종류', '보내는 방법', '클래스'], lines: timeline([[['2', '2', '4개'], 0.1, '', ''], [['2', '앱까지 3', '6개'], 1.4, '늘어남', 'bad'], [['적립까지 3', '3', '9개'], 2.8, '늘어남', 'bad']]) }],
    },
    {
      kind: '해결', short: '브리지', title: '둘로 나누고 다리로 잇습니다',
      body: ['알림 종류와 보내는 방법을 <strong>따로따로</strong> 만들고, 알림이 “보내는 부품”을 하나 갖고 있게 합니다. 첫 레슨의 합성입니다. 그러면 곱셈이 덧셈으로 바뀝니다. 셋씩이면 9개 대신 6개입니다. 두 갈래가 서로를 건드리지 않고 늘어나게 잇는 것이 <strong>브리지</strong>입니다.', '그림에서 준비 알림은 문자로도 메일로도 나가지만 준비 알림의 코드는 하나입니다. 어댑터와 모양이 닮았지만, 어댑터는 이미 있는 것을 나중에 맞추고 브리지는 <strong>처음부터 나눠 설계합니다</strong>. 한쪽만 늘어난다면 나눌 필요가 없습니다.'],
      ...place(WAYS, ['준비 알림', '문자'], ['준비 알림', '메일'], ['할인 소식', '메일'], ['할인 소식', '문자']),
      packets: [call('준비 알림', '문자', 0, '준비됨'), call('준비 알림', '메일', 1.4, '준비됨'), call('할인 소식', '문자', 2.8, '할인'), call('할인 소식', '메일', 4.2, '할인')],
      code: 'const ready = new Ready(new Sms());\nready.tell(42); // 42번 손님께 문자로\n\nconst mail = new Ready(new Mail());\nmail.tell(42);  // 같은 알림을 메일로',
    },
    {
      kind: '문제', short: '똑같은 그림', title: '주문 천 개가 같은 그림을 듭니다',
      body: ['주방 화면에는 오늘 받은 주문 천 개가 보이고, 줄마다 음료 그림이 있습니다. 주문 객체가 저마다 그림을 하나씩 갖고 있어서, <strong>똑같은 라테 그림이 수백 장</strong> 메모리에 쌓입니다.', '음료는 세 가지뿐입니다. 그림 천 장 가운데 서로 다른 것은 세 장이고 나머지는 모두 복사본입니다.'],
      things: {}, trays: [{ label: '주문마다 가진 그림', at: [0, 0], lines: PICTURES.map((n, i) => ({ cells: [n], at: 0.3 + i * 0.35, state: PICTURES.indexOf(n) < i ? 'bad' : '' })) }],
      cards: [{ title: '그림이 쓰는 메모리 (예)', cols: ['주문', '그림 200KB씩'], lines: timeline([[['1개', '200KB'], 0.3, '', ''], [['6개', '1.2MB'], 2.05, '', 'checking'], [['1000개', '200MB'], 2.8, '너무 많음', 'bad']]) }],
    },
    {
      kind: '해결', short: '플라이웨이트', title: '같은 것은 하나만 두고 함께 씁니다',
      body: ['그림은 종류마다 하나만 만들어 두고, 주문들은 그 그림을 <strong>함께 가리킵니다</strong>. 주문마다 다른 것(번호, 손님 이름)만 주문이 갖습니다. 많은 객체가 공통된 부분을 나눠 써서 가벼워지는 것이 <strong>플라이웨이트</strong>입니다. 권투의 가장 가벼운 체급에서 온 이름입니다.', '함께 쓰는 그림은 <strong>바꾸면 안 됩니다</strong>. 한 주문이 라테 그림에 하트를 그려 넣으면 모든 라테에 하트가 생깁니다. 객체가 수천 개쯤 되고 메모리가 실제로 모자랄 때만 씁니다. 몇십 개라면 코드만 복잡해집니다.'],
      things: {}, trays: [{ label: '주문', at: [-90, 0], lines: PICTURES.map((n, i) => ({ cells: [`${i + 1}번`, n] })) }, { label: '함께 쓰는 그림', at: [2, -200], back: true, lines: KINDS.map((n, i) => ({ cells: [n], at: [0.5, 0.9, 1.7][i], state: 'new' })) }],
      joins: PICTURES.map((n, i) => ({ from: [0, i], to: [1, KINDS.indexOf(n)], at: 0.6 + i * 0.4 })),
      code: 'const pics = new Map<string, Pic>();\nfunction pictureOf(menu: string) {\n  if (!pics.has(menu))\n    pics.set(menu, new Pic(menu));\n  return pics.get(menu)!;\n}',
      cards: [{ title: '주문 1000개의 그림 (예)', cols: ['', '저마다', '함께'], lines: timeline([[['그림 수', '1000장', '3장'], 2.8], [['메모리', '200MB', '0.6MB'], 3.2]]) }],
    },
    {
      kind: '개념', short: '구조 일곱', title: '이런 고민이면 이 이름입니다',
      body: ['지난 레슨과 이번 레슨에서 구조 패턴 일곱 가지를 모두 만났습니다. 공통점이 있습니다. 일곱 가지 모두 새 기능을 <strong>안에 욱여넣지 않고, 객체를 이어 붙여</strong> 풉니다.', '카드의 왼쪽은 실제로 마주치는 고민이고 오른쪽은 그때 떠올릴 이름입니다. 고민이 먼저입니다. 이름부터 정하고 쓸 곳을 찾으면 필요 없는 객체가 생깁니다.'],
      things: {}, trays: [{ label: '사이에 세우기', at: [0, 0], lines: ['어댑터', '데코', '프록시', '퍼사드'].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.4, state: '' })) }, { label: '짜 맞추기', at: [0, -190], back: true, lines: ['컴포', '브리지', '플라이'].map((n, i) => ({ cells: [n], at: 1.9 + i * 0.4, state: 'new' })) }],
      cards: [{ title: '고민과 패턴', cols: ['고민', '패턴'], lines: [['부르는 방법이 안 맞다', '어댑터'], ['기능을 겹겹이 더한다', '데코레이터'], ['가기 전에 거르거나 미룬다', '프록시'], ['뒤쪽이 복잡하다', '퍼사드'], ['묶음 안에 묶음이 있다', '컴포지트'], ['두 가지가 따로 는다', '브리지'], ['같은 것이 너무 많다', '플라이웨이트']].map((cells, i) => ({ cells, at: 0.3 + i * 0.4, state: i < 4 ? '' : 'new' })) }],
    },
    {
      kind: '요약', short: '정리', title: '곱셈과 겹침을 이어 붙여 풉니다',
      body: ['<dl class="terms"><dt>컴포지트</dt><dd>하나와 묶음을 똑같이 다룹니다</dd><dt>브리지</dt><dd>따로 늘어나는 둘을 나누고 잇습니다</dd><dt>플라이웨이트</dt><dd>같은 부분은 하나만 두고 함께 씁니다</dd><dt>공통점</dt><dd>물려받지 않고 객체를 이어 붙입니다</dd></dl>', '객체를 만들고 이었으니 이제 일을 시킬 차례입니다. 다음에는 누가 무슨 일을 맡을지 나누는 행동 패턴을 봅니다.'],
      ...TREE, packets: [call('가족 세트', '아침 세트', 0, '값?'), back('아침 세트', '가족 세트', 1.5, '6000')],
      cards: [{ title: '클래스와 객체의 수', cols: ['패턴', '전', '후'], lines: marked([[['브리지', '3 × 3', '3 + 3'], 0.4], [['플라이웨이트', '1000장', '3장'], 0.9]]) }],
    },
  ],
};
