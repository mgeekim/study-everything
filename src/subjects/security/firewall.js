import { answer, ask } from '../../story.js';
import { along, row, timeline } from '../kit.js';
import { GUARDED, legend, strike } from './kit.js';

const OPEN = { things: { attacker: [0, 0], server: [0, -560] }, links: [['attacker', 'server']] };
const LINE = ['attacker', 'firewall', 'server'];
const HOME = { things: { laptop: [0, 0], firewall: [0, -280], server: [0, -560], attacker: [-290, -280] }, links: [['laptop', 'firewall'], ['firewall', 'server'], ['firewall', 'attacker']], labels: { server: '서점 서버' } };
const ZONES = {
  things: { attacker: [0, 300], firewall: [0, 0], server: [-300, 0], db: [0, -300] },
  links: [['attacker', 'firewall'], ['firewall', 'server'], ['firewall', 'db']],
  labels: { server: '웹 서버' },
  zones: [{ label: 'DMZ', at: [-395, -95, -205, 95] }, { label: '안쪽', at: [-95, -395, 95, -205], side: true }],
};
const WATCH = { things: { attacker: [0, 0], firewall: [0, -280], server: [0, -560], controller: [-290, -280] }, links: [['attacker', 'firewall'], ['firewall', 'server'], ['firewall', 'controller']], labels: { controller: 'IDS' } };

