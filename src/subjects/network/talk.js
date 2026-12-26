import { answer, ask } from '../../story.js';
import { row, still, timeline, trip } from '../kit.js';
import { DIRECT, legend, packet, PAIR } from './kit.js';

const PAY = { ...row('gateway', 'server'), labels: { gateway: '결제 회사', server: '서점 서버' } };
const INSIDE = { ...row('serverB', 'server'), labels: { serverB: '주문 서버', server: '재고 서버' } };
const WHERE = { title: '주문 7번의 상태', cols: ['물은 때', '답'] };

export const talk = {
  id: 'talk',
  title: '서로 알려 주는 방법',
  summary: '폴링, 롱 폴링, SSE, 웹훅과 서명, REST, GraphQL, gRPC',
  legend: { ...legend, write: '소식' },
  steps: [
    {
      kind: '문제', short: '폴링', title: '바뀌었는지 자꾸 물어봅니다',
      body: ['주문한 책이 출발했는지 화면에 바로 보여 주고 싶습니다. 가장 쉬운 방법은 몇 초마다 “출발했나요?”라고 다시 묻는 것입니다. 이것을 <strong>폴링</strong>이라고 합니다.', '만들기는 쉽지만 대부분의 답은 “아직이요”입니다. 자주 물으면 헛걸음이 늘고, 드물게 물으면 소식을 늦게 압니다. 가끔 확인하면 되는 일에는 이 방법으로도 충분합니다.'],
      ...DIRECT, packets: [0, 2.3, 4.6].flatMap((at, i) => [ask(...PAIR, at, '출발?'), answer('server', 'laptop', at + 1.15, i < 2 ? '아직' : '출발')]),
      cards: [{ ...WHERE, lines: timeline([[['0초', '아직'], 2.15, '헛걸음', 'passed'], [['5초', '아직'], 4.45, '헛걸음', 'passed'], [['10초', '출발'], 6.75, '알게 됨']]) }],
    },
    {
      kind: '개념', short: '롱 폴링', title: '소식이 생길 때까지 답을 미룹니다',
      body: ['서버가 “아직이요”라고 바로 답하지 않고, <strong>소식이 생길 때까지 기다렸다가</strong> 답합니다. 이것이 <strong>롱 폴링</strong>입니다. 묻는 횟수가 줄고 소식도 금방 옵니다.', '답을 받으면 곧바로 다시 물어 다음 소식을 기다립니다. 너무 오래 조용하면 중간의 장비가 연결을 끊기도 하므로, 서버는 적당한 때에 “아직”이라고 답하고 다시 묻게 합니다.'],
      ...DIRECT, packets: [ask(...PAIR, 0, '출발?'), answer('server', 'laptop', 3.2, '출발'), ask(...PAIR, 4.4, '다음은?')], notes: [{ on: 'server', at: 1.1, until: 3.1, text: '기다리는 중' }],
      cards: [{ ...WHERE, lines: timeline([[['0초', '출발'], 4.2, '생기자마자 답함']]) }],
    },
    {
      kind: '해결', short: 'SSE', title: '한 번 부탁하면 소식이 계속 옵니다',
      body: ['<strong>SSE</strong>(Server-Sent Events)는 서버가 답을 끝내지 않고 연결을 열어 둔 채, 소식이 생길 때마다 이어서 보내는 방법입니다. 코드의 <code>EventSource</code>는 브라우저가 이 연결을 여는 기능입니다. 라디오를 켜 두는 것과 비슷합니다. 평범한 HTTP라서 새로 배울 것이 적고, 끊기면 브라우저가 알아서 다시 연결합니다.', '다만 <strong>서버에서 손님 쪽으로만</strong> 갑니다. 알림, 진행 상황, 인공지능이 답을 한 글자씩 써 주는 화면에 어울립니다. 채팅이나 게임처럼 양쪽이 쉴 새 없이 보내면 앞에서 본 웹소켓을 씁니다.'],
      ...DIRECT, packets: [ask(...PAIR, 0, '소식 줘요'), packet('server', 'laptop', 1.4, '포장'), packet('server', 'laptop', 2.6, '출발'), packet('server', 'laptop', 3.8, '도착')],
      code: "const news = new EventSource('/news');\nnews.onmessage = (e) => show(e.data);",
      cards: [{ title: '부탁은 한 번', cols: ['온 소식'], lines: timeline([['포장', 2.4], ['출발', 3.6], ['도착', 4.8]]) }],
    },
    {
      kind: '개념', short: '웹훅', title: '일이 생기면 우리 서버를 불러 줍니다',
      body: ['손님이 결제 회사의 화면에서 돈을 냈습니다. 서점 서버는 언제 결제가 끝났는지 어떻게 알까요? 결제 회사에 계속 묻는 대신, 서점 서버의 주소를 하나 알려 주고 <strong>“끝나면 이 주소로 알려 주세요”</strong>라고 부탁해 둡니다.', '일이 생기면 결제 회사가 그 주소로 HTTP 요청을 보냅니다. 이것이 <strong>웹훅</strong>입니다. 늘 답하던 쪽이 거꾸로 부탁하는 셈이라 “거꾸로 가는 API”라고도 합니다. 서버끼리 쓰는 방법이라, 받는 쪽은 인터넷에서 닿는 주소가 있어야 합니다.'],
      ...PAY, packets: [ask('gateway', 'server', 1, '결제됨'), answer('server', 'gateway', 2.2, '200')], notes: [{ on: 'gateway', at: 0, until: 2, text: '돈을 받음' }],
      cards: [{ title: '서점의 주문', cols: ['주문', '상태'], lines: [{ cells: ['7번', '결제 기다림'], then: [{ at: 2, state: 'new', cells: ['7번', '결제됨'], note: '바뀜' }] }] }],
    },
    {
      kind: '개념', short: '웹훅 확인', title: '진짜인지, 처음 온 것인지 봅니다',
      body: ['웹훅 주소를 알아낸 사람은 누구나 “결제됐어요”라고 거짓말할 수 있습니다. 그래서 결제 회사는 서점과 둘이서만 아는 비밀 값으로 만든 <strong>서명</strong>을 붙여 보내고, 서점은 서명이 맞을 때만 믿습니다.', '답을 못 받으면 같은 소식을 다시 보내는 곳이 많습니다. 두 번 처리하지 않도록 <strong>소식의 번호(카드의 e1)를 적어 두고</strong> 이미 본 것은 건너뜁니다. 오래 걸리는 일은 뒤로 미루고 답부터 빨리 보냅니다.'],
      things: { gateway: [0, 0], server: [0, -280], attacker: [-290, -280] }, links: [['gateway', 'server'], ['attacker', 'server']], labels: PAY.labels,
      packets: [ask('gateway', 'server', 0, '결제됨'), answer('server', 'gateway', 1.2, '200'), ask('attacker', 'server', 2, '결제됨'), ask('gateway', 'server', 3.2, '결제됨'), answer('server', 'gateway', 4.4, '200')],
      cards: [{ title: '서점이 받은 소식', cols: ['번호', '서명'], lines: timeline([[['e1', '맞음'], 1, '처리함'], [['e9', '틀림'], 3, '거절', 'bad'], [['e1', '맞음'], 4.2, '이미 봄', 'passed']]) }],
    },
    {
      kind: '개념', short: 'REST', title: '주소는 물건, 메서드는 할 일입니다',
      body: ['API를 만드는 방식에도 이름이 있습니다. 가장 흔한 <strong>REST</strong> 방식에서는 책이나 주문 같은 물건마다 주소를 주고, 할 일은 앞에서 본 메서드로 말합니다. 주소에 “지우기” 같은 동사를 넣지 않습니다.', 'HTTP를 그대로 쓰니 브라우저와 캐시를 그대로 쓸 수 있습니다. 다만 답의 모양을 <strong>서버가 정합니다</strong>. 책 제목만 필요해도 가격, 쪽수까지 모두 오고, 지은이까지 보려면 한 번 더 물어야 할 때가 있습니다.'],
      ...DIRECT, packets: [...trip(PAIR, 0, '3번 책', '책 정보'), ...trip(PAIR, 2.8, '지은이', '지은이')],
      cards: [{ title: '화면 하나에 필요한 부탁', cols: ['부탁', '온 것'], lines: timeline([[['GET /books/3', '제목, 가격, 쪽수…'], 2.4], [['GET /authors/8', '이름, 소개…'], 5.2]]) }],
    },
    {
      kind: '개념', short: 'GraphQL', title: '필요한 칸을 손님이 적어 보냅니다',
      body: ['<strong>GraphQL</strong>은 모든 부탁을 주소 하나로 보내되, <strong>받고 싶은 칸</strong>(제목, 이름 같은 항목)을 부탁에 적는 방식입니다. 뷔페에서 접시에 담을 것을 고르는 셈입니다. 책 제목과 지은이 이름을 한 번에, 그것만 받습니다.', '화면마다 필요한 것이 많이 다를 때 편합니다. 대신 서버가 할 일이 늘어납니다. 깊고 복잡한 부탁이 서버를 지치게 하지 않도록 막아야 하고, 주소가 하나라 주소로 구별하는 캐시를 그대로 쓰기 어렵습니다.'],
      ...DIRECT, packets: trip(PAIR, 0, '두 칸만', '두 칸'),
      code: '{\n  book(id: 3) {\n    title\n    author { name }\n  }\n}',
      cards: [{ title: '한 번에 온 답', cols: ['칸', '값'], lines: timeline([[['title', '별을 읽는 법'], 2.4], [['author.name', '김하늘'], 2.8]]) }],
    },
    {
      kind: '개념', short: 'gRPC', title: '다른 서버의 함수를 부르듯이',
      body: ['우리 서버끼리 아주 자주 이야기할 때는 <strong>gRPC</strong>를 쓰기도 합니다. 무엇을 주면 무엇을 답할지를 파일에 먼저 적으면, 도구가 그것을 보고 여러 프로그래밍 언어의 코드를 만들어 줍니다. 코드는 “책 번호(BookId)를 주면 남은 수(Count)를 답한다”고 적은 것입니다. 그래서 <strong>내 함수를 부르듯이</strong> 다른 서버의 함수를 부릅니다.', '글자로 된 JSON 대신 크기가 더 작은 형식으로 보내고, HTTP/2 위에서 연결을 열어 둔 채 소식을 계속 보낼 수도 있습니다. 브라우저에서는 바로 쓰기 어려워서, 손님 쪽에는 REST나 GraphQL을 두고 안쪽에서 gRPC를 쓰는 곳이 많습니다.'],
      ...INSIDE, packets: trip(['serverB', 'server'], 0, '3번 재고?', '12권'),
      code: 'service Stock {\n  rpc Get(BookId) returns (Count);\n}',
    },
    {
      kind: '요약', short: '정리', title: '누가 먼저 말하는지부터 정합니다',
      body: ['<dl class="terms"><dt>폴링, 롱 폴링</dt><dd>손님이 되풀이해 묻습니다</dd><dt>SSE</dt><dd>한 번 부탁하면 서버가 계속 보냅니다</dd><dt>웹훅</dt><dd>일이 생기면 상대 서버가 우리를 부릅니다</dd><dt>REST, GraphQL</dt><dd>REST는 서버가, GraphQL은 손님이 답의 모양을 정합니다</dd><dt>gRPC</dt><dd>서버끼리 함수를 부르듯 이야기합니다</dd></dl>', '지금까지는 둘이 바로 이야기하는 모습이었습니다. 실제로는 그 사이에 누군가 서 있을 때가 많습니다.'],
      ...DIRECT, packets: [ask(...PAIR, 0, '소식 줘요'), packet('server', 'laptop', 1.4, '출발'), packet('server', 'laptop', 2.6, '도착')],
      cards: [{ title: '무엇을 쓸까', cols: ['하려는 일', '방법'], lines: still(['가끔 확인', '폴링'], ['화면에 알림', 'SSE'], ['채팅, 게임', '웹소켓'], ['다른 회사의 소식', '웹훅']) }],
    },
  ],
};
