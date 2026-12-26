import { answer, ask } from '../../story.js';
import { fork, row, stack, still, timeline, trip } from '../kit.js';
import { legend, strike } from './kit.js';

const WORK = row('laptop', 'gateway', 'server');
const ROAD = ['laptop', 'gateway', 'server'];
const PAIR = ['laptop', 'server'];
const AIR = { things: { laptop: [0, 0], router: [0, -280], server: [0, -560], attacker: [-290, 0] }, links: [['laptop', 'router'], ['router', 'server'], ['laptop', 'attacker']] };
const INSIDE = { ...fork('laptop', 'serverB', 'server'), labels: { laptop: '감염된 컴퓨터', serverB: '파일 서버', server: '인사 서버' }, zones: [{ label: '회사 네트워크', at: [-400, -400, 110, 110] }] };

export const tunnel = {
  id: 'tunnel',
  title: '안전한 길 만들기',
  summary: 'VPN과 터널, VPN의 한계, SSH, 와이파이 암호, 제로 트러스트',
  legend,
  steps: [
    {
      kind: '문제', short: '밖에서 일하기', title: '회사 파일 서버에 닿지 않습니다',
      body: ['민지가 카페에서 회사 파일 서버를 열려고 합니다. 파일 서버는 회사 안에서만 통하는 <strong>사설 주소</strong>를 쓰고, 방화벽도 밖에서 오는 연결을 막습니다.', '그렇다고 파일 서버의 문을 인터넷에 열면 민지뿐 아니라 <strong>공격자도</strong> 두드릴 수 있습니다.'],
      ...WORK, labels: { laptop: '카페의 민지', gateway: '회사 방화벽', server: '파일 서버' }, packets: [ask('laptop', 'gateway', 0, '파일 줘')], notes: [{ on: 'gateway', at: 1, text: '막음', tone: 'bad' }],
      cards: [{ title: '문을 열면 들어올 사람', cols: ['누구', '닫으면', '열면'], lines: still(['민지', '못 들어옴', '들어옴'], ['공격자', '못 들어옴', '두드림']) }],
    },
    {
      kind: '해결', short: 'VPN', title: '인터넷 위에 잠긴 길을 냅니다',
      body: ['회사 입구에 <strong>VPN</strong> 서버를 둡니다. 민지의 컴퓨터는 먼저 VPN 서버에 자기가 누구인지 증명하고, 그 뒤로는 회사로 가는 글을 모두 잠가 VPN 서버에 보냅니다.', 'VPN 서버가 잠금을 풀어 안쪽으로 전하므로, 카페에 있어도 회사 안에 있는 것처럼 일합니다. 이 잠긴 길을 <strong>터널</strong>이라고 합니다. 밖에 여는 문은 VPN 서버 하나로 줄어듭니다.'],
      ...WORK, labels: { laptop: '카페의 민지', gateway: 'VPN 서버', server: '파일 서버' }, packets: [ask('laptop', 'gateway', 0, '잠긴 글'), ask('gateway', 'server', 1.5, '파일 줘'), answer('server', 'gateway', 2.8, '파일'), answer('gateway', 'laptop', 4.3, '잠긴 글')], notes: [{ on: 'gateway', at: 1, until: 2.4, text: '잠금 풀기' }, { on: 'gateway', at: 3.8, text: '다시 잠그기' }],
      cards: [{ title: '구간마다 보이는 것', cols: ['구간', '엿보면'], lines: timeline([[['카페 ~ VPN 서버', '잠긴 글'], 1, 'VPN이 잠금'], [['VPN 서버 ~ 파일 서버', '파일 줘'], 2.5, '안 잠김', '']]) }],
    },
    {
      kind: '개념', short: '터널', title: '편지를 봉투째 다른 봉투에 넣습니다',
      body: ['민지의 컴퓨터는 파일 서버로 가는 패킷을 통째로 잠근 뒤, <strong>VPN 서버 주소를 적은 새 패킷</strong>에 넣습니다. 이렇게 겉을 한 겹 더 싸는 일이 <strong>캡슐화</strong>입니다.', '인터넷의 라우터(패킷을 다음 길로 넘겨 주는 장비)는 겉에 적힌 주소만 보고 VPN 서버까지 나릅니다. VPN 서버가 겉을 벗기면, 파일 서버로 가는 원래 패킷이 나옵니다.'],
      things: {}, trays: [stack('터널 속 패킷', [0, 0], ['내용', '안쪽 주소', '바깥 주소'].map((name, i) => ({ cells: [name], at: 0.3 + i * 0.7, state: i === 2 ? 'checking' : '' })))],
      cards: [{ title: '길에서 보이는 것', cols: ['무엇', '값 (예)'], lines: timeline([[['내용', '파일 주세요'], 0.3, '잠김'], [['안쪽 받는 주소', '10.0.0.20 (파일 서버)'], 1, '잠김'], [['바깥 받는 주소', '203.0.113.5 (VPN 서버)'], 1.7, '보임', 'checking']]) }],
    },
    {
      kind: '개념', short: 'VPN의 한계', title: '터널 끝까지만 가려 줍니다',
      body: ['이번에는 회사 VPN이 아니라 광고에 나오는 VPN 서비스를 켜고 서점 사이트에 접속해 봅니다. 카페 와이파이 쪽에는 내가 VPN 서버와 통신한다는 것만 보이고, 서점에는 VPN 서버의 주소가 보입니다. 하지만 <strong>VPN 회사는</strong> 내가 어느 사이트에 가는지 볼 수 있습니다.', '볼 수 있는 사람이 사라진 것이 아니라 카페에서 VPN 회사로 <strong>옮겨 간 것</strong>입니다. 서점에 로그인하면 서점은 내가 누구인지 압니다. 악성 코드나 가짜 사이트를 막아 주는 것도 아닙니다.'],
      ...WORK, labels: { gateway: 'VPN 회사', server: '서점 서버' }, packets: trip(ROAD, 0, '잠긴 글', '잠긴 화면'),
      cards: [{ title: 'HTTPS로 서점에 갈 때', cols: ['누가', '아는 것'], lines: timeline([[['카페', 'VPN을 쓴다는 것'], 1, '', ''], [['VPN 회사', '내 주소, 서점에 간 것'], 1.4, '', 'checking'], [['서점', 'VPN 주소, 로그인한 나'], 2.2, '', '']]) }],
    },
    {
      kind: '개념', short: 'SSH', title: '열쇠로 서버에 들어갑니다',
      body: ['<strong>SSH</strong>는 멀리 있는 서버에 들어가 명령을 내리는 잠긴 길입니다. 먼저 서버가 자기 열쇠로 진짜임을 보입니다. 처음 접속할 때 이 열쇠의 <strong>지문</strong>(열쇠를 짧게 줄인 값)을 확인해 두면, 나중에 다른 서버가 흉내 낼 때 경고가 뜹니다.', '사람은 비밀번호보다 <strong>열쇠 한 쌍</strong>으로 들어가는 편이 안전합니다. 공개키는 서버에 두고 개인키는 내 컴퓨터에만 둡니다. 들어갈 때는 개인키로만 만들 수 있는 서명을 보내고, 서버는 공개키로 그 서명을 확인합니다. 개인키 자체는 보내지 않습니다.'],
      ...row(...PAIR), packets: [ask(...PAIR, 0, '접속'), answer('server', 'laptop', 1.2, '서버 증명'), ask(...PAIR, 2.8, '내 서명'), answer('server', 'laptop', 4.2, '들어오세요')], notes: [{ on: 'laptop', at: 2.2, until: 3.6, text: '지문 확인' }, { on: 'server', at: 3.8, text: '서명 확인' }],
      cards: [{ title: '열쇠가 있는 곳', cols: ['열쇠', '어디에', '남에게'], lines: still(['공개키', '서버', '줘도 됨'], ['개인키', '내 컴퓨터', '주면 안 됨']) }],
      code: '# 열쇠 한 쌍 만들기\nssh-keygen -t ed25519\n\n# minji 계정으로 서버에 들어가기\nssh minji@203.0.113.10',
    },
    {
      kind: '개념', short: '와이파이 암호', title: '공기 중의 글도 잠급니다',
      body: ['와이파이의 전파는 사방으로 퍼져서 옆자리에서도 받을 수 있습니다. 와이파이를 잠그는 방식인 <strong>WPA2</strong>와 <strong>WPA3</strong>는 내 컴퓨터와 공유기 사이에 오가는 글을 잠급니다. 비밀번호 없는 와이파이는 대개 잠기지 않습니다.', 'WPA2에서는 와이파이 비밀번호를 아는 사람이, 다른 사람이 접속하는 순간을 엿들으면 그 사람의 글을 풀어 읽을 수도 있습니다. WPA3는 이것을 막습니다. 어느 쪽이든 <strong>공유기까지만</strong> 잠그므로, 그 뒤는 HTTPS가 지킵니다.'],
      ...AIR, packets: [ask('laptop', 'router', 0, '잠긴 글'), ask('laptop', 'attacker', 0, '잠긴 글'), ask('router', 'server', 1.6, 'WPA 풀림')], notes: [{ on: 'attacker', at: 1.1, text: '읽을 수 없음' }],
      cards: [{ title: '잠그는 구간', cols: ['방법', '어디까지'], lines: timeline([[['WPA', '공유기까지'], 1], [['HTTPS', '서버까지'], 2.6]]) }],
    },
    {
      kind: '문제', short: '안쪽 믿기', title: '한 대가 뚫리면 옆으로 번집니다',
      body: ['예전에는 “회사 안이면 믿는다”고 여겼습니다. 그래서 방화벽 안쪽의 파일 서버나 인사 서버(직원 정보를 둔 서버)는 누가 요청하는지 잘 따지지 않았습니다.', '직원 컴퓨터 하나가 악성 코드에 걸리면, 공격자는 그 컴퓨터를 발판으로 <strong>옆 서버로 옮겨 다닙니다</strong>. VPN으로 들어온 컴퓨터가 감염돼 있어도 마찬가지입니다.'],
      ...INSIDE, packets: [strike('laptop', 'serverB', 0, '파일 줘'), strike('laptop', 'server', 0.5, '명단 줘'), answer('serverB', 'laptop', 1.4, '파일'), answer('server', 'laptop', 1.9, '명단')], notes: [{ on: 'laptop', at: 3, text: '자료를 빼냄', tone: 'bad' }],
      cards: [{ title: '서버가 물어본 것', cols: ['확인', '결과'], lines: timeline([[['회사 안인가?', '예'], 1, '', ''], [['누구인가, 권한은?', '묻지 않음'], 1.5, '모두 내줌', 'bad']]) }],
    },
    {
      kind: '해결', short: '제로 트러스트', title: '안에 있어도 매번 확인합니다',
      body: ['<strong>제로 트러스트</strong>는 회사 안에서 온 요청이라도 그냥 믿지 않는 방식입니다. 요청마다 누구인지, 어떤 기기인지, 이 자료를 볼 권한이 있는지 확인합니다.', '권한은 일에 필요한 만큼만 줍니다. 이것이 <strong>최소 권한</strong>입니다. 그러면 컴퓨터 하나가 뚫려도 공격자가 갈 수 있는 곳이 적습니다. 제품 하나를 사면 끝나는 것이 아니라, 회사 전체를 조금씩 바꿔 가는 방식입니다.'],
      ...INSIDE, packets: [strike('laptop', 'serverB', 0, '파일 줘'), strike('laptop', 'server', 0.5, '명단 줘'), answer('serverB', 'laptop', 1.4, '거절'), answer('server', 'laptop', 1.9, '거절')], notes: [{ on: 'laptop', at: 3, text: '얻은 것 없음' }],
      cards: [{ title: '서버가 물어본 것', cols: ['확인', '결과'], lines: timeline([[['누구인가?', '민지의 계정'], 1, '맞음', ''], [['기기가 안전한가?', '악성 코드 발견'], 1.3, '거절', 'bad'], [['볼 권한이 있나?', '인사팀만 볼 수 있음'], 1.7, '거절', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '길은 잠그고, 상대는 매번 확인합니다',
      body: ['<dl class="terms"><dt>VPN</dt><dd>인터넷 위에 낸 잠긴 길</dd><dt>캡슐화</dt><dd>패킷을 통째로 다른 패킷에 넣습니다</dd><dt>SSH</dt><dd>멀리 있는 서버에 들어가는 잠긴 길</dd><dt>WPA</dt><dd>내 컴퓨터와 공유기 사이를 잠급니다</dd><dt>제로 트러스트</dt><dd>안쪽에 있어도 매번 확인합니다</dd></dl>', '다음에는 웹을 노리는 공격을 봅니다.'],
      ...WORK, labels: { gateway: 'VPN 서버', server: '파일 서버' }, packets: [ask('laptop', 'gateway', 0, '잠긴 글'), ask('gateway', 'server', 1.2, '파일 줘'), answer('server', 'gateway', 2.4, '파일'), answer('gateway', 'laptop', 3.6, '잠긴 글')],
    },
  ],
};
