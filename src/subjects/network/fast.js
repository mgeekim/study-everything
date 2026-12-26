import { answer, ask } from '../../story.js';
import { fork, marked, timeline, trip } from '../kit.js';
import { DIRECT, legend, packet, PAIR } from './kit.js';

const NEAR = fork('laptop', 'serverB', 'server');
const FILES = ['CSS', '코드', '그림']; // HTML을 읽고 나서 부탁하는 파일들

export const fast = {
  id: 'fast',
  title: '더 빠르게, 실시간으로',
  summary: '지연과 대역폭, HTTP/2와 HTTP/3, CDN, 웹소켓',
  legend,
  steps: [
    {
      kind: '개념', short: '지연과 폭', title: '빠르다는 말에는 두 뜻이 있습니다',
      body: ['한 번 다녀오는 데 걸리는 시간이 <strong>지연 시간</strong>, 한꺼번에 나를 수 있는 양이 <strong>대역폭</strong>입니다. 도로로 치면 거리와 차선 수입니다.', '차선을 늘려도 거리는 줄지 않습니다. 작은 요청을 여러 번 주고받는 웹에서는 지연이 특히 크게 느껴집니다.'],
      ...DIRECT, labels: { server: '먼 서버' }, packets: trip(PAIR, 0, '요청', '응답'),
      cards: [{ title: '빠르기의 두 가지 (예)', cols: ['', '뜻'], lines: marked([[['지연 200ms', '다녀오는 데 0.2초'], 2.4], [['대역폭 100Mbps', '1초에 1억 비트를 나름'], 2.9]]) }],
    },
    {
      kind: '문제', short: '줄 서기', title: '앞의 답을 기다리느라 늦습니다',
      body: ['HTTP/1.1은 연결 하나에서 보통 요청을 <strong>하나씩</strong> 처리합니다. HTML을 읽고 파일 셋(CSS, 코드, 그림)이 더 필요해도, 앞의 답이 와야 다음 것을 부탁합니다.', '그래서 브라우저는 한 서버에 연결을 여러 개 맺어 나눠 받았습니다. 하지만 연결마다 TCP의 세 번 인사를 새로 해야 해서 시간이 듭니다.'],
      ...DIRECT, packets: FILES.flatMap((f, i) => [ask(...PAIR, i * 2.3, f), answer('server', 'laptop', i * 2.3 + 1.15)]),
      cards: [{ title: '받은 순서', cols: ['파일', '걸린 시간'], lines: timeline(FILES.map((f, i) => [[f, `왕복 ${i + 1}번`], i * 2.3 + 2.15])) }],
    },
    {
      kind: '해결', short: 'HTTP/2', title: '한 연결에 여러 요청을 섞습니다',
      body: ['<strong>HTTP/2</strong>는 요청마다 번호를 붙이고 잘게 나눠, 한 연결에서 <strong>동시에</strong> 주고받습니다. 이것을 멀티플렉싱이라고 합니다.', '반복되는 헤더도 줄여 보냅니다. 메서드, 경로, 상태 코드의 뜻은 HTTP/1.1과 같습니다.'],
      ...DIRECT, packets: FILES.flatMap((f, i) => [ask(...PAIR, i * 0.35, f), answer('server', 'laptop', i * 0.35 + 1.3)]),
      cards: [{ title: '받은 순서', cols: ['파일', '걸린 시간'], lines: timeline(FILES.map((f, i) => [[f, '왕복 1번'], i * 0.35 + 2.3])) }],
    },
    {
      kind: '개념', short: 'HTTP/3', title: '하나를 잃어도 나머지는 갑니다',
      body: ['HTTP/2가 여러 파일을 섞어 보내도, TCP는 모든 조각을 한 줄로 세워 순서대로만 넘깁니다. 그래서 그림 조각 하나를 잃으면, 그 뒤에 도착한 코드 조각까지 기다려야 합니다.', '<strong>HTTP/3</strong>는 TCP 대신 <strong>QUIC</strong> 위에서 돌아갑니다. QUIC은 잃은 조각을 다시 보내는 일을 파일마다 따로 합니다. 그래서 그림 조각을 잃어도 CSS와 코드는 기다리지 않습니다. 순서를 지키지 않는 UDP 위에 만들어서 할 수 있는 일입니다. 연결과 TLS 준비도 한꺼번에 해 시작이 빠릅니다.'],
      ...DIRECT, packets: [packet('server', 'laptop', 0.3, 'CSS'), { ...packet('server', 'laptop', 0.8, '그림'), stop: 0.5 }, packet('server', 'laptop', 1.3, '코드'), packet('server', 'laptop', 3.3, '그림')],
      cards: [{ title: '파일마다 따로', cols: ['파일'], lines: [{ cells: ['CSS'], at: 1.3, state: 'new', note: '바로 사용' }, { cells: ['그림'], at: 1.9, state: 'lost', note: '사라짐', then: [{ at: 4.3, state: 'new', note: '다시 받음' }] }, { cells: ['코드'], at: 2.3, state: 'new', note: '바로 사용' }] }],
    },
    {
      kind: '개념', short: 'CDN', title: '손님 가까이에 복사본을 둡니다',
      body: ['먼 길을 다녀오는 시간은 줄이기 어려우니, 손님 가까이에 서버를 더 둡니다. <strong>CDN</strong>은 세계 곳곳에 서버를 두고 그림과 파일의 복사본을 나눠 줍니다.', '아직 복사본이 없는 것은 원본 서버에서 한 번 가져와 두고, 다음 손님부터는 바로 줍니다. 원본 서버가 할 일도 줄어듭니다.'],
      things: { laptop: [0, 0], serverB: [0, -280], server: [0, -700] }, links: [['laptop', 'serverB'], ['serverB', 'server']], labels: { serverB: '가까운 CDN', server: '먼 원본 서버' },
      packets: [...trip(['laptop', 'serverB', 'server'], 0, '표지?', '표지'), ask('laptop', 'serverB', 5.2, '표지?'), answer('serverB', 'laptop', 6.3, '표지')],
      cards: [{ title: '표지를 준 곳', cols: ['손님', '어디서'], lines: timeline([[['첫 번째', '원본 서버'], 4.8, '복사해 둠'], [['두 번째', '가까운 CDN'], 7.3, '바로']]) }],
    },
    {
      kind: '개념', short: '웹소켓', title: '서버가 먼저 말할 수 있게',
      body: ['HTTP에서는 손님이 물어야 서버가 답합니다. 채팅이라면 “새 글 있나요?”를 끝없이 물어야 합니다.', '<strong>웹소켓</strong>은 먼저 HTTP로 “웹소켓으로 바꿔 주세요”라고 부탁합니다. 서버가 바꾸겠다는 뜻의 <code>101</code>로 답하면, 연결을 그대로 열어 두고 <strong>양쪽이 아무 때나</strong> 보냅니다. 서버에서 오는 소식만 필요하면 다음 레슨에서 볼 SSE라는 더 단순한 방법도 있습니다.'],
      ...DIRECT, labels: { server: '채팅 서버' }, packets: [ask(...PAIR, 0, '전환 요청'), answer('server', 'laptop', 1.3, '101'), packet('server', 'laptop', 2.8, '새 글'), packet('laptop', 'server', 3.4, '답장'), packet('server', 'laptop', 4, '새 글')],
      cards: [{ title: '열린 연결', cols: ['보낸 쪽', '내용'], lines: timeline([[['서버', '새 글'], 3.8], [['나', '답장'], 4.4], [['서버', '새 글'], 5]]) }],
    },
    {
      kind: '요약', short: '정리', title: '덜 오가고, 가까이서, 함께',
      body: ['<dl class="terms"><dt>지연과 대역폭</dt><dd>다녀오는 시간과 한꺼번에 나르는 양</dd><dt>HTTP/2</dt><dd>한 연결에서 여러 요청을 섞습니다</dd><dt>HTTP/3</dt><dd>QUIC 위에서 파일마다 잃은 조각을 따로 챙깁니다</dd><dt>CDN</dt><dd>가까운 곳에 둔 복사본</dd><dt>웹소켓</dt><dd>열어 둔 양방향 연결</dd></dl>', '웹소켓은 서버가 먼저 말하는 방법 가운데 하나입니다. 다음에는 다른 방법들과 견주어 봅니다.'],
      ...NEAR, labels: { serverB: '가까운 CDN' }, packets: [ask('laptop', 'serverB', 0, '그림'), ask(...PAIR, 0.4, '주문'), answer('serverB', 'laptop', 1.3), answer('server', 'laptop', 2)],
    },
  ],
};
