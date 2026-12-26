import { answer, ask } from '../../story.js';
import { along, marked, process, row, still, timeline, trip } from '../kit.js';
import { legend } from './kit.js';

const PATH = ['laptop', 'gateway', 'server'];
const OUT = { ...row(...PATH), labels: { laptop: '직원', gateway: '프록시', server: '서점' }, zones: [process('회사 안', 0, 1)] };
const IN = { ...row(...PATH), labels: { laptop: '손님', gateway: '리버스 프록시', server: '서점 서버' }, zones: [process('서점 안', 1, 2)] };
const SPLIT = { things: { laptop: [0, 0], gateway: [0, -280], serverB: [-290, -280], server: [0, -570] }, links: [['laptop', 'gateway'], ['gateway', 'serverB'], ['gateway', 'server']], labels: { ...IN.labels, serverB: '파일 서버', server: '주문 서버' } };

export const proxy = {
  id: 'proxy',
  title: '대신 받는 서버, 프록시',
  summary: '포워드 프록시, CONNECT, 리버스 프록시, 전달 헤더, L4와 L7, 비슷한 이름들',
  legend,
  steps: [
    {
      kind: '개념', short: '프록시', title: '손님 대신 부탁해 주는 서버',
      body: ['<strong>프록시</strong>는 “대리인”이라는 뜻입니다. 손님과 서버 사이에 서서 한쪽을 대신합니다. 회사에서는 직원의 컴퓨터가 서점에 바로 가지 않고, 프록시에게 부탁하면 프록시가 다녀와 답을 건넵니다. 직원 쪽을 대신하므로 <strong>포워드 프록시</strong>라고 합니다.', '회사는 갈 수 있는 곳을 정하고 기록을 남길 수 있습니다. 서점에는 직원의 주소 대신 <strong>프록시의 주소</strong>가 보입니다. 어느 프록시를 쓸지는 직원 컴퓨터의 설정에 적습니다.'],
      ...OUT, packets: trip(PATH, 0, '책 목록?', '목록'),
      cards: [{ title: '누구의 부탁으로 보이나', cols: ['보는 쪽', '부탁한 쪽'], lines: timeline([[['프록시', '직원 10.0.0.7'], 1], [['서점', '프록시 203.0.113.50'], 2.2]]) }],
    },
    {
      kind: '개념', short: 'CONNECT', title: '잠긴 글은 길만 이어 줍니다',
      body: ['HTTPS로 잠근 글은 프록시도 읽을 수 없어, 내용을 보고 대신 부탁해 줄 수 없습니다. 그래서 직원의 컴퓨터는 먼저 <code>CONNECT</code>로 “이 서버까지 길만 이어 주세요”라고 부탁합니다. 프록시는 연결을 맺어 주고, 그 뒤로는 <strong>오가는 것을 그대로 나르기만</strong> 합니다.', '프록시가 아는 것은 서점의 이름과 오간 양 정도입니다. 다만 회사가 직원의 컴퓨터에 자기 인증서를 믿도록 설치해 두었다면, 중간에서 풀어 보고 다시 잠글 수도 있습니다.'],
      ...OUT, packets: [ask('laptop', 'gateway', 0, '이어 줘'), answer('gateway', 'laptop', 2.2, '200'), ...along(PATH, 3.4, '잠긴 글', 'write')], notes: [{ on: 'gateway', at: 1.1, until: 2.1, text: '연결 맺기' }],
      code: 'CONNECT shop.example:443 HTTP/1.1',
    },
    {
      kind: '문제', short: '드러난 서버', title: '서버마다 손님 맞는 일까지 떠안습니다',
      body: ['이번에는 서점 쪽입니다. 파일 서버와 주문 서버가 저마다 인터넷에 나와 있습니다. 서버마다 주소를 알려 주고, 인증서를 넣고, 막을 손님을 정해야 합니다.', '서버를 하나 더하거나 옮길 때마다 손님이 아는 주소도 바뀝니다. 정작 해야 할 주문 처리보다 이렇게 손님을 맞는 일이 많아집니다.'],
      things: { laptop: [0, 0], serverB: [-290, 0], server: [0, -290] }, links: [['laptop', 'serverB'], ['laptop', 'server']], labels: { laptop: '손님', serverB: '파일 서버', server: '주문 서버' },
      packets: [ask('laptop', 'serverB', 0, '표지'), answer('serverB', 'laptop', 1.2), ask('laptop', 'server', 0.6, '주문'), answer('server', 'laptop', 1.8)],
      cards: [{ title: '서버가 둘이라 두 번씩 할 일', cols: ['할 일', '몇 번'], lines: timeline([[['인증서 넣고 바꾸기', '2번'], 1, '', 'bad'], [['막을 손님 정하기', '2번'], 1.5, '', 'bad'], [['접속 기록 남기기', '2번'], 2, '', 'bad']]) }],
    },
    {
      kind: '해결', short: '리버스 프록시', title: '서버들 앞에 문을 하나 세웁니다',
      body: ['서버들 앞에 프록시를 세우고 손님은 그 문만 알게 합니다. 이번에는 <strong>서버 쪽을 대신</strong>하므로 <strong>리버스 프록시</strong>입니다. 손님은 뒤에 무엇이 있는지 모르고, 이 문이 서점 자체라고 여깁니다.', '두 프록시는 하는 일이 닮았지만 <strong>누구 편에 서는지</strong>가 다릅니다. 뒤의 서버가 이상한 답을 하면 <code>502</code>, 제때 답하지 않으면 <code>504</code>로 손님에게 답하는 것도 이런 중간 서버입니다.'],
      ...SPLIT, packets: [ask('laptop', 'gateway', 0, '표지'), ask('gateway', 'serverB', 1.2, '표지'), answer('serverB', 'gateway', 2.4), answer('gateway', 'laptop', 3.5), ask('laptop', 'gateway', 0.6, '주문'), ask('gateway', 'server', 1.8, '주문'), answer('server', 'gateway', 3), answer('gateway', 'laptop', 4.1)],
      cards: [{ title: '한 곳에서 할 일', cols: ['할 일', '몇 번'], lines: timeline([[['인증서 넣고 바꾸기', '1번'], 1], [['막을 손님 정하기', '1번'], 1.5], [['접속 기록 남기기', '1번'], 2]]) }],
    },
    {
      kind: '개념', short: '문이 하는 일', title: '풀고, 나눠 보내고, 파일은 바로 줍니다',
      body: ['리버스 프록시는 보통 HTTPS를 여기서 풀어, 뒤의 서버가 잠그고 푸는 일을 덜게 합니다. 경로를 보고 <code>/api/</code>는 주문 서버로 보내고, 그림 같은 파일은 가지고 있다가 바로 줍니다. 답을 압축해 작게 만들어 보내거나, 답의 복사본을 두었다가 다시 쓰기도 합니다.', '많이 쓰는 프로그램으로 <strong>nginx</strong>, Caddy, HAProxy, Envoy가 있습니다. 코드는 nginx의 설정으로, <code>/api/</code>로 시작하는 부탁은 주문 서버(app의 3000번 포트)로 넘기고 나머지는 <code>/var/www</code> 폴더의 파일로 답하라는 뜻입니다. HTTPS를 푼 뒤 뒤쪽 서버로 보낼 때 다시 잠글지는, 그 사이의 길을 얼마나 믿는지에 따라 정합니다.'],
      ...IN, labels: { ...IN.labels, server: '주문 서버' }, packets: [ask('laptop', 'gateway', 0, '/logo'), answer('gateway', 'laptop', 1.2, '로고'), ...trip(PATH, 2.6, '/api/', '답')],
      code: 'location /api/ {\n  proxy_pass http://app:3000;\n}\nlocation / {\n  root /var/www;\n}',
    },
    {
      kind: '문제', short: '사라진 주소', title: '모든 손님이 한 사람으로 보입니다',
      body: ['서점 서버는 자기에게 연결한 쪽의 주소를 봅니다. 그런데 이제 연결하는 것은 늘 리버스 프록시입니다. 접속 기록에는 <strong>프록시의 주소만</strong> 남습니다.', '한 손님이 너무 많이 부탁해서 기록에 적힌 주소(<code>10.0.0.2</code>)를 막았더니, 그것이 프록시의 주소라 모든 손님이 막혔습니다.'],
      ...IN, packets: trip(PATH, 0, '주문', '답'),
      cards: [{ title: '서점 서버의 접속 기록', cols: ['진짜 손님', '적힌 주소'], lines: timeline([[['198.51.100.7', '10.0.0.2'], 2.2, '프록시', 'bad'], [['198.51.100.8', '10.0.0.2'], 2.7, '프록시', 'bad'], [['198.51.100.9', '10.0.0.2'], 3.2, '프록시', 'bad']]) }],
    },
    {
      kind: '해결', short: '전달 헤더', title: '원래 손님의 주소를 적어 넘깁니다',
      body: ['프록시가 부탁을 넘기면서 헤더에 원래 주소를 적습니다. 가장 많이 쓰는 이름이 <strong><code>X-Forwarded-For</code></strong>이고, 표준으로 정한 <code>Forwarded</code>도 있습니다. 손님이 HTTPS로 왔는지는 <code>X-Forwarded-Proto</code>에 적습니다.', '헤더는 손님도 지어낼 수 있습니다. 그래서 서버는 <strong>우리 프록시가 적은 부분만</strong> 믿고, 프록시를 거치지 않고는 서버에 닿지 못하게 막습니다. 웹 프레임워크에는 보통 “믿을 프록시”를 정하는 설정이 있습니다.'],
      ...IN, packets: trip(PATH, 0, '주문', '답'), notes: [{ on: 'gateway', at: 1, until: 2.2, text: '주소를 적음' }],
      code: 'proxy_set_header X-Forwarded-For\n  $proxy_add_x_forwarded_for;',
      cards: [{ title: '서점 서버의 접속 기록', cols: ['진짜 손님', '적힌 주소'], lines: timeline([[['198.51.100.7', '198.51.100.7'], 2.2, '맞음'], [['198.51.100.8', '198.51.100.8'], 2.7, '맞음'], [['198.51.100.9', '198.51.100.9'], 3.2, '맞음']]) }],
    },
    {
      kind: '개념', short: 'L4와 L7', title: '봉투만 보느냐, 글까지 읽느냐',
      body: ['중간 서버를 소개할 때 <strong>L4</strong>, <strong>L7</strong>이라는 말이 자주 나옵니다. 앞에서는 네트워크를 네 층으로 나눴지만 일곱 층으로 더 잘게 나누는 방식도 있습니다. 그 넷째 층(TCP가 있는 층)과 일곱째 층(HTTP가 있는 층)을 가리킵니다. L4는 봉투의 <strong>주소와 포트만</strong> 보고 넘깁니다. 빠르고, HTTP가 아닌 것도 다룹니다.', 'L7은 HTTP로 적힌 <strong>글까지 읽습니다</strong>. 경로나 헤더에 따라 나누고 고칠 수 있지만, HTTPS라면 먼저 풀어야 합니다. 앞에서 본 리버스 프록시의 일은 L7에서 하는 일입니다.'],
      ...IN, labels: { ...IN.labels, gateway: '중간 서버' }, packets: trip(PATH, 0, '/books', '답'),
      cards: [{ title: '중간 서버가 볼 수 있는 것', cols: ['적힌 것', 'L4', 'L7'], lines: marked([[['주소와 포트', '봄', '봄'], 1], [['경로 /books', '못 봄', '봄'], 1.5, '', 'checking'], [['쿠키와 헤더', '못 봄', '봄'], 2, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '비슷한 이름들', title: '같은 자리에 서도 맡은 일이 다릅니다',
      body: ['중간에 서는 서버의 이름은 여럿인데, 서로 다른 기계라기보다 <strong>맡은 일의 이름</strong>입니다. 프로그램 하나가 여러 일을 함께 하기도 합니다. nginx 한 대가 리버스 프록시이면서 로드 밸런서일 수 있습니다.', '기기와 VPN 서버 사이에 잠긴 길을 내는 <strong>VPN</strong>도 “대신 나가 준다”는 점은 비슷합니다. 프록시는 보통 브라우저처럼 그렇게 설정한 프로그램의 부탁만 전하고, VPN은 보통 기기에서 나가는 <strong>패킷을 통째로</strong> 그 잠긴 길로 보냅니다.'],
      ...SPLIT, packets: [ask('laptop', 'gateway', 0, '표지'), ask('gateway', 'serverB', 1.2, '표지'), answer('serverB', 'gateway', 2.4), answer('gateway', 'laptop', 3.5)], labels: { ...SPLIT.labels, gateway: '중간 서버' },
      cards: [{ title: '무엇을 맡았나', cols: ['이름', '맡은 일'], lines: timeline([[['포워드 프록시', '손님 대신 나간다'], 0.4], [['리버스 프록시', '서버 대신 받는다'], 0.9], [['로드 밸런서', '부탁을 여러 대에 나눈다'], 1.4], [['API 게이트웨이', '로그인과 부탁 횟수를 확인한다'], 1.9], [['CDN', '가까이서 복사본을 준다'], 2.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '누구 편에 서서 대신하는지 봅니다',
      body: ['<dl class="terms"><dt>포워드 프록시</dt><dd>손님 쪽에 서서 대신 나갑니다</dd><dt>리버스 프록시</dt><dd>서버 쪽에 서서 대신 받습니다</dd><dt>CONNECT</dt><dd>잠긴 글이 지나갈 길만 이어 달라는 부탁</dd><dt>X-Forwarded-For</dt><dd>원래 손님의 주소를 적는 헤더</dd><dt>L4, L7</dt><dd>주소와 포트만 보기, 글까지 읽기</dd></dl>', '이제 처음 질문에 답할 수 있습니다. 주소를 치면 찾고, 잇고, 잠그고, 부탁합니다. 그 부탁은 여러 중간 서버를 지나 답으로 돌아옵니다.'],
      ...IN, packets: trip(PATH, 0, '주문', '답'),
      cards: [{ title: '누구를 대신하나', cols: ['이름', '숨겨 주는 쪽'], lines: still(['포워드 프록시', '손님'], ['리버스 프록시', '서버']) }],
    },
  ],
};
