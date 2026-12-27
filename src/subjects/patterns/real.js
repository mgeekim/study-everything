import { marked, timeline } from '../kit.js';
import { back, call, legend, line, pass, place, say } from './kit.js';

const CLICK = place({ '담은 수': [-290, 0], '담기 버튼': [0, 0], 합계: [0, -290] }, ['담기 버튼', '담은 수'], ['담기 버튼', '합계']);

export const real = {
  id: 'real',
  title: '실제 코드에서 찾기',
  summary: '브라우저, for...of, 미들웨어, React 속의 패턴과 쓰지 않아도 되는 때, 고르는 법',
  legend,
  steps: [
    {
      kind: '개념', short: '클릭 듣기', title: '버튼에게 미리 신청합니다',
      body: ['웹에서 버튼이 눌린 것을 알아채는 <code>addEventListener</code>를 써 봤다면 이미 옵서버를 쓴 것입니다. 버튼에게 “눌리면 이 함수를 불러 주세요”라고 <strong>신청</strong>합니다. 버튼은 함수가 무슨 일을 하는지 모르고, 눌리면 신청한 함수를 모두 부릅니다.', '한 버튼에 함수를 여럿 신청할 수도 있고, <code>removeEventListener</code>로 취소할 수도 있습니다. 신청, 목록, 알림이라는 세 가지가 있으면 이름이 달라도 옵서버입니다.'],
      ...CLICK, packets: [call('담기 버튼', '담은 수', 1, 'click'), call('담기 버튼', '합계', 1.4, 'click')], notes: [say('담기 버튼', 0.2, '눌림', 3)],
      code: "btn.addEventListener('click', () => {\n  count += 1;\n});\nbtn.addEventListener('click', () => {\n  total += 4000;\n});",
      cards: [{ title: '한 번 눌렀을 때', cols: ['신청한 쪽', '값'], lines: [['담은 수', '0', '1', 2], ['합계', '0원', '4000원', 2.4]].map(([n, a, b, at]) => ({ cells: [n, a], then: [{ at, state: 'new', cells: [n, b], note: '바뀜' }] })) }],
    },
    {
      kind: '개념', short: 'for...of', title: '반복문 속에 이터레이터가 있습니다',
      body: ['자바스크립트의 <code>for...of</code>는 대상에게 이터레이터를 달라고 한 뒤 <code>next()</code>를 되풀이해 부릅니다. 배열인지 <code>Map</code>인지 가리지 않습니다. <code>Symbol.iterator</code>라는 정해진 이름의 메서드만 있으면 <strong>내가 만든 객체도</strong> 돌 수 있습니다.', '<code>function*</code>로 쓰는 <strong>제너레이터</strong>는 이 객체를 알아서 만들어 줍니다. <code>yield</code>에서 값을 하나 주고 멈췄다가, 다음에 부르면 거기서 이어 갑니다. 세트 속의 세트를 차례로 꺼내는 일도 <code>yield*</code> 한 줄입니다.'],
      things: {}, trays: [{ label: 'for...of가 꺼낸 것', at: [0, 0], lines: ['주스', '라테', '쿠키'].map((n, i) => ({ cells: [n], then: [{ at: 0.5 + i, state: 'checking' }, { at: 1.4 + i, state: 'new' }] })) }],
      code: 'class SetMenu {\n  constructor(private items: any[]) {}\n  *[Symbol.iterator](): any {\n    for (const x of this.items)\n      if (x.items) yield* x;\n      else yield x; } }',
      cards: [{ title: '가족 세트를 돌면', cols: ['꺼낸 것', '있던 곳'], lines: timeline([[['주스', '가족 세트'], 0.5, '', ''], [['라테', '그 안의 아침 세트'], 1.5, '', ''], [['쿠키', '그 안의 아침 세트'], 2.5, '', '']]) }],
    },
    {
      kind: '개념', short: '미들웨어', title: '요청이 함수 줄을 지나갑니다',
      body: ['웹 서버를 만드는 Express와 Koa는 요청을 <strong>미들웨어</strong>라는 함수들에 차례로 보냅니다. 함수가 <code>next()</code>를 부르면 다음으로 넘어가고, 부르지 않고 답을 보내면 거기서 끝납니다. 책임 연쇄와 같은 모양입니다. 그림의 로그인 확인은 로그인하지 않은 요청을 스스로 돌려보냅니다.', '책의 책임 연쇄는 줄에서 하나가 맡아 처리하는 모습이지만, 미들웨어는 기록 남기기처럼 <strong>지나가며 조금씩 일하는</strong> 함수도 섞입니다. Koa에서는 <code>await next()</code> 뒤에 적은 일을 돌아오는 길에 하므로, 감싸서 기능을 더하는 데코레이터와도 닮았습니다. 실제 코드는 책의 그림과 딱 맞지 않는 일이 흔합니다.'],
      ...line('손님 앱', '기록', '로그인 확인', '주문 처리'), packets: [...pass(['손님 앱', '기록', '로그인 확인'], 0, '주문'), back('로그인 확인', '기록', 3.6, '401'), back('기록', '손님 앱', 4.8, '401')], notes: [say('로그인 확인', 2.3, '로그인 안 함', undefined, 'bad'), say('주문 처리', 3, '오지 않음')],
      code: "app.use((req, res, next) => {\n  if (req.user) return next();\n  res.status(401).send('로그인하세요');\n});",
    },
    {
      kind: '개념', short: 'React', title: '작은 부품을 넣어 화면을 만듭니다',
      body: ['React의 화면은 작은 부품(컴포넌트)을 다른 부품 안에 넣어 만듭니다. 그림의 <strong>카드</strong>는 테두리만 그리고 안에 무엇이 들어올지 모릅니다. 밖에서 <code>children</code>으로 건네받습니다. 첫 레슨의 합성이고, 부품에 값을 건네는 것은 의존성 주입과 닮았습니다. React의 예전 공식 문서도 <strong>상속 대신 합성</strong>을 권했습니다.', '화면 밖의 데이터를 지켜보는 <code>useSyncExternalStore</code>는 신청하는 함수와 지금 값을 읽는 함수를 받습니다. 옵서버를 화면에 잇는 다리입니다. 안에 든 부품까지 차례로 그려 가는 모습은 컴포지트를 닮았습니다.'],
      things: {}, zones: [{ label: '메뉴 화면', at: [-130, -160, 290, 150] }, { label: '카드', at: [-70, -90, 220, 70], side: true }],
      trays: [{ label: 'children', at: [0, 0], lines: [{ cells: ['사진'], at: 1, state: 'new' }, { cells: ['이름'], at: 1.5, state: 'new' }, { cells: ['버튼'], at: 2, state: 'new' }] }],
      code: 'function Card({ children }) {\n  return <div className="card">\n    {children}\n  </div>;\n}\n<Card><Photo /><Name /><Buy /></Card>',
    },
    {
      kind: '개념', short: '언어의 도움', title: '언어가 대신해 주면 간단해집니다',
      body: ['1994년의 책은 C++와 스몰토크로 설명했습니다. 그때의 C++처럼 함수를 그 자리에서 만들어 넘기기 어려운 언어에서는 방법 하나를 바꿔 끼우려고 클래스를 여럿 만들어야 했습니다. 타입스크립트에서는 <strong>함수 하나</strong>면 되고, 모듈은 여러 번 불러와도 한 번만 실행되어 그 안의 값이 하나만 생깁니다.', '피터 노빅은 1990년대에 책의 23가지 중 <strong>16가지</strong>가 Lisp나 Dylan 같은 언어에서는 훨씬 간단해지거나 보이지 않게 된다고 발표했습니다. 패턴이 틀렸다는 말이 아닙니다. 풀려는 문제는 그대로이고, 푸는 데 드는 코드가 줄어든 것입니다.'],
      things: {}, trays: [{ label: '함수로 쓴 전략', at: [0, 0], lines: [{ cells: ['함수'], at: 2.2, state: 'new' }] }, { label: '클래스로 쓴 전략', at: [0, -190], back: true, lines: ['약속', '아침', '단골', '주문'].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.35, state: '', then: [{ at: 2.2, state: 'passed' }] })) }],
      cards: [{ title: '타입스크립트에서 대신 쓰는 것', cols: ['패턴', '언어 기능'], lines: [['전략', '함수를 값으로 넘기기'], ['커맨드', '값을 기억하는 함수(클로저)'], ['싱글턴', '모듈 안의 값 하나'], ['이터레이터', '제너레이터, for...of'], ['빌더', '이름 붙은 값 묶음 { }'], ['플라이웨이트', 'Map에 담아 두기']].map((cells, i) => ({ cells, at: 2.2 + i * 0.4, state: 'new' })) }],
    },
    {
      kind: '문제', short: '지나친 패턴', title: '500원 빼려고 파일 넷을 엽니다',
      body: ['카페의 할인은 아침 할인 하나뿐입니다. 그런데 나중을 대비한다며 할인 공장이 할인 틀을 상속한 아침 할인을 만들어 주게 짰습니다. 처음 보는 동료는 500원이 어디서 빠지는지 찾으려고 <strong>파일 넷을 차례로 엽니다</strong>.', '패턴은 공짜가 아닙니다. 객체와 파일이 늘고, 코드가 여기저기로 건너뛰어 읽기 어려워집니다. 바뀌는 것이 하나도 없다면 <strong>대가만 치르고 얻는 것이 없습니다</strong>. “배운 패턴을 써 보고 싶어서”는 까닭이 되지 못합니다.'],
      ...line('주문', '할인 공장', '할인 틀', '아침 할인'), packets: [...pass(['주문', '할인 공장', '할인 틀', '아침 할인'], 0, '4500'), back('아침 할인', '할인 틀', 3.7, '4000'), back('할인 틀', '할인 공장', 4.9, '4000'), back('할인 공장', '주문', 6.1, '4000')],
      code: '// 정작 필요한 일\nconst price = won - 500;',
    },
    {
      kind: '해결', short: '세 번째에', title: '정말 바뀔 때 떼어 냅니다',
      body: ['처음에는 가장 간단하게 씁니다. 비슷한 코드가 두 번째로 나오면 조금 참고, <strong>세 번째로 나오면</strong> 그때 떼어 냅니다. 흔히 “세 번의 규칙”이라고 합니다. 세 번쯤 보면 무엇이 바뀌고 무엇이 그대로인지 짐작이 아니라 눈으로 알 수 있습니다.', '아직 필요 없는 기능을 미리 만들지 말라는 말은 <strong>YAGNI</strong>라고 합니다. “You aren’t gonna need it”, 그거 필요 없을 거라는 뜻입니다. 나중에 고치기가 두렵지 않으려면 테스트를 갖춰 둡니다. 패턴은 처음부터 깔아 두는 바닥이 아니라 고치면서 <strong>다다르는 모양</strong>에 가깝습니다.'],
      things: {}, trays: [{ label: '비슷한 할인 코드', at: [0, 0], lines: ['첫째', '둘째', '셋째'].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.9, state: ['', '', 'checking'][i], then: [{ at: 3.2, state: 'passed' }] })) }, { label: '떼어 낸 것', at: [0, -190], back: true, lines: [{ cells: ['전략'], at: 3.2, state: 'new' }] }],
      cards: [{ title: '비슷한 코드를 만났을 때', cols: ['몇 번째', '할 일'], lines: timeline([[['첫 번째', '그냥 쓴다'], 0.3, '', ''], [['두 번째', '조금 참는다'], 1.2, '', ''], [['세 번째', '바뀌는 것을 떼어 낸다'], 2.1]]) }],
    },
    {
      kind: '개념', short: '고르는 법', title: '이름이 아니라 고민에서 시작합니다',
      body: ['“어떤 패턴을 쓸까”를 묻기 전에 <strong>“무엇이 바뀌는가”</strong>를 묻습니다. 바뀌는 것이 만드는 방법이면 생성, 이어 붙이는 모양이면 구조, 일하는 방법이면 행동 쪽에서 찾습니다. 카드는 자주 만나는 고민과 먼저 살펴볼 이름입니다.', '후보를 찾았으면 하나만 더 확인합니다. <strong>패턴 없이 쓴 코드보다 읽기 쉬운가?</strong> 아니라면 쓰지 않습니다. 동료가 코드만 보고 알아채기 어려우면 <code>MorningDiscountStrategy</code>처럼 이름에 드러내는 것도 좋습니다.'],
      things: {}, trays: [['무엇이 바뀌나', ['만들기', '잇기', '일하기']], ['찾아볼 곳', ['생성', '구조', '행동']]].map(([label, names], r) => ({ label, at: [0, r * -190], back: r === 1, lines: names.map((n, i) => ({ cells: [n], ...(r ? { at: 0.6 + i * 0.9, state: 'new' } : { then: [{ at: 0.3 + i * 0.9, state: 'checking' }] }) })) })),
      cards: [{ title: '고민에서 이름으로', cols: ['바뀌는 것', '먼저 볼 이름'], lines: marked([[['만드는 물건의 종류', '팩토리 메서드'], 0.6], [['고를 것의 수', '빌더'], 0.9], [['남이 만든 코드의 모양', '어댑터'], 1.5], [['겹겹이 더할 기능', '데코레이터'], 1.8], [['계산하는 방법', '전략'], 2.4], [['진행에 따른 행동', '상태'], 2.7], [['소식을 들을 곳', '옵서버'], 3]]) }],
    },
    {
      kind: '요약', short: '정리', title: '바뀌는 것을 찾는 눈이 남습니다',
      body: ['<dl class="terms"><dt>실제 코드</dt><dd>클릭 듣기, for...of, 미들웨어에 패턴이 들어 있습니다</dd><dt>언어의 도움</dt><dd>함수와 모듈로 충분한 패턴이 많습니다</dd><dt>대가</dt><dd>객체와 파일이 늘어 읽기 어려워집니다</dd><dt>고르는 법</dt><dd>무엇이 바뀌는지 먼저, 이름은 나중</dd></dl>', '이제 처음 보는 코드에서도 “여기는 무엇이 바뀔 것을 대비했을까?”라고 물어볼 수 있습니다. 23가지 이름은 잊어도 됩니다. 다시 필요할 때 이 주제로 돌아와 찾으면 됩니다.'],
      ...CLICK, packets: [call('담기 버튼', '담은 수', 0, 'click'), call('담기 버튼', '합계', 0.4, 'click')],
    },
  ],
};
