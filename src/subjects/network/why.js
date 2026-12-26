import { answer, ask } from '../../story.js';
import { along, marked, stack, timeline, trip } from '../kit.js';
import { DIRECT, legend, LOOKUP, NET, PAIR, VIA } from './kit.js';

const LAYERS = [['링크', '바로 옆 기기까지'], ['IP', '목적지 컴퓨터까지'], ['TCP', '빠짐없이 순서대로'], ['HTTP', '부탁과 답의 뜻 정하기']];

export const why = {
  id: 'why',
  title: '주소창에서 화면까지',
  summary: '클라이언트와 서버, 프로토콜, 네 개의 층',
  legend,
  steps: [
    {
      kind: '문제', short: '주소 입력', title: '주소를 치면 무슨 일이 생길까요?',
      body: ['손님이 브라우저에 <code>shop.example</code>을 입력하고 Enter를 누릅니다. 잠시 뒤 서점 화면이 나타납니다.', '그 짧은 사이에 내 컴퓨터는 상대를 찾고, 연결하고, 부탁하고, 답을 받습니다. 이 주제는 그 과정을 <strong>한 단계씩</strong> 따라갑니다.'],
      ...DIRECT, labels: { server: '어딘가의 서점' }, packets: trip(PAIR, 0.4, '?', '화면'),
      cards: [{ title: '궁금한 것', lines: marked([['서점은 어디에 있나?', 2.8, '2번 레슨'], ['어떻게 전해지나?', 3.2, '4번 레슨'], ['무엇이라고 말하나?', 3.6, '5번 레슨'], ['누가 엿보지 않나?', 4, '6번 레슨']]) }],
    },
    {
      kind: '개념', short: '두 역할', title: '부탁하는 쪽과 답하는 쪽',
      body: ['먼저 부탁하는 쪽을 <strong>클라이언트</strong>, 기다리다가 답하는 쪽을 <strong>서버</strong>라고 합니다. 브라우저는 클라이언트입니다.', '기계의 종류가 아니라 역할입니다. 서점 서버도 DB에 부탁할 때는 클라이언트가 됩니다.'],
      ...DIRECT, labels: { laptop: '클라이언트' }, packets: trip(PAIR, 0, '책 목록?', '목록'),
      cards: [{ title: '두 역할', cols: ['', '하는 일'], lines: marked([[['클라이언트', '먼저 부탁한다'], 0], [['서버', '기다리다가 답한다'], 1]]) }],
    },
    {
      kind: '개념', short: '인터넷', title: '네트워크를 이은 네트워크',
      body: ['서로 이어져 데이터를 주고받는 기기들의 묶음이 네트워크입니다. 집 안의 기기는 공유기에 모여 한 네트워크가 되고, 공유기는 통신사로, 통신사는 다른 통신사로 이어집니다. 이렇게 <strong>네트워크끼리 이은 것</strong>이 인터넷입니다.', '내 컴퓨터와 서점 사이에 직접 이어진 선은 없습니다. 여러 장비가 차례로 건네줍니다.'],
      ...VIA, packets: trip(NET, 0, '요청', '응답'), zones: [{ label: '우리 집', at: [-95, -375, 95, 90] }],
      cards: [{ title: '거쳐 가는 곳', lines: timeline([['우리 집 공유기', 1], ['통신사와 인터넷', 1.6], ['서점의 서버', 2.2]]) }],
    },
    {
      kind: '개념', short: '프로토콜', title: '서로 같은 규칙으로 말합니다',
      body: ['만든 회사도 운영체제도 다른 두 컴퓨터가 대화하려면 형식과 순서를 미리 정해야 합니다. 이 약속이 <strong>프로토콜</strong>입니다.', '누가 먼저 말할지, 글자를 어떻게 적을지, 끝은 어떻게 알릴지를 모두 정해 둡니다. 그림의 <code>GET /</code>는 “첫 화면을 주세요”, <code>200 OK</code>는 “잘됐습니다”라고 HTTP가 정해 둔 말입니다. 약속만 지키면 프로그램 안쪽은 어떻게 만들어도 됩니다.'],
      ...DIRECT, packets: trip(PAIR, 0, 'GET /', '200 OK'),
      cards: [{ title: 'HTTP의 약속 (일부)', lines: marked([['클라이언트가 먼저 말한다', 0], ['첫 줄에 할 일(GET)과 경로(/)를 적는다', 1], ['답은 상태 코드(200)로 시작한다', 2.4]]) }],
    },
    {
      kind: '개념', short: '네 개의 층', title: '일을 네 층으로 나눕니다',
      body: ['데이터를 보내는 데 필요한 일을 프로토콜 하나가 모두 맡지는 않습니다. 옆 기기로 보내기, 목적지 찾기, 빠짐없이 전하기, 부탁과 답의 뜻 정하기를 <strong>층</strong>으로 나누고, 층마다 맡는 프로토콜을 따로 두었습니다.', '위층은 아래층이 어떻게 하는지 모릅니다. 그래서 와이파이를 유선으로 바꿔도 HTTP는 그대로입니다.'],
      things: {}, trays: [stack('네트워크의 층', [0, 0], LAYERS.map(([name], i) => ({ cells: [name], at: 0.4 + i * 0.6, state: '' })))],
      cards: [{ title: '아래층부터', cols: ['층', '맡은 일'], lines: LAYERS.map((cells, i) => ({ cells, at: 0.4 + i * 0.6 })) }],
    },
    {
      kind: '개념', short: '포장하기', title: '층마다 봉투를 한 겹씩 씌웁니다',
      body: ['HTTP가 만든 글에 아래층들이 필요한 것을 차례로 덧붙입니다. TCP는 받을 프로그램의 번호(포트)와 조각의 순서 번호를, IP는 보내고 받는 컴퓨터의 주소를, 맨 아래 링크 층은 공유기처럼 바로 옆에 있는 기기의 주소(MAC 주소)를 적습니다. 편지 봉투를 더 큰 봉투에 넣는 일을 되풀이하는 셈입니다. 이것을 <strong>캡슐화</strong>라고 합니다.', '받는 쪽은 거꾸로 한 겹씩 벗깁니다. 층마다 자기 봉투만 읽고 안쪽은 위층에 넘깁니다.'],
      ...DIRECT, packets: along(PAIR, 2.4, '겹친 봉투', 'write'),
      trays: [stack('보낼 데이터', [-300, -300], [['HTTP', 0.2], ['TCP', 0.7], ['IP', 1.2], ['링크', 1.7]].map(([name, at], i) => ({ cells: [name], at, state: i ? 'new' : '' })))],
      cards: [{ title: '덧붙이는 것', cols: ['층', '적는 내용'], lines: [['HTTP', 'GET /books', 0.2], ['TCP', '포트, 순서 번호', 0.7], ['IP', '보내고 받는 IP 주소', 1.2], ['링크', '옆 기기의 MAC 주소', 1.7]].map(([a, b, at], i) => ({ cells: [a, b], at, state: i ? 'new' : '' })) }],
    },
    {
      kind: '개념', short: '전체 순서', title: '찾고, 잇고, 잠그고, 부탁합니다',
      body: ['처음 가는 사이트라면 브라우저는 먼저 DNS 서버에 물어 그 이름의 주소를 <strong>찾습니다</strong>. 그 주소로 연결을 <strong>잇고</strong>(TCP), 남이 엿볼 수 없게 잠근(TLS) 다음 HTTP로 부탁합니다.', '화면의 내용을 적은 글인 HTML을 받아 읽다가, 그림이나 꾸밈을 적은 파일(CSS)이 필요하면 다시 부탁합니다. 화면 하나에 요청이 수십 번 오가기도 합니다.'],
      ...LOOKUP, packets: [ask('laptop', 'dns', 0, '주소?'), answer('dns', 'laptop', 1.2, '주소'), ask('laptop', 'server', 2.4, '연결'), answer('server', 'laptop', 3.5), ask('laptop', 'server', 4.7, 'GET /'), answer('server', 'laptop', 5.9, 'HTML')],
      cards: [{ title: '화면이 뜨기까지', lines: timeline([['1. DNS로 주소 찾기', 2.2], ['2. TCP로 연결하기', 4.5], ['3. TLS로 잠그기', 4.6], ['4. HTTP로 부탁하기', 5.7], ['5. 받아서 그리기', 6.9]]) }],
    },
    {
      kind: '요약', short: '정리', title: '약속을 겹쳐 쌓은 대화',
      body: ['<dl class="terms"><dt>클라이언트와 서버</dt><dd>부탁하는 쪽과 답하는 쪽</dd><dt>프로토콜</dt><dd>형식과 순서를 정한 약속</dd><dt>층</dt><dd>링크, IP, TCP, HTTP가 일을 나눕니다</dd><dt>캡슐화</dt><dd>층마다 봉투를 한 겹씩 씌웁니다</dd></dl>', '그런데 <code>shop.example</code>이 어디 있는지는 어떻게 알까요? 다음 레슨에서 찾습니다.'],
      ...VIA, packets: trip(NET, 0, '요청', '응답'),
    },
  ],
};