export const firewall = {
  id: 'firewall',
  title: '드나드는 문 지키기',
  summary: '포트 스캔, 방화벽, 기본 거부, 상태 기억, DMZ, WAF, IDS와 IPS',
  legend,
  steps: [
    {
      kind: '문제', short: '열린 포트', title: '열린 문은 누군가 두드려 봅니다',
      body: ['서버의 <strong>포트</strong>는 프로그램마다 하나씩 있는 문입니다. 서점은 443번으로 손님을 받는데, 안에서만 써야 할 데이터베이스(DB)의 5432번도 인터넷에 열려 있습니다. 그림의 <code>:443</code>은 443번 포트로 보냈다는 뜻입니다.', '공격자는 프로그램으로 여러 서버의 포트에 차례로 연결해 보며 열린 곳을 찾습니다. 이것이 <strong>포트 스캔</strong>입니다. 주소를 알린 적이 없어도 인터넷에 놓인 서버는 곧 발견됩니다.'],
      ...OPEN, packets: [strike('attacker', 'server', 0, ':443'), strike('attacker', 'server', 1.3, ':5432')],
      cards: [{ title: '두드려 본 문', cols: ['포트', '쓰임'], lines: timeline([[['443', '손님이 쓰는 웹'], 1, '열림', ''], [['5432', 'DB'], 2.3, '열려서 위험', 'bad']]) }],
    },
    {
      kind: '해결', short: '방화벽', title: '필요한 문만 남기고 막습니다',
      body: ['<strong>방화벽</strong>은 길목에 서서 오가는 패킷(네트워크로 보내는 데이터 조각)을 보고, 정해 둔 규칙에 따라 보내거나 막습니다. 주로 어디서 왔는지, 어디로 가는지, 몇 번 포트인지를 봅니다.', '이제 5432번을 두드려도 DB까지 가지 못합니다. 방화벽은 따로 놓은 장비일 수도, 서버 안의 프로그램이나 클라우드의 설정일 수도 있습니다.'],
      ...GUARDED, packets: [...along(LINE, 0, ':443', 'write'), strike('attacker', 'firewall', 2.6, ':5432')], notes: [{ on: 'firewall', at: 3.6, text: '막음' }],
      cards: [{ title: '두드려 본 문', cols: ['포트', '쓰임'], lines: timeline([[['443', '손님이 쓰는 웹'], 2.2, '지나감', ''], [['5432', 'DB'], 3.6, '막음']]) }],
    },
    {
      kind: '개념', short: '기본 거부', title: '허락한 것 말고는 모두 막습니다',
      body: ['방화벽은 보통 들어온 패킷을 맨 위 규칙부터 하나씩 맞춰 보고 <strong>처음 맞는 규칙</strong>을 따릅니다. 그래서 규칙의 순서가 중요합니다. 카드의 22번은 관리자가 서버에 원격으로 들어갈 때 쓰는 포트입니다.', '맨 아래에는 “나머지는 모두 막음”을 둡니다. 5432번은 위의 두 규칙에 맞지 않아 여기서 막힙니다. 이렇게 마지막에 모두 막는 것이 <strong>기본 거부</strong>입니다. 위험한 것을 하나씩 막으려 하면 빠뜨린 것이 뚫리지만, 필요한 것만 허락하면 빠뜨린 것은 막힙니다.'],
      ...GUARDED, packets: [strike('attacker', 'firewall', 0, ':5432')], notes: [{ on: 'firewall', at: 2.8, text: '막음' }],
      cards: [{ title: '방화벽 규칙', cols: ['어디서', '포트', '처리'], lines: [
        { cells: ['누구나', '443', '허락'], then: [{ at: 1.2, state: 'checking', note: '보는 중' }, { at: 1.8, state: 'passed', note: '다름' }] },
        { cells: ['회사 주소', '22', '허락'], then: [{ at: 1.8, state: 'checking', note: '보는 중' }, { at: 2.4, state: 'passed', note: '다름' }] },
        { cells: ['누구나', '모두', '막음'], then: [{ at: 2.4, state: 'checking', note: '보는 중' }, { at: 2.8, state: 'new', note: '맞음' }] },
      ] }],
    },
    {
      kind: '개념', short: '상태 기억', title: '내가 부탁한 답만 들여보냅니다',
      body: ['들어오는 것을 모두 막으면 내가 부탁한 답도 못 받습니다. 그래서 방화벽은 안에서 나간 연결을 <strong>적어 둡니다</strong>. 적힌 연결의 답이면 들여보내고, 부탁한 적 없는 것은 막습니다.', '이런 방화벽을 <strong>상태 기반 방화벽</strong>(stateful)이라고 합니다. 집의 공유기도 대개 이렇게 해서, 안에서는 자유롭게 나가고 밖에서는 먼저 들어오지 못합니다.'],
      ...HOME, packets: [ask('laptop', 'firewall', 0, '책 목록?'), ask('firewall', 'server', 1.2, '책 목록?'), answer('server', 'firewall', 2.5, '목록'), answer('firewall', 'laptop', 3.7, '목록'), strike('attacker', 'firewall', 4.2, '답인 척')], notes: [{ on: 'firewall', at: 5.2, text: '막음' }],
      cards: [{ title: '방화벽이 적어 둔 연결', cols: ['누구와', '적혀 있나'], lines: timeline([[['나와 서점 서버', '있음'], 1, '답은 통과'], [['나와 공격자', '없음'], 5.2, '막음', 'bad']]) }],
    },
    {
      kind: '개념', short: 'DMZ', title: '손님방과 안방을 나눕니다',
      body: ['웹 서버는 누구나 닿아야 하니 가장 먼저 공격받습니다. 그래서 바깥에 보이는 서버만 따로 모은 구역을 둡니다. 이것이 <strong>DMZ</strong>입니다. 중요한 DB는 안쪽 구역에 둡니다.', '웹 서버가 뚫려도 안쪽으로 가려면 방화벽을 <strong>또 지나야</strong> 합니다. 웹 서버에는 DB의 5432번만 허락했으니, DB 서버에 원격으로 들어가는 22번은 막힙니다. 그래도 5432번은 열려 있으니, 웹 서버가 DB에서 할 수 있는 일도 꼭 필요한 것으로 줄여야 합니다.'],
      ...ZONES, packets: [strike('attacker', 'firewall', 0, ':443'), strike('firewall', 'server', 1.2, ':443'), strike('server', 'firewall', 3.4, 'DB의 :22')], notes: [{ on: 'server', at: 2.3, until: 4.1, text: '뚫림', tone: 'bad' }, { on: 'firewall', at: 4.4, text: '막음' }],
      cards: [{ title: '구역 사이의 규칙', cols: ['길', '포트'], lines: [{ cells: ['바깥 → DMZ', '443'], then: [{ at: 1, state: 'checking', note: '지나감' }] }, { cells: ['DMZ → 안쪽', '5432'] }, { cells: ['나머지', '모두'], then: [{ at: 4.4, state: 'new', note: '막음' }] }] }],
    },
    {
      kind: '개념', short: 'WAF', title: '열린 문으로 온 내용도 살펴봅니다',
      body: ['443번은 손님 때문에 열어 두어야 합니다. 그런데 공격도 같은 문으로 들어옵니다. 주소와 포트만 봐서는 손님과 구별되지 않습니다.', '<strong>WAF</strong>(웹 방화벽)는 HTTP의 <strong>내용</strong>을 읽고 공격처럼 보이는 요청을 막습니다. 카드의 <code>\' OR 1=1</code>은 검색어인 척 DB 명령을 끼워 넣으려는 글입니다. HTTPS로 잠긴 요청은 잠금을 풀 수 있는 자리에 WAF를 두어야 읽을 수 있습니다. WAF도 공격을 놓치거나 손님을 잘못 막을 수 있으니, 앱의 약한 곳을 고치는 일을 대신하지는 못합니다.'],
      ...row('attacker', 'gateway', 'server'), labels: { gateway: 'WAF', server: '서점 서버' }, packets: [strike('attacker', 'gateway', 0, '수상한 요청')], notes: [{ on: 'gateway', at: 1.6, text: '막음' }],
      cards: [{ title: '같은 요청을 다르게 봅니다', cols: ['보는 것', '값', '판단'], lines: timeline([[['포트', '443', '괜찮음'], 1, '방화벽', ''], [['검색어', "' OR 1=1", '수상함'], 1.6, 'WAF', 'bad']]) }],
    },
    {
      kind: '개념', short: 'IDS와 IPS', title: '수상한 움직임을 알아챕니다',
      body: ['<strong>IDS</strong>(침입 탐지)는 오가는 요청의 복사본을 받아 보고, 이미 알려진 공격과 닮았거나 평소와 다르면 사람에게 <strong>알립니다</strong>. 길 옆에 있어서 스스로 막지는 않습니다.', '<strong>IPS</strong>(침입 방지)는 길 가운데에 서서 <strong>바로 막습니다</strong>. 대신 잘못 알아보면 진짜 손님도 막힙니다. 요즘 방화벽에는 이 기능이 함께 든 것이 많습니다.'],
      ...WATCH, packets: [strike('attacker', 'firewall', 0, '수상한 요청'), strike('firewall', 'server', 1.2, '수상한 요청'), strike('firewall', 'controller', 1.2, '복사본')], notes: [{ on: 'controller', at: 2.5, text: '경보!', tone: 'bad' }],
      cards: [{ title: '알리기와 막기', cols: ['', '자리', '하는 일'], lines: timeline([[['IDS', '길 옆', '알린다'], 2.5], [['IPS', '길 가운데', '막는다'], 3]]) }],
    },
    {
      kind: '개념', short: '나가는 문', title: '안에서 나가는 것도 살핍니다',
      body: ['직원이 나쁜 첨부 파일을 열면 악성 코드는 이미 안쪽에 있습니다. 이 코드는 보통 <strong>안에서 밖으로</strong> 먼저 연결해 명령을 받고 자료를 빼냅니다. 들어오는 문만 막아서는 멈추지 못합니다.', '그래서 밖으로 나가는 연결도 필요한 곳으로만 허락합니다. 그래도 악성 코드가 허락한 곳으로 가는 연결처럼 꾸미면 빠져나갈 수 있습니다. 방화벽은 <strong>여러 겹 가운데 한 겹</strong>입니다.'],
      ...row('laptop', 'firewall', 'attacker'), labels: { laptop: '감염된 컴퓨터' }, packets: [strike('laptop', 'firewall', 0.3, '손님 명단')], notes: [{ on: 'firewall', at: 1.4, text: '막음' }],
      cards: [{ title: '나가는 규칙', cols: ['어디로', '처리'], lines: [{ cells: ['업데이트 서버', '허락'], then: [{ at: 1.3, state: 'passed', note: '다름' }] }, { cells: ['나머지', '막고 기록'], then: [{ at: 1.4, state: 'new', note: '맞음' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '필요한 문만 열고, 겹겹이 봅니다',
      body: ['<dl class="terms"><dt>방화벽</dt><dd>주소와 포트를 보고 보내거나 막습니다</dd><dt>기본 거부</dt><dd>허락한 것 말고는 모두 막습니다</dd><dt>DMZ</dt><dd>바깥에 보이는 서버를 따로 둔 구역</dd><dt>WAF</dt><dd>HTTP의 내용을 보고 막습니다</dd><dt>IDS와 IPS</dt><dd>수상한 것을 알리거나 바로 막습니다</dd></dl>', '다음에는 밖에서 일하는 직원에게 안전한 길을 내줍니다.'],
      ...GUARDED, packets: [strike('attacker', 'firewall', 0, ':5432')], notes: [{ on: 'firewall', at: 1, text: '막음' }],
    },
  ],
};
