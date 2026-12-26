import { answer, ask } from '../../story.js';
import { marked, still, timeline, trip } from '../kit.js';
import { DIRECT, legend, PAIR } from './kit.js';


export const http = {
  id: 'http',
  title: 'HTTP로 대화하기',
  summary: '요청과 응답의 모양, 메서드, 상태 코드, 헤더, API',
  legend,
  steps: [
    {
      kind: '개념', short: '요청', title: '부탁은 글 몇 줄입니다',
      body: ['HTTP 요청은 첫 줄에 <strong>할 일과 경로</strong>를, 그다음 줄부터 사이트 이름(Host)이나 원하는 형식(Accept) 같은 설명을 적습니다. 함께 보낼 내용이 있으면 빈 줄 뒤에 본문으로 적습니다.', '첫 줄 끝의 HTTP/1.1은 약속의 버전이고, 이 버전은 사람도 읽을 수 있는 글입니다. HTTP/2부터는 같은 내용을 더 작은 형식으로 바꿔 보냅니다.'],
      ...DIRECT, packets: [ask(...PAIR, 0.3, '요청')], code: 'GET /books/3 HTTP/1.1\nHost: shop.example\nAccept: text/html',
      cards: [{ title: '요청의 부분', cols: ['적은 것', '뜻'], lines: timeline([[['GET', '가져다주세요'], 1.3], [['/books/3', '3번 책을'], 1.7], [['Accept', 'HTML이면 좋겠어요'], 2.1]]) }],
    },
    {
      kind: '개념', short: '응답', title: '답은 상태 코드로 시작합니다',
      body: ['서버는 첫 줄에 부탁이 잘되었는지를 <strong>상태 코드</strong>로 알립니다. 이어지는 설명 줄(헤더)에 내용의 종류와 길이를 적고, 빈 줄 뒤에 본문을 보냅니다.', '브라우저는 내용의 종류인 <code>Content-Type</code>을 보고 HTML로 화면을 그릴지, 그림으로 보여 줄지 정합니다.'],
      ...DIRECT, packets: trip(PAIR, 0, 'GET', '200'), code: 'HTTP/1.1 200 OK\nContent-Type: text/html\nContent-Length: 1024\n\n<h1>별을 읽는 법</h1>',
      cards: [{ title: '응답의 부분', cols: ['적은 것', '뜻'], lines: timeline([[['200 OK', '잘됐습니다'], 2.4], [['Content-Type', 'HTML입니다'], 2.8], [['본문', '화면에 그릴 내용'], 3.2]]) }],
    },
    {
      kind: '개념', short: '메서드', title: '무엇을 할지 동사로 말합니다',
      body: ['같은 경로라도 <strong>메서드</strong>에 따라 뜻이 다릅니다. GET은 보기만 하고 서버의 내용을 바꾸지 않아야 합니다.', '<code>PUT</code>과 <code>DELETE</code>는 여러 번 보내도 한 번 보낸 것과 결과가 같아야 합니다. 이런 성질이 <strong>멱등성</strong>입니다. POST는 그런 약속이 없어, 두 번 보내면 주문이 두 개 생길 수 있습니다.'],
      ...DIRECT, packets: [ask(...PAIR, 0, 'GET'), ask(...PAIR, 0.7, 'POST'), ask(...PAIR, 1.4, 'PUT'), ask(...PAIR, 2.1, 'DELETE')],
      cards: [{ title: '자주 쓰는 메서드', cols: ['', '하는 일', '여러 번 보내도 같나'], lines: timeline([[['GET', '보기', '예'], 1], [['POST', '새로 맡기기', '아니요'], 1.7], [['PUT', '통째로 바꾸기', '예'], 2.4], [['DELETE', '지우기', '예'], 3.1]]) }],
    },
    {
      kind: '개념', short: '상태 코드', title: '첫 숫자만 봐도 어느 쪽 문제인지 압니다',
      body: ['상태 코드의 <strong>첫 자리</strong>가 종류입니다. 2로 시작하면(카드의 2xx) 성공, 3으로 시작하면 다른 곳을 보라는 뜻입니다.', '4로 시작하면 요청이 잘못된 것이고, 5로 시작하면 서버가 제대로 처리하지 못한 것입니다. 404는 없는 99번 책을 달라고 했을 때처럼 “연결은 됐지만 그런 것은 없다”는 정상적인 답입니다.'],
      ...DIRECT, packets: [ask(...PAIR, 0, '/books/3'), answer('server', 'laptop', 1.2, '200'), ask(...PAIR, 2.4, '/books/99'), answer('server', 'laptop', 3.6, '404')],
      cards: [{ title: '다섯 종류 중 넷', cols: ['번호', '뜻', '예'], lines: [...marked([[['2xx', '성공', '200, 201'], 2.2, '3번 책']]), ...still(['3xx', '다른 곳으로', '301, 302']), ...marked([[['4xx', '요청이 잘못됨', '401, 404'], 4.6, '99번 책', 'bad']]), ...still(['5xx', '서버의 실패', '500, 503'])] }],
    },
    {
      kind: '개념', short: '헤더', title: '봉투 겉면에 적는 설명',
      body: ['<strong>헤더</strong>는 “이름: 값”을 한 줄에 하나씩 적습니다. 본문은 아니지만, 본문이 무엇이고 어떻게 다뤄야 하는지를 알려 줍니다.', '브라우저가 원하는 언어, 서버가 보낸 내용의 형식, 누구의 요청인지가 모두 헤더로 오갑니다. 뒤에 나올 쿠키와 캐시도 헤더로 움직입니다.'],
      ...DIRECT, packets: trip(PAIR, 0, '한국어로요', '한국어 글'),
      cards: [{ title: '오가는 헤더', cols: ['이름', '뜻'], lines: marked([[['Accept-Language', '원하는 언어'], 0, '요청'], [['Authorization', '누구인지'], 0.4, '요청'], [['Content-Type', '내용의 형식'], 1.8, '응답'], [['Cache-Control', '얼마나 기억할지'], 2.2, '응답']]) }],
    },
    {
      kind: '개념', short: 'API', title: '화면 대신 데이터만 주고받습니다',
      body: ['화면을 통째로 받지 않고 필요한 값만 받을 수도 있습니다. 프로그램끼리 부탁하는 창구가 <strong>API</strong>이고, 값은 흔히 <strong>JSON</strong>으로 적습니다. <code>{"title": "별"}</code>처럼 이름과 값을 짝지어 적는 글입니다.', '경로를 물건 이름으로, 할 일을 메서드로 나타내는 방식을 많이 쓰고 <strong>REST</strong>라고 부릅니다. 코드의 <code>GET /api/books/3</code>이면 “3번 책을 보여 줘”입니다. 같은 API를 웹과 휴대폰 앱이 함께 씁니다.'],
      things: { server: [0, 0], laptop: [0, 290], screen: [-290, 0] }, links: [['laptop', 'server'], ['screen', 'server']], labels: { laptop: '웹', screen: '휴대폰 앱' },
      packets: [ask('laptop', 'server', 0, '3번 책'), ask('screen', 'server', 0.5, '3번 책'), answer('server', 'laptop', 1.8, 'JSON'), answer('server', 'screen', 2.3, 'JSON')],
      code: 'GET /api/books/3\n\n{ "id": 3, "title": "별을 읽는 법" }',
    },
    {
      kind: '문제', short: '기억이 없음', title: 'HTTP는 앞의 대화를 잊습니다',
      body: ['HTTP는 요청을 하나하나 따로 처리하고, 앞의 요청과 이어서 보지 않습니다. 방금 로그인했어도, 서버는 다음 요청이 <strong>같은 사람인지 모릅니다</strong>. 이런 성질을 무상태(stateless)라고 합니다.', '덕분에 서버가 여러 대일 때 아무 서버나 답할 수 있어, 서버를 늘리기 쉽습니다. 대신 누구인지는 매번 알려 줘야 합니다.'],
      ...DIRECT, packets: [ask(...PAIR, 0, '로그인'), answer('server', 'laptop', 1.2, '200'), ask(...PAIR, 2.6, '내 주문'), answer('server', 'laptop', 4, '401')],
      notes: [{ on: 'server', at: 3.6, text: '누구세요?', tone: 'bad' }],
      cards: [{ title: '서버의 답', cols: ['요청', '답'], lines: timeline([[['로그인', '200'], 2.2, '성공'], [['내 주문', '401'], 5, '모르는 사람', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '동사, 경로, 번호, 설명',
      body: ['<dl class="terms"><dt>메서드</dt><dd>할 일을 나타내는 동사</dd><dt>상태 코드</dt><dd>첫 자리로 종류를 알 수 있습니다</dd><dt>헤더</dt><dd>본문을 다루는 방법을 적습니다</dd><dt>API</dt><dd>프로그램끼리 데이터를 주고받는 창구</dd></dl>', '지금까지의 글은 길목에 있는 누구나 읽을 수 있습니다. 다음에는 글을 잠급니다.'],
      ...DIRECT, packets: trip(PAIR, 0, 'GET', '200'),
    },
  ],
};
