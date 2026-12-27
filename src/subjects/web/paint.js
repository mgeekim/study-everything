import { blocks, still, timeline } from '../kit.js';
import { back, call, give, legend, line, say, split } from './kit.js';

export const paint = {
  id: 'paint',
  title: '글이 화면이 되는 차례',
  summary: 'DOM, 스타일, 렌더 트리, 자리 잡기, 칠하기, 겹치기, 막는 스크립트, 되풀이되는 자리 계산',
  legend,
  steps: [
    {
      kind: '개념', short: 'DOM', title: 'HTML을 읽어 나무로 만듭니다',
      body: ['브라우저는 HTML의 글자를 그대로 두고 쓰지 않습니다. 읽으면서 <strong>태그마다 객체 하나</strong>를 만들고, 안에 든 것을 자식으로 잇습니다. 이렇게 생긴 나무 모양의 자료가 <strong>DOM</strong>입니다.', '자바스크립트가 화면을 고칠 때 만지는 것도 HTML 글자가 아니라 이 나무입니다. <code>document.querySelector</code>로 가지를 찾아 글자를 바꾸면 화면이 따라 바뀝니다. 서버에 있는 원래 HTML 파일은 그대로입니다.'],
      things: {}, trays: [blocks('ul 아래의 가지', [['ul', ''], ['li', 'new'], ['li', 'new'], ['li', 'new']], { step: 0.6 })],
      code: '<ul>\n  <li>우유</li>\n  <li>달걀</li>\n  <li>두부</li>\n</ul>',
      cards: [{ title: 'DOM 나무', cols: ['객체', '부모', '글자'], lines: timeline([[['ul', 'body', '-'], 0.4, '', ''], [['li', 'ul', '우유'], 1], [['li', 'ul', '달걀'], 1.6], [['li', 'ul', '두부'], 2.2]]) }],
    },
    {
      kind: '개념', short: '스타일', title: '보일 것만 골라 옷을 입힙니다',
      body: ['CSS도 읽어 규칙의 모음(CSSOM)으로 만듭니다. 그리고 나무의 가지마다 <strong>어떤 규칙이 맞는지</strong> 찾아 마지막 색과 크기를 정합니다. 규칙 여럿이 부딪치면 더 구체적인 것, 나중에 적은 것이 이깁니다.', '둘을 합쳐 <strong>화면에 보일 것만</strong> 모은 것이 렌더 트리입니다. <code>display: none</code>인 것은 빠집니다. DOM에는 있어도 자리를 차지하지 않습니다. <code>visibility: hidden</code>은 보이지 않지만 자리는 차지하니 남습니다.'],
      things: {}, trays: [{ label: '렌더 트리에 넣을 것', at: [0, 0], lines: [['제목', 'new'], ['목록', 'new'], ['숨김', 'lost'], ['단추', 'new']].map(([n, state], i) => ({ cells: [n], then: [{ at: 0.5 + i * 0.6, state }] })) }],
      cards: [{ title: '가지마다 정해진 옷', cols: ['가지', '정해진 것'], lines: timeline([[['제목', '24px, 굵게'], 0.5], [['목록', '16px, 초록'], 1.1], [['숨긴 도움말', 'display: none'], 1.7, '빠짐', 'lost'], [['단추', '16px, 테두리'], 2.3]]) }],
    },
    {
      kind: '개념', short: '자리 잡기', title: '어디에 얼마나 크게 놓을지 셉니다',
      body: ['이제 하나하나의 <strong>자리와 크기</strong>를 셉니다. 이 일이 레이아웃입니다. 화면 너비가 390이면 제목은 두 줄이 되고, 그만큼 목록이 아래로 내려갑니다. 앞의 것이 뒤의 것을 밀기 때문에 서로 얽혀 있습니다.', '그래서 하나의 높이를 바꾸면 <strong>다른 것의 자리도</strong> 다시 세야 할 수 있습니다. 글자 크기를 바꾸거나 창을 돌리면 많은 것을 한꺼번에 다시 셉니다.'],
      things: {}, trays: [{ label: '위에서 아래로', at: [0, 0], lines: ['제목', '우유', '달걀', '단추'].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.4, state: '', then: i ? [{ at: 3, state: 'checking' }] : [{ at: 2.6, state: 'new' }] })) }],
      cards: [{ title: '놓인 자리 (예)', cols: ['것', '제목 한 줄', '제목 두 줄'], lines: [['제목 높이', '30', '60'], ['우유', '40', '70'], ['달걀', '70', '100']].map(([a, b, c], i) => ({ cells: [a, b, ''], at: 0.3 + i * 0.4, state: '', note: '', then: [{ at: 2.6 + i * 0.4, cells: [a, b, c], state: i ? 'checking' : 'new', note: i ? '밀림' : '' }] })) }],
    },
    {
      kind: '개념', short: '칠하고 겹치기', title: '색을 칠하고 겹을 포갭니다',
      body: ['자리가 정해지면 글자, 색, 그림자를 칠합니다. 이것이 <strong>페인트</strong>입니다. 브라우저는 화면을 여러 겹으로 나눠 칠해 두기도 합니다. 마지막에 겹들을 포개 한 장으로 만드는 일이 <strong>합성</strong>(컴포지트)입니다.', '겹이 따로 있으면 좋은 점이 있습니다. 메뉴를 옆으로 밀 때 다시 칠하지 않고 <strong>겹만 옮기면</strong> 됩니다. 애니메이션을 <code>transform</code>과 <code>opacity</code>로 하라는 말이 이 뜻입니다. 모든 것을 겹으로 만들면 메모리가 많이 들어 오히려 느려집니다.'],
      things: {}, trays: [blocks('포개질 겹', [['바탕', ''], ['목록', ''], ['메뉴', 'new']], { stack: true, step: 0.6 })],
      cards: [{ title: '무엇을 바꾸면 어디부터 다시 하나', cols: ['바꾼 것', '다시 하는 일'], lines: timeline([[['width', '자리, 칠, 합성'], 1.8, '', 'bad'], [['color', '칠, 합성'], 2.4, '', 'checking'], [['transform', '합성만'], 3]]) }],
    },
    {
      kind: '문제', short: '막는 것', title: '스크립트를 만나면 읽기를 멈춥니다',
      body: ['HTML을 읽다가 <code>&lt;script src&gt;</code>를 만나면 브라우저는 <strong>읽기를 멈추고</strong> 스크립트를 받아 실행합니다. 그 스크립트가 나무를 바꿀지도 모르기 때문입니다. 큰 스크립트가 맨 위에 있으면 그동안 화면이 하얗습니다. CSS도 다 받을 때까지 칠하지 않습니다.', '<code>defer</code>를 붙이면 읽는 동안 함께 받아 두었다가, <strong>다 읽은 뒤에 적힌 차례대로</strong> 실행합니다. <code>async</code>는 받는 대로 바로 실행해서 차례를 알 수 없습니다. 다른 것과 상관없는 방문자 통계에 알맞습니다.'],
      ...line('브라우저', '서버'), packets: [call('브라우저', '서버', 0.3, '스크립트'), back('서버', '브라우저', 2.2, '스크립트')], notes: [say('브라우저', 0.3, '읽기 멈춤', 3.3, 'bad'), say('브라우저', 3.3, '다시 읽기')],
      code: '<script src="a.js"></script>\n<script defer src="b.js"></script>\n<script async src="stat.js"></script>',
      cards: [{ title: '읽기를 멈추나', cols: ['적는 법', '답', '실행하는 때'], lines: timeline([[['그냥', '멈춤', '바로'], 0.6, '', 'bad'], [['defer', '안 멈춤', '다 읽은 뒤'], 3.4], [['async', '받는 동안 안 멈춤', '받는 대로'], 3.8, '', 'checking']]) }],
    },
    {
      kind: '문제', short: '되풀이 계산', title: '고치고 묻고를 번갈아 하면 느립니다',
      body: ['브라우저는 게으릅니다. 크기를 바꿔도 바로 다시 세지 않고, 그리기 직전에 <strong>한 번에 모아</strong> 셉니다. 그런데 바꾼 직후에 “지금 높이가 얼마야?”라고 물으면 그 자리에서 세어 답해야 합니다.', '목록 백 줄에서 줄마다 “바꾸고, 묻고”를 되풀이하면 자리를 백 번 셉니다. 이것을 레이아웃 스래싱이라고 합니다. <strong>먼저 모두 묻고, 그다음 모두 바꾸면</strong> 한 번으로 줄어듭니다.'],
      things: {}, trays: [blocks('번갈아 하기', [['고침', ''], ['물음', 'bad'], ['고침', ''], ['물음', 'bad']], { step: 0.35 }), blocks('모아서 하기', [['물음', ''], ['물음', ''], ['고침', 'new'], ['고침', 'new']], { at: [0, -190], back: true, from: 2.4, step: 0.35 })],
      code: 'const h = rows.map(\n  (r) => r.offsetHeight); // 모두 묻기\nrows.forEach((r, i) => {  // 모두 고치기\n  r.style.height = h[i] + 8 + \'px\';\n});',
      cards: [{ title: '줄 100개일 때', cols: ['방법', '자리 세기'], lines: timeline([[['번갈아', '100번'], 1.5, '', 'bad'], [['모아서', '1~2번'], 3.5]]) }],
    },
    {
      kind: '요약', short: '정리', title: '나무, 옷, 자리, 칠, 겹',
      body: ['<dl class="terms"><dt>DOM</dt><dd>HTML을 읽어 만든 객체의 나무</dd><dt>렌더 트리</dt><dd>옷을 정하고 보일 것만 모은 것</dd><dt>레이아웃</dt><dd>자리와 크기를 세는 일</dd><dt>페인트와 합성</dt><dd>칠하는 일, 겹을 포개는 일</dd></dl>', '이 모든 일을 거의 <strong>한 사람</strong>이 합니다. 자바스크립트를 돌리는 사람과 자리를 세는 사람이 같습니다. 그 사람이 바쁘면 어떻게 될까요?'],
      ...split('메인 스레드', 'HTML 나무', '화면'), packets: [give('HTML 나무', '메인 스레드', 0, '나무'), give('메인 스레드', '화면', 1.6, '칠')],
      cards: [{ title: '바꾸기 전에', lines: still('자리를 다시 세게 하나?', '겹만 옮겨도 되나?', '묻는 일과 고치는 일을 나눴나?') }],
    },
  ],
};
