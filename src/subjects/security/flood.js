import { answer, ask } from '../../story.js';
import { row, timeline, trip } from '../kit.js';
import { legend, strike } from './kit.js';

const CROWD = { things: { customer: [0, 0], server: [0, -310], attacker: [-290, -310] }, links: [['customer', 'server'], ['attacker', 'server']], labels: { server: '서점 서버' } };
const BOTS = { things: { attacker: [0, 0], laptop: [-290, 0], laptopB: [0, -290], server: [-290, -290] }, links: [['attacker', 'laptop'], ['attacker', 'laptopB'], ['laptop', 'server'], ['laptopB', 'server']], labels: { laptop: '감염된 기기 1', laptopB: '감염된 기기 2', server: '서점 서버' } };
const FILTER = { things: { customer: [0, 0], balancer: [0, -310], server: [0, -590], attacker: [-290, -310] }, links: [['customer', 'balancer'], ['balancer', 'server'], ['attacker', 'balancer']], labels: { balancer: '거르는 곳', server: '서점 서버', attacker: '봇넷' } };
const seats = [1, 2, 3];

export const flood = {
  id: 'flood',
  title: '몰려오는 요청 버티기',
  summary: 'DDoS와 봇넷, SYN 홍수, 증폭 공격, 나눠 받기, 처리율 제한, 대응',
  legend,
  steps: [
    {
      kind: '문제', short: '서비스 거부', title: '들어오지 않고도 멈추게 합니다',
      body: ['공격자가 서점에 의미 없는 요청을 쏟아붓습니다. 서버는 그것을 처리하느라 바빠서 진짜 손님에게 답하지 못합니다. 이것이 <strong>서비스 거부 공격</strong>(DoS)입니다.', '훔쳐 가는 것은 없지만 서점은 문을 닫은 것과 같습니다. 처음에 본 세 가지 가운데 <strong>가용성</strong>을 깨뜨리는 공격입니다.'],
      ...CROWD, packets: [0, 0.3, 0.6, 0.9].map((at) => strike('attacker', 'server', at)).concat([{ ...ask('customer', 'server', 1.8, '주문'), stop: 0.8 }]), notes: [{ on: 'server', at: 1.9, text: '너무 바쁨', tone: 'bad' }],
      cards: [{ title: '서버가 받은 요청', cols: ['누가', '결과'], lines: timeline([[['공격자의 요청들', '처리하느라 바쁨'], 1, '', 'checking'], [['손님의 주문', '받지 못함'], 2.6, '실패', 'bad']]) }],
    },
    {
      kind: '개념', short: 'DDoS', title: '수많은 기기가 한꺼번에 보냅니다',
      body: ['한 곳에서만 오면 그 주소를 막으면 됩니다. 그래서 공격자는 악성 코드로 감염시킨 여러 기기에 명령을 내립니다. 이렇게 조종당하는 기기들의 무리가 <strong>봇넷</strong>이고, 여러 곳에서 몰려오는 공격이 <strong>DDoS</strong>입니다.', '컴퓨터뿐 아니라 비밀번호를 바꾸지 않은 공유기나 카메라도 쓰입니다. 주인은 자기 기기가 공격에 쓰이는 줄 모르는 때가 많습니다. 그림에는 둘만 놓았지만 실제로는 수천, 수만 대가 되기도 합니다.'],
      ...BOTS, packets: [strike('attacker', 'laptop', 0, '명령'), strike('attacker', 'laptopB', 0, '명령'), ...[1.3, 1.7, 2.1].flatMap((at) => [strike('laptop', 'server', at), strike('laptopB', 'server', at)])], notes: [{ on: 'server', at: 2.8, text: '너무 바쁨', tone: 'bad' }],
      cards: [{ title: '주소 하나를 막으면', cols: ['공격', '결과'], lines: timeline([[['한 곳에서 (DoS)', '멈춤'], 2.4], [['여러 곳에서 (DDoS)', '나머지가 계속 옴'], 2.9, '', 'bad']]) }],
    },
    {
      kind: '문제', short: 'SYN 홍수', title: '인사만 하고 자리를 차지합니다',
      body: ['TCP로 연결할 때는 SYN, SYN-ACK, ACK로 세 번 인사합니다. 서버는 SYN을 받으면 대기 자리에 적어 두고 마지막 ACK를 기다립니다.', '공격자는 보낸 주소를 거짓으로 적은 SYN만 잔뜩 보냅니다. 서버의 답은 엉뚱한 곳으로 가고 ACK는 오지 않습니다. 대기 자리가 다 차면 <strong>진짜 손님이 인사할 자리가 없습니다</strong>. 이것이 <strong>SYN 홍수</strong>입니다.'],
      ...CROWD, packets: [...seats.map((_, i) => strike('attacker', 'server', i * 0.5, i ? '' : 'SYN')), { ...ask('customer', 'server', 2.4, 'SYN'), stop: 0.8 }], notes: [{ on: 'server', at: 2.1, text: '자리 없음', tone: 'bad' }],
      cards: [{ title: '대기 자리 (예: 세 자리)', cols: ['자리', '상태'], lines: seats.map((n, i) => ({ cells: [n, '비었음'], then: [{ at: 1 + i * 0.5, state: 'bad', cells: [n, 'ACK 기다림'], note: '차지함' }] })) }],
    },
    {
      kind: '해결', short: 'SYN 쿠키', title: '적어 두지 않고 번호를 건넵니다',
      body: ['서버는 자리에 적는 대신, 상대의 주소와 자기만 아는 비밀 값으로 <strong>번호를 계산해</strong> SYN-ACK에 담아 보냅니다. 이것이 <strong>SYN 쿠키</strong>입니다. 브라우저의 쿠키와는 다른 것입니다.', '진짜 손님은 그 번호를 받아 ACK에 돌려줍니다. 서버는 다시 계산해 맞으면 연결합니다. 거짓 주소를 적은 쪽은 번호를 받지 못하고, 서버의 대기 자리도 쓰지 않습니다.'],
      ...CROWD, packets: [...seats.map((_, i) => strike('attacker', 'server', i * 0.5, i ? '' : 'SYN')), ask('customer', 'server', 2.4, 'SYN'), answer('server', 'customer', 3.6, '번호'), ask('customer', 'server', 4.8, 'ACK, 번호')], notes: [{ on: 'server', at: 5.8, text: '번호 맞음' }],
      cards: [{ title: '연결된 손님', cols: ['누구', '번호를 돌려줬나'], lines: timeline([[['공격자', '아니요'], 2, '연결 안 됨', 'passed'], [['손님', '예'], 5.8, '연결됨']]) }],
    },
    {
      kind: '문제', short: '증폭 공격', title: '작은 물음이 큰 답으로 쏟아집니다',
      body: ['공격자가 보낸 사람 자리에 <strong>서점의 주소</strong>를 적어 DNS 서버에 묻습니다. DNS 서버는 물은 적 없는 서점에 답을 보냅니다. UDP는 인사 없이 바로 답하기 때문에 속기 쉽습니다.', '답이 물음보다 훨씬 크면 적은 힘으로 큰 공격이 됩니다. 이것이 <strong>증폭 공격</strong>입니다. 누구의 물음에나 답하는 DNS 서버 여러 대가 함께 쓰입니다.'],
      ...row('attacker', 'dns', 'server'), labels: { dns: '열린 DNS 서버', server: '서점 서버' }, packets: [0, 0.6].flatMap((at) => [strike('attacker', 'dns', at, '작은 물음'), answer('dns', 'server', at + 1.4, '큰 답')]), notes: [{ on: 'server', at: 2.5, text: '물은 적 없음', tone: 'bad' }],
      cards: [{ title: '한 번에 오가는 크기 (예)', cols: ['', '크기'], lines: timeline([[['공격자의 물음', '60바이트'], 1, '', ''], [['서점이 받는 답', '3,000바이트'], 2.4, '50배', 'bad']]) }],
    },
    {
      kind: '개념', short: '출발지 확인', title: '거짓 주소는 나가는 곳에서 막습니다',
      body: ['인터넷을 이어 주는 통신사는 자기 손님이 어떤 주소를 쓰는지 압니다. 그 주소가 아닌 패킷이 나가려 하면 버립니다. 이것이 <strong>출발지 주소 확인</strong>입니다.', '모든 통신사가 지키지는 않아서 증폭 공격은 여전히 있습니다. DNS 서버를 돌리는 쪽은 자기 이용자의 물음에만 답하게 합니다. <strong>한 곳만 잘해서는</strong> 막기 어려운 공격입니다.'],
      ...row('attacker', 'gateway', 'dns'), labels: { gateway: '공격자의 통신사' }, packets: [strike('attacker', 'gateway', 0, '거짓 주소')], notes: [{ on: 'gateway', at: 1.2, text: '버림' }],
      cards: [{ title: '보낸 주소 확인', cols: ['', '주소'], lines: timeline([[['이 손님의 주소', '203.0.113.66'], 0, '', ''], [['패킷에 적힌 주소', '203.0.113.10'], 1.2, '다름', 'bad']]) }],
    },
    {
      kind: '해결', short: '나눠 받기', title: '큰 곳이 먼저 받아 걸러 냅니다',
      body: ['서점으로 오는 회선보다 많은 양이 몰리면 서점 안에서는 손쓸 수 없습니다. 그래서 <strong>회선이 아주 큰 곳</strong>이 앞에서 대신 받습니다. CDN이나 방어 서비스가 이 일을 합니다.', '세계 여러 거점이 <strong>같은 IP 주소</strong>를 쓰면 공격은 저마다 가까운 거점으로 흩어집니다. 이것이 <strong>애니캐스트</strong>입니다. 거점은 공격을 버리고 손님의 요청만 넘깁니다. 서점의 진짜 주소가 알려지면 공격자가 곧바로 찾아오므로, 서점은 거점에서 온 것만 받습니다.'],
      ...FILTER, packets: [...[0, 0.3, 0.6].map((at) => strike('attacker', 'balancer', at)), ...trip(['customer', 'balancer', 'server'], 1.2, '주문', '완료')], notes: [{ on: 'balancer', at: 1, until: 2.1, text: '공격은 버림' }],
      cards: [{ title: '서점 서버에 닿은 것', cols: ['누가', '결과'], lines: timeline([[['봇넷의 요청', '거점에서 버림'], 1.6, '', 'passed'], [['손님의 주문', '받음'], 3.4, '성공']]) }],
    },
    {
      kind: '개념', short: '무거운 요청', title: '적은 요청으로도 지치게 합니다',
      body: ['양이 많지 않아도 위험합니다. DB를 오래 뒤지는 검색처럼 <strong>무거운 요청</strong>만 골라 보내면 적은 수로도 서버가 지칩니다. 하나하나는 평범한 손님의 요청처럼 보입니다.', '그래서 한 사람이 정해진 동안 보낼 수 있는 횟수를 정합니다. 이것이 <strong>처리율 제한</strong>입니다. 봇넷은 주소를 나눠 쓰므로 계정이나 행동도 함께 봅니다. 결과를 캐시에 두고, 오래 걸리는 검색은 중간에 끊습니다.'],
      ...row('attacker', 'server', 'db'), labels: { server: '서점 서버' }, packets: [strike('attacker', 'server', 0, '검색 1'), ask('server', 'db', 1.2, '검색 1'), strike('attacker', 'server', 1.5, '검색 2'), ask('server', 'db', 2.7, '검색 2'), strike('attacker', 'server', 3, '검색 3'), answer('server', 'attacker', 4.2, '429')],
      cards: [{ title: '1분에 두 번까지라면 (예)', cols: ['요청', '결과'], lines: timeline([[['검색 1', 'DB에서 찾음'], 1, '1번째', ''], [['검색 2', 'DB에서 찾음'], 2.5, '2번째', ''], [['검색 3', '429로 거절'], 4, '넘음', 'bad']]) }],
    },
    {
      kind: '개념', short: '대응 순서', title: '알아채고, 막고, 되살립니다',
      body: ['모든 공격을 미리 막을 수는 없습니다. 그래서 서버들의 <strong>기록</strong>(로그)을 한곳에 모아 두고, 로그인 실패가 갑자기 늘어나는 것처럼 평소와 다른 점을 찾습니다. 기록을 다른 곳에 두면 뚫린 서버에서 공격자가 지우기도 어렵습니다.', '공격을 알아채면 <strong>먼저 번지지 않게 끊고</strong>, 들어온 길을 없앤 뒤 되살립니다. 누가 무엇을 할지는 미리 정하고 연습해 둡니다.'],
      ...row('laptop', 'docs', 'server'), labels: { laptop: '보안 담당자', docs: '모아 둔 기록', server: '서점 서버' }, packets: [ask('server', 'docs', 0, '접속 기록'), ask('laptop', 'docs', 1.2, '다른 점?'), answer('docs', 'laptop', 2.4, '실패 500번')], notes: [{ on: 'laptop', at: 3.5, text: '알아챔' }],
      cards: [{ title: '대응하는 순서', cols: ['차례', '하는 일'], lines: timeline([[['1. 알아채기', '기록에서 다른 점 찾기'], 3.4], [['2. 끊기', '뚫린 서버를 떼어 놓기'], 3.9], [['3. 없애기', '들어온 길 막기'], 4.4], [['4. 되살리기', '깨끗한 백업으로'], 4.9], [['5. 돌아보기', '다음에 막을 방법 찾기'], 5.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '앞에서 거르고, 빨리 알아챕니다',
      body: ['<dl class="terms"><dt>DDoS</dt><dd>여러 곳에서 몰려와 멈추게 합니다</dd><dt>SYN 쿠키</dt><dd>자리를 쓰지 않고 손님을 가립니다</dd><dt>증폭 공격</dt><dd>남의 서버로 큰 답을 쏟습니다</dd><dt>애니캐스트</dt><dd>여러 거점이 나눠 받습니다</dd><dt>처리율 제한</dt><dd>보낼 수 있는 횟수를 정합니다</dd></dl>', '한 겹이 뚫려도 다음 겹이 막게 하는 것이 네트워크 보안입니다.'],
      ...FILTER, packets: [...[0, 0.3, 0.6].map((at) => strike('attacker', 'balancer', at)), ...trip(['customer', 'balancer', 'server'], 1.2, '주문', '완료')],
    },
  ],
};
