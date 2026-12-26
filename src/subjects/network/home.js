import { answer, ask } from '../../story.js';
import { marked, still, timeline, trip } from '../kit.js';
import { HOME, HOUSE, legend, packet } from './kit.js';

const NAMED = { ...HOME, labels: { laptop: '내 컴퓨터 .10', screen: '텔레비전 .11' } };
// 컴퓨터에서 켠 서버를 같은 와이파이의 폰으로 열어 본다
const PHONE = { things: { screen: [0, 0], router: [0, -280], laptop: [0, -570] }, links: [['screen', 'router'], ['router', 'laptop']], labels: { screen: '폰', laptop: '내 컴퓨터 .10' } };

export const home = {
  id: 'home',
  title: '집 안 네트워크 들여다보기',
  summary: 'DHCP가 알려 주는 것, 서브넷, 게이트웨이, MAC과 ARP, 스위치, localhost, 포트 포워딩, IPv6',
  legend,
  steps: [
    {
      kind: '개념', short: '받는 것 넷', title: '와이파이에 붙으면 네 가지를 받습니다',
      body: ['와이파이에 연결하면 공유기가 주소만 빌려주는 것이 아닙니다. <strong>DHCP</strong>라는 약속으로 보통 네 가지를 함께 알려 줍니다. 내 주소, 우리 동네(바로 주고받을 수 있는 기기들)의 범위, 동네 밖으로 나가는 문, 이름을 주소로 바꿔 달라고 물어볼 곳입니다.', '네트워크 설정 화면에 나오는 “IP 주소, 서브넷 마스크, 게이트웨이, DNS”가 바로 이것입니다. 이 레슨에서 하나씩 뜻을 풀어 봅니다.'],
      ...HOME, zones: HOUSE, packets: trip(['laptop', 'router'], 0, '주소?', '네 가지'),
      cards: [{ title: '공유기가 알려 준 것 (예)', cols: ['이름', '값'], lines: timeline([[['IP 주소', '192.168.0.10'], 2.4], [['서브넷 마스크', '255.255.255.0'], 2.8], [['게이트웨이', '192.168.0.1'], 3.2], [['DNS', '192.168.0.1'], 3.6]]) }],
    },
    {
      kind: '개념', short: '서브넷', title: '우리 동네 주소인지 가려냅니다',
      body: ['주소의 앞부분이 같은 기기들의 묶음을 <strong>서브넷</strong>이라고 합니다. 한 동네라고 생각하면 됩니다. 컴퓨터는 보내기 전에 “같은 동네인가?”부터 따집니다.', '어디까지가 앞부분인지는 <code>/24</code>처럼 적습니다. 앞의 24비트가 같으면 한 동네라는 뜻입니다. 점으로 나눈 숫자 하나가 8비트이니, 네 숫자 가운데 <strong>앞의 셋이 같으면</strong> 됩니다. 앞 단계에서 받은 서브넷 마스크 <code>255.255.255.0</code>도 “앞의 셋까지 본다”는 같은 말을 다르게 적은 것입니다.'],
      things: {}, trays: [{ label: '받는 주소', at: [0, 0], lines: [{ cells: ['.11'], then: [{ at: 0.8, state: 'new' }] }, { cells: ['.20'], then: [{ at: 1.5, state: 'new' }] }, { cells: ['203…'], then: [{ at: 2.2, state: 'passed' }] }] }],
      cards: [{ title: '내 주소: 192.168.0.10/24', cols: ['받는 주소', '같은 동네인가'], lines: marked([[['192.168.0.11', '앞의 셋이 같다'], 0.8, '한 동네'], [['192.168.0.20', '앞의 셋이 같다'], 1.5, '한 동네'], [['203.0.113.10', '다르다'], 2.2, '밖', 'passed']]) }],
    },
    {
      kind: '개념', short: '게이트웨이', title: '동네 밖으로 나가는 문입니다',
      body: ['받는 주소가 같은 동네면 바로 건네고, 서점의 <code>203.0.113.10</code>처럼 다른 동네면 밖으로 나가는 문에 맡깁니다. 이 문을 <strong>기본 게이트웨이</strong>라고 하고, 집에서는 공유기가 맡습니다.', '컴퓨터는 서점이 어디 있는지 몰라도 됩니다. “모르는 주소는 모두 공유기에게”라고만 알면 되고, 그다음 길은 공유기와, 인터넷에서 길을 골라 넘겨주는 장비인 라우터들이 고릅니다.'],
      ...NAMED, zones: HOUSE, packets: [packet('laptop', 'router', 0, '203…'), packet('router', 'server', 1.2, '203…')], notes: [{ on: 'router', at: 1, text: '밖으로' }],
      cards: [{ title: '내 컴퓨터의 길 안내표', cols: ['받는 주소', '어디로'], lines: [{ cells: ['192.168.0.*', '바로 건네기'], state: 'passed' }, { cells: ['그 밖의 모두', '공유기 192.168.0.1'], then: [{ at: 0.2, state: 'new', note: '이쪽' }] }] }],
    },
    {
      kind: '개념', short: 'MAC과 ARP', title: '옆 기기는 모두에게 물어 찾습니다',
      body: ['같은 동네 안에서 실제로 건넬 때는 기기의 통신 부품에 붙은 번호, <strong>MAC 주소</strong>를 씁니다. IP 주소는 옮겨 다니면 바뀌는 집 주소, MAC 주소는 기기에 붙은 이름표에 가깝습니다. 요즘 폰은 추적을 피하려고 와이파이마다 다른 MAC 주소를 쓰기도 합니다.', '받을 기기의 IP 주소만 알고 MAC 주소를 모르면 같은 동네의 모두에게 묻습니다. “192.168.0.11 누구예요?”라고 외치면 그 주소를 쓰는 기기만 자기 MAC 주소를 답합니다. 이 약속이 <strong>ARP</strong>입니다. 답은 잠시 적어 두고 다시 씁니다.'],
      ...NAMED, zones: HOUSE, packets: [ask('laptop', 'router', 0, '.11?'), ask('router', 'screen', 1.2, '.11?'), answer('screen', 'router', 2.5, '저예요'), answer('router', 'laptop', 3.6, '저예요')],
      cards: [{ title: '내 컴퓨터가 적어 둔 것 (예)', cols: ['IP 주소', 'MAC 주소'], lines: timeline([[['192.168.0.11', '02:00:5e:…:11'], 4.6, '적음']]) }],
    },
    {
      kind: '개념', short: '스위치', title: '받을 기기에만 건네줍니다',
      body: ['<strong>스위치</strong>는 여러 기기를 한 동네로 묶는 장비입니다. 선을 꽂는 구멍마다 어떤 MAC 주소의 기기가 이어져 있는지 기억했다가, 그 기기가 있는 구멍으로만 보냅니다. <strong>라우터</strong>는 서로 다른 동네를 이어 줍니다.', '집의 공유기는 한 상자에 여럿을 담은 것입니다. 동네를 묶는 스위치, 밖과 잇는 라우터, 선 없이 이어 주는 와이파이 장치가 모두 들어 있습니다.'],
      ...NAMED, zones: HOUSE, packets: [packet('laptop', 'router', 0, '영상'), packet('router', 'screen', 1.2, '영상')],
      cards: [{ title: '공유기 안의 스위치가 아는 것', cols: ['구멍', '기기'], lines: marked([[['1번', '내 컴퓨터'], 1, '', 'passed'], [['2번', '텔레비전'], 1.1, '여기로'], [['밖으로 가는 구멍', '통신사'], 1, '', 'passed']]) }],
    },
    {
      kind: '문제', short: 'localhost', title: '폰에서는 열리지 않습니다',
      body: ['만들고 있는 서점 서버를 내 컴퓨터에서 켜고, 브라우저에서 <code>localhost:3000</code>으로 열었습니다. 3000은 이 서버가 쓰는 포트입니다. <strong>localhost</strong>는 “지금 이 기기 자신”이라는 뜻이고, 주소로는 <code>127.0.0.1</code>입니다. 이 주소로 보낸 것은 기기 밖으로 나가지 않습니다.', '같은 와이파이의 폰에서 내 컴퓨터 주소로 열어 보니 연결되지 않습니다. 서버가 127.0.0.1로 오는 부탁만 기다리고 있어서, <strong>다른 기기의 부탁은 받지 않기</strong> 때문입니다. 폰에서 <code>localhost</code>를 쳐도 열리지 않습니다. 이때는 내 컴퓨터가 아니라 폰 자신을 찾습니다.'],
      ...PHONE, packets: [ask('screen', 'router', 0.2, ':3000'), ask('router', 'laptop', 1.4, ':3000'), answer('laptop', 'router', 2.8, '거절'), answer('router', 'screen', 3.9, '거절')],
      cards: [{ title: '서버가 기다리는 주소: 127.0.0.1', cols: ['어디서', '여는 주소'], lines: timeline([[['내 컴퓨터', 'localhost:3000'], 0.2, '열림'], [['폰', '192.168.0.10:3000'], 4.9, '안 열림', 'bad']]) }],
    },
    {
      kind: '해결', short: '0.0.0.0', title: '모든 주소로 오는 부탁을 받습니다',
      body: ['서버를 켤 때 기다릴 주소를 <code>0.0.0.0</code>으로 정합니다. 어떤 기기의 주소가 아니라 <strong>“이 컴퓨터가 가진 모든 주소에서”</strong>라는 뜻입니다. 이제 폰에서도 열립니다. 밖에서 들어오는 연결을 막는 방화벽이 컴퓨터에 켜져 있다면, 3000번 포트를 허용해야 합니다.', '거꾸로, 같은 와이파이의 누구나 열 수 있게 되었습니다. DB처럼 나만 쓸 것은 127.0.0.1에 두는 편이 안전합니다. Docker 컨테이너(프로그램을 따로 담아 돌리는 공간) 안에서 켠 서버도, 127.0.0.1에서만 기다리면 컨테이너 밖에서 열리지 않습니다.'],
      ...PHONE, packets: [ask('screen', 'router', 0.2, ':3000'), ask('router', 'laptop', 1.4, ':3000'), answer('laptop', 'router', 2.8, '서점'), answer('router', 'screen', 3.9, '서점')],
      cards: [{ title: '서버가 기다리는 주소: 0.0.0.0', cols: ['어디서', '여는 주소'], lines: timeline([[['내 컴퓨터', 'localhost:3000'], 0.2, '열림'], [['폰', '192.168.0.10:3000'], 4.9, '열림']]) }],
    },
    {
      kind: '개념', short: '포트 포워딩', title: '밖에서 온 손님을 안으로 안내합니다',
      body: ['친구가 내 컴퓨터의 서점을 열어 보려고 우리 집 공인 주소로 접속합니다. 하지만 공유기의 표에는 안에서 먼저 보낸 연결만 적혀 있어, 어느 기기에 건넬지 몰라 버립니다.', '그래서 “밖에서 8080번 포트로 오면 내 컴퓨터의 3000번 포트로 넘긴다”라고 <strong>미리 적어 둡니다</strong>. 이것이 <strong>포트 포워딩</strong>입니다. 열어 둔 문은 누구나 두드릴 수 있으니 필요할 때만 엽니다. 통신사가 공인 주소 하나를 여러 집에 나눠 주는 곳이라면 이 방법이 통하지 않습니다.'],
      ...NAMED, labels: { ...NAMED.labels, server: '친구' }, zones: HOUSE, packets: [ask('server', 'router', 0, ':8080'), ask('router', 'laptop', 1.4, ':3000'), answer('laptop', 'router', 2.7, '서점'), answer('router', 'server', 3.8, '서점')],
      cards: [{ title: '공유기에 적어 둔 안내', cols: ['밖에서 온 포트', '넘길 곳'], lines: [{ cells: [':8080', '192.168.0.10:3000'], then: [{ at: 1, state: 'new', note: '찾음' }] }, { cells: ['그 밖의 포트', '없음'], state: 'passed', note: '버림' }] }],
    },
    {
      kind: '개념', short: 'IPv6', title: '주소가 넉넉하면 나눠 쓰지 않아도 됩니다',
      body: ['공유기가 주소를 바꿔 적는 까닭은 IPv4 주소가 모자라서입니다. <strong>IPv6</strong>는 32비트이던 주소를 128비트로 늘렸습니다. 기기마다 공인 주소를 하나씩 주어도 남습니다.', '그러면 주소를 바꿔 적는 NAT는 보통 필요 없습니다. 그렇다고 문을 활짝 여는 것은 아닙니다. 밖에서 먼저 들어오는 것을 막는 일은 공유기의 <strong>방화벽</strong>이 맡습니다. 지금은 IPv4와 IPv6를 함께 쓰는 곳이 많습니다.'],
      ...HOME, labels: { laptop: '내 컴퓨터 …::10', screen: '텔레비전 …::11' }, zones: HOUSE, packets: [packet('laptop', 'router', 0, '…::10'), packet('router', 'server', 1.2, '…::10')], notes: [{ on: 'router', at: 1, text: '그대로 보냄' }],
      cards: [{ title: '밖에서 보이는 내 주소 (예)', cols: ['', '보이는 주소'], lines: still(['IPv4', '공유기의 203.0.113.77'], ['IPv6', '내 컴퓨터의 2001:db8::10']) }],
    },
    {
      kind: '요약', short: '정리', title: '동네 안은 직접, 밖은 문에 맡깁니다',
      body: ['<dl class="terms"><dt>서브넷</dt><dd>주소의 앞부분이 같은 한 동네</dd><dt>게이트웨이</dt><dd>동네 밖으로 나가는 문</dd><dt>MAC과 ARP</dt><dd>기기의 이름표와, 그것을 묻는 약속</dd><dt>localhost</dt><dd>지금 이 기기 자신</dd><dt>포트 포워딩</dt><dd>밖에서 온 것을 안의 기기로 넘기는 안내</dd></dl>', '이제 어디로 건넬지 압니다. 그런데 보낸 것이 길에서 사라지면 어떻게 될까요?'],
      ...NAMED, zones: HOUSE, packets: [packet('laptop', 'router', 0, '.11'), packet('router', 'screen', 1.2, '.11'), packet('laptop', 'router', 2.4, '203…'), packet('router', 'server', 3.6, '203…')],
    },
  ],
};
