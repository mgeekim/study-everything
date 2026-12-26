import { answer, ask } from '../../story.js';
import { marked, row, still, timeline, trip } from '../kit.js';
import { DIRECT, HOME, HOUSE, legend, LOOKUP, NET, packet, PAIR, VIA } from './kit.js';

export const address = {
  id: 'address',
  title: '주소로 찾아가기',
  summary: 'IP 주소, 포트, 사설 주소와 NAT, DNS와 기록의 종류, URL',
  legend,
  steps: [
    {
      kind: '개념', short: 'IP 주소', title: '컴퓨터를 찾는 번호',
      body: ['인터넷에서 상대를 찾을 때 쓰는 번호가 <strong>IP 주소</strong>입니다. 봉투에 보내는 주소와 받는 주소를 모두 적어야 답도 돌아옵니다.', '오래된 IPv4는 약 43억 개뿐이라 모자랍니다. 그래서 훨씬 긴 IPv6를 함께 씁니다.'],
      ...DIRECT, packets: [packet('laptop', 'server', 0.2, '받는 주소'), packet('server', 'laptop', 1.6, '답')],
      cards: [{ title: '두 가지 IP 주소 (예)', cols: ['종류', '모양'], lines: still(['IPv4', '203.0.113.10'], ['IPv6', '2001:db8::10']) }],
    },
    {
      kind: '개념', short: '포트', title: '컴퓨터 안의 어느 프로그램인지',
      body: ['서버 한 대에서 웹 서버와 DB가 함께 돌 수 있습니다. IP 주소가 건물이라면, <strong>포트</strong>는 그 안의 몇 호인지를 알려 주는 번호입니다. 주소 뒤에 <code>:443</code>처럼 콜론을 붙여 적습니다.', '자주 쓰는 번호는 정해져 있습니다. HTTPS는 443번이라 브라우저 주소에 적지 않아도 됩니다. 보내는 쪽도 쓰지 않는 번호를 하나 골라(그림의 51000) 함께 적고, 그 번호로 답을 받습니다.'],
      ...DIRECT, packets: trip(PAIR, 0, ':443', ':51000'),
      cards: [{ title: '203.0.113.10의 포트', cols: ['번호', '프로그램'], lines: marked([[['22', 'SSH (원격 접속)'], 1, '', 'passed'], [['443', '웹 서버'], 1, '여기'], [['5432', 'PostgreSQL (DB)'], 1, '', 'passed']]) }],
    },
    {
      kind: '개념', short: '사설 주소', title: '집 안에서만 통하는 주소',
      body: ['집의 기기들은 공유기가 나눠 준 <strong>사설 IP 주소</strong>를 씁니다. 옆집에서도 같은 번호를 쓰지만, 집 안에서만 통하므로 괜찮습니다.', '기기가 네트워크에 들어오면 공유기가 아무도 쓰지 않는 주소를 빌려줍니다. 이 약속이 <strong>DHCP</strong>입니다. 그림의 <code>.10</code>은 <code>192.168.0.10</code>의 끝자리만 적은 것입니다.'],
      ...HOME, packets: [...trip(['laptop', 'router'], 0, '주소?', '.10'), ...trip(['screen', 'router'], 1.8, '주소?', '.11')],
      zones: HOUSE,
      cards: [{ title: '공유기가 빌려준 주소', cols: ['기기', '주소'], lines: timeline([[['내 컴퓨터', '192.168.0.10'], 2.4], [['텔레비전', '192.168.0.11'], 4.2]]) }],
    },
    {
      kind: '개념', short: 'NAT', title: '나갈 때 주소를 바꿔 적습니다',
      body: ['사설 주소로는 밖에서 답을 받을 수 없습니다. 공유기는 나가는 봉투의 보내는 주소를 인터넷에서 통하는 <strong>자기 주소(공인 주소)로 바꿉니다</strong>. 어느 기기의 것인지 가려낼 수 있게 포트도 새로 정해(카드의 62001) 표에 적어 둡니다.', '그 포트로 답이 오면 표를 보고 원래 기기로 돌려줍니다. 이것이 <strong>NAT</strong>입니다. 덕분에 여러 기기가 공인 주소 하나를 나눠 씁니다.'],
      ...VIA, packets: trip(NET, 0, '요청', '응답'), notes: [{ on: 'router', at: 1, until: 2.2, text: '주소를 바꿈' }, { on: 'router', at: 3.6, text: '표에서 찾음' }],
      cards: [{ title: '공유기의 표', cols: ['원래 보낸 주소', '바꾼 포트'], lines: [{ cells: ['192.168.0.10:51000', ':62001'], at: 1, state: 'new', note: '적음', then: [{ at: 3.6, state: 'checking', note: '찾음' }] }] }],
    },
    {
      kind: '개념', short: 'DNS', title: '이름을 주소로 바꿔 줍니다',
      body: ['숫자는 외우기 어렵고 바뀌기도 합니다. 그래서 사람은 <strong>도메인 이름</strong>을 쓰고, 컴퓨터는 <strong>DNS</strong>에 물어 IP 주소로 바꿉니다.', '서점이 서버를 옮겨도 DNS에 적힌 주소만 고치면 됩니다. 손님은 같은 이름을 계속 씁니다.'],
      ...LOOKUP, packets: [...trip(['laptop', 'dns'], 0, '이름', '주소'), ...trip(PAIR, 2.8, '요청', '응답')],
      cards: [{ title: 'DNS의 답', cols: ['이름', '주소'], lines: timeline([[['shop.example', '203.0.113.10'], 2.4, '찾음']]) }],
    },
    {
      kind: '개념', short: '차례로 묻기', title: '아는 곳까지 차례로 묻습니다',
      body: ['모든 이름을 한 서버가 알지는 못합니다. 그래서 이름을 <strong>오른쪽부터</strong> 나눠 차례로 묻습니다. 맨 위의 <strong>루트</strong> 서버는 <code>example</code>을 맡은 서버를, 그 서버는 <code>shop.example</code>을 맡은 서버를 알려 주고, 거기서 주소를 얻습니다. 그림에서는 마지막 한 번을 줄여 그렸습니다.', '이렇게 묻고 다니는 일은 보통 통신사 등이 운영하는 DNS 서버가 내 컴퓨터 대신 합니다. 받은 답은 정해진 시간(TTL) 동안 기억해 다시 묻지 않습니다.'],
      things: { laptop: [0, 0], dns: [0, -280], serverB: [-290, -280], server: [0, -570] }, links: [['laptop', 'dns'], ['dns', 'serverB'], ['dns', 'server']], labels: { serverB: '루트', server: 'example 담당' },
      packets: [ask('laptop', 'dns', 0, '이름'), ask('dns', 'serverB', 1.2, 'example?'), answer('serverB', 'dns', 2.4, '저기 물어요'), ask('dns', 'server', 3.6, 'shop?'), answer('server', 'dns', 4.8, '주소'), answer('dns', 'laptop', 6, '주소')],
      cards: [{ title: 'DNS 서버가 알아낸 것', lines: timeline([['example을 맡은 곳', 3.4], ['shop.example의 주소', 5.8, '기억함']]) }],
    },
    {
      kind: '개념', short: 'DNS 기록', title: '이름 하나에 여러 가지를 적습니다',
      body: ['도메인을 사면 DNS에 <strong>기록</strong>을 적습니다. 기록에는 종류가 있습니다. 이름의 IPv4 주소는 <code>A</code>, IPv6 주소는 <code>AAAA</code>에 적습니다. <code>CNAME</code>은 “이 이름은 저 이름의 별명”이라는 뜻입니다. 카드에서는 <code>www.shop.example</code>이 <code>shop.example</code>의 별명입니다.', 'DNS는 웹사이트를 찾을 때만 쓰는 것이 아닙니다. 이메일을 받을 서버는 <code>MX</code>에, 도메인의 주인임을 증명하는 글은 <code>TXT</code>에 적습니다. 기록을 고쳐도 바로 바뀌지 않는 까닭은, 곳곳의 DNS 서버가 옛 답을 <strong>TTL만큼 기억</strong>하고 있어서입니다.'],
      ...row('laptop', 'dns'), packets: trip(['laptop', 'dns'], 0, 'www?', '주소'),
      cards: [{ title: 'shop.example의 기록 (예)', cols: ['이름', '종류', '값'], lines: marked([[['www', 'CNAME', 'shop.example'], 1, '별명'], [['shop.example', 'A', '203.0.113.10'], 1.3, '주소'], [['shop.example', 'MX', 'mail.example'], 1, '', 'passed'], [['shop.example', 'TXT', 'verify=ab12'], 1, '', 'passed']]) }],
    },
    {
      kind: '개념', short: 'URL', title: '주소 한 줄에 다 들어 있습니다',
      body: ['<strong>URL</strong>에는 어떤 약속(프로토콜)으로, 어느 컴퓨터에서, 무엇을 받고 싶은지가 적혀 있습니다. 브라우저는 이것을 나눠 읽고 일을 시작합니다.', '이름은 DNS로 찾고, 약속이 <code>https</code>면 포트는 443번으로 정하고, 경로와 물음표 뒤는 서버에 그대로 전합니다. <code>#</code> 뒤는 브라우저만 쓰고 보내지 않습니다.'],
      ...DIRECT, packets: trip(PAIR, 1.6, '/books', '3쪽'),
      code: 'https://shop.example/books?page=3',
      cards: [{ title: '나눠 읽기', cols: ['부분', '뜻'], lines: timeline([[['https', '약속 (포트 443)'], 0.2], [['shop.example', '어느 컴퓨터'], 0.7], [['/books', '무엇을 (경로)'], 1.2], [['page=3', '덧붙인 조건 (3쪽)'], 1.7]]) }],
    },
    {
      kind: '요약', short: '정리', title: '이름에서 프로그램까지',
      body: ['<dl class="terms"><dt>IP 주소</dt><dd>어느 컴퓨터인지</dd><dt>포트</dt><dd>그 안의 어느 프로그램인지</dd><dt>NAT</dt><dd>사설 주소를 공인 주소로 바꿔 줍니다</dd><dt>DNS</dt><dd>이름을 주소로 바꿉니다</dd><dt>URL</dt><dd>약속, 이름, 경로를 한 줄에 적습니다</dd></dl>', '인터넷으로 나가기 전에 거치는 곳이 있습니다. 다음에는 집 안의 네트워크를 들여다봅니다.'],
      ...LOOKUP, packets: [...trip(['laptop', 'dns'], 0, '이름', '주소'), ...trip(PAIR, 2.8, '요청', '응답')],
    },
  ],
};
