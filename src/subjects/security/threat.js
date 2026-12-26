import { answer, ask } from '../../story.js';
import { along, fork, row, timeline, trip } from '../kit.js';
import { legend, MIDDLE, strike } from './kit.js';

const LINE = ['laptop', 'attacker', 'server'];
const CAFE = { ...MIDDLE, labels: { server: '공유기' } };
const SHOP = { ...MIDDLE, labels: { server: '서점 서버' } };
const FAKE = { ...fork('laptop', 'dns', 'serverB'), labels: { dns: '카페 DNS 서버', serverB: '가짜 서점' } };
const lied = [ask('laptop', 'dns', 0, '서점?'), strike('dns', 'laptop', 1.2, '거짓 주소')];

export const threat = {
  id: 'threat',
  title: '길목에서 벌어지는 일',
  summary: '지킬 것 셋, 취약점, 엿듣기, ARP와 DNS 스푸핑, 인증서 확인, HSTS',
  legend,
  steps: [
    {
      kind: '개념', short: '지킬 것', title: '보안은 세 가지를 지키는 일입니다',
      body: ['내가 서점에 주문을 보냅니다. 남이 주문을 읽지 못하는 것이 <strong>기밀성</strong>, 중간에서 몰래 바꾸지 못하는 것이 <strong>무결성</strong>, 필요할 때 서점을 쓸 수 있는 것이 <strong>가용성</strong>입니다.', '앞으로 볼 공격은 모두 이 셋 가운데 하나 이상을 깨뜨립니다. 새 공격을 만나면 “무엇을 깨뜨리나?”부터 물어보면 됩니다.'],
      ...row('laptop', 'server'), packets: trip(['laptop', 'server'], 0, '주문', '완료'),
      cards: [{ title: '깨지면 생기는 일', cols: ['지킬 것', '깨지면'], lines: timeline([[['기밀성', '남이 주문을 읽는다'], 1], [['무결성', '배송지가 바뀐다'], 1.6], [['가용성', '서점이 열리지 않는다'], 2.2]]) }],
    },
    {
      kind: '개념', short: '취약점', title: '공격은 약한 곳을 찾아 들어옵니다',
      body: ['잠그지 않은 창문처럼 공격에 쓰일 수 있는 약한 곳이 <strong>취약점</strong>입니다. 오래된 프로그램, 쉬운 비밀번호, 잘못된 설정이 흔한 예입니다.', '밖에서 건드릴 수 있는 곳을 모두 합쳐 <strong>공격 표면</strong>이라고 합니다. 안 쓰는 기능을 끄면 표면이 줄고, 업데이트하면 알려진 취약점이 막힙니다. 하나가 뚫려도 다음 것이 막도록 여러 겹을 둡니다.'],
      ...row('attacker', 'server'), labels: { server: '서점 서버' }, packets: [strike('attacker', 'server', 0, '찔러 보기')],
      cards: [{ title: '서점 서버의 공격 표면 (예)', cols: ['밖에서 닿는 곳', '줄이는 법'], lines: timeline([[['오래된 프로그램', '업데이트'], 1], [['관리자 화면', '밖에서 못 열게'], 1.5], [['안 쓰는 기능', '끄기'], 2]]) }],
    },
    {
      kind: '문제', short: 'ARP 스푸핑', title: '공격자가 공유기인 척합니다',
      body: ['같은 네트워크 안에서 기기는 IP 주소의 주인을 “이 주소 누구예요?”라고 물어 찾습니다. 이 약속이 <strong>ARP</strong>인데, 답한 쪽이 진짜 주인인지는 확인하지 않습니다.', '같은 와이파이의 공격자가 “내가 공유기야”라고 거짓으로 알리면, 내 컴퓨터는 바깥으로 가는 글을 공격자에게 건넵니다. 이렇게 신분을 속이는 일이 <strong>스푸핑</strong>입니다. 공격자가 다시 공유기로 넘겨주면 나는 눈치채기 어렵습니다.', '무선에서는 실제로 와이파이 장비가 이 글들을 전해 주지만, 그림에서는 줄였습니다.'],
      ...CAFE, packets: [strike('attacker', 'laptop', 0, '나 공유기'), ...along(LINE, 1.4, 'pw=1234')], notes: [{ on: 'attacker', at: 2.5, text: '읽을 수 있음', tone: 'bad' }],
      cards: [{ title: '내 컴퓨터가 아는 주소', cols: ['IP', '주인'], lines: [{ cells: ['192.168.0.1', '공유기'], then: [{ at: 1, state: 'bad', cells: ['192.168.0.1', '공격자'], note: '속음' }] }] }],
    },
    {
      kind: '해결', short: '잠긴 글', title: '가로채도 읽지 못하게 합니다',
      body: ['길목을 모두 지킬 수는 없습니다. 그래서 길이 위험하다고 치고 <strong>글을 잠급니다</strong>. HTTPS라면 공격자가 가운데 끼어들어도 잠긴 글만 보이고, 바꾸면 받는 쪽이 알아챕니다.', '그래도 받는 주소와 오간 양은 보이고, 글을 버려서 연결을 끊을 수도 있습니다. 회사의 네트워크 장비는 거짓 ARP 답을 걸러 내기도 합니다.'],
      ...CAFE, packets: [strike('attacker', 'laptop', 0, '나 공유기'), ...along(LINE, 1.4, '잠긴 글')], notes: [{ on: 'attacker', at: 2.5, text: '읽을 수 없음' }],
      cards: [{ title: '공격자가 할 수 있는 일', cols: ['하는 일', 'HTTPS라면'], lines: timeline([[['내용 읽기', '안 됨'], 2.5, '지킴'], [['몰래 바꾸기', '들통남'], 2.9, '지킴'], [['받는 주소 보기', '됨'], 3.3, '남음', 'checking'], [['연결 끊기', '됨'], 3.7, '남음', 'checking']]) }],
    },
    {
      kind: '문제', short: 'DNS 스푸핑', title: '이름은 맞는데 엉뚱한 곳입니다',
      body: ['<code>shop.example</code>의 IP 주소는 DNS 서버에 물어 찾습니다. 와이파이에 연결하면 보통 그곳의 공유기가 어느 DNS 서버를 쓸지 알려 줍니다.', '그 DNS 서버를 공격자가 다루면 <strong>거짓 주소</strong>를 답할 수 있습니다. 주소창에는 바른 이름을 쳤는데도 가짜 서점으로 갑니다. 이것이 <strong>DNS 스푸핑</strong>입니다.'],
      ...FAKE, packets: [...lied, ask('laptop', 'serverB', 2.6, 'pw=1234')], notes: [{ on: 'serverB', at: 3.6, text: '비밀번호 얻음', tone: 'bad' }],
      cards: [{ title: 'shop.example의 주소', cols: ['', 'IP'], lines: [{ cells: ['진짜', '203.0.113.10'] }, { cells: ['받은 답', '203.0.113.66'], at: 2.2, state: 'bad', note: '거짓' }] }],
    },
    {
      kind: '해결', short: '인증서 확인', title: '가짜는 신분증을 내밀지 못합니다',
      body: ['HTTPS로 연결하면 브라우저가 <strong>인증서</strong>를 확인합니다. 믿을 만한 기관이 서명했고, 이름이 <code>shop.example</code>이고, 상대가 그 짝인 비밀 열쇠를 가졌는지 봅니다. 가짜 서점은 셋을 모두 채울 수 없어, 비밀번호를 보내기 전에 연결이 멈춥니다.', '그러니 브라우저의 <strong>인증서 경고를 무시하고 넘어가면 안 됩니다</strong>. DNS 쪽에는 답에 서명하는 DNSSEC와, 묻는 길을 잠그는 DoH도 있습니다.'],
      ...FAKE, packets: [...lied, ask('laptop', 'serverB', 2.6, '누구세요?'), strike('serverB', 'laptop', 3.8, '인증서?')], notes: [{ on: 'laptop', at: 4.9, text: '연결 멈춤' }],
      cards: [{ title: '가짜 서점이 내밀 수 있는 것', cols: ['인증서', '들통나는 까닭'], lines: timeline([[['직접 만든 것', '믿는 기관이 없음'], 4.9, '거절', 'bad'], [['자기 사이트의 것', '이름이 다름'], 5.3, '거절', 'bad'], [['서점 것을 복사', '비밀 열쇠가 없음'], 5.7, '거절', 'bad']]) }],
    },
    {
      kind: '문제', short: '잠금 벗기기', title: '첫 요청이 잠기지 않으면 속습니다',
      body: ['<code>http://</code>로 적힌 옛 링크를 누르면 첫 요청은 <strong>잠기지 않은 채</strong> 나갑니다. 보통은 서점이 “HTTPS로 다시 오세요”라고 답해 옮겨 갑니다.', '가운데 공격자가 있으면 그 답을 숨깁니다. 서점과는 HTTPS로, 나와는 HTTP로 이야기하면서 내용을 모두 읽습니다. 인증서 경고도 뜨지 않습니다. 내 쪽은 HTTPS를 시작한 적이 없기 때문입니다.'],
      ...SHOP, packets: trip(LINE, 0, '로그인', '화면').map((p, i) => ({ ...p, tag: [0, 3].includes(i) ? 'HTTP' : 'HTTPS' })), notes: [{ on: 'attacker', at: 1.1, text: '읽을 수 있음', tone: 'bad' }],
      cards: [{ title: '구간마다 다른 길', cols: ['구간', '길'], lines: timeline([[['나와 공격자', 'HTTP'], 1, '열림', 'bad'], [['공격자와 서점', 'HTTPS'], 2.2, '잠김']]) }],
    },
    {
      kind: '해결', short: 'HSTS', title: '다음부터는 HTTPS로만 갑니다',
      body: ['서점이 HTTPS 답에 <code>Strict-Transport-Security</code> 헤더를 적으면, 브라우저는 정한 기간 동안 <code>http://</code> 링크를 눌러도 <strong>보내기 전에 스스로 HTTPS로 바꿉니다</strong>. 이것이 <strong>HSTS</strong>입니다. 잠기지 않은 첫 요청이 없으니 벗길 것도 없습니다.', '다만 서점에 처음 가는 브라우저는 아직 이 약속을 모릅니다. 그래서 큰 사이트들은 브라우저에 미리 담긴 목록에 이름을 올려 둡니다.'],
      ...SHOP, packets: trip(LINE, 0.6, 'HTTPS', 'HTTPS'), notes: [{ on: 'laptop', at: 0.1, until: 1.6, text: 'HTTPS로 바꿈' }, { on: 'attacker', at: 1.7, text: '읽을 수 없음' }],
      code: 'Strict-Transport-Security:\n  max-age=31536000; includeSubDomains',
      cards: [{ title: '적은 값의 뜻', cols: ['값', '뜻'], lines: timeline([[['max-age', '1년 동안 기억'], 5.4], [['includeSubDomains', '아래 이름도 함께'], 5.8]]) }],
    },
    {
      kind: '요약', short: '정리', title: '길은 믿지 말고 상대를 확인합니다',
      body: ['<dl class="terms"><dt>기밀성, 무결성, 가용성</dt><dd>읽히지 않고, 바뀌지 않고, 쓸 수 있게</dd><dt>취약점</dt><dd>공격에 쓰일 수 있는 약한 곳</dd><dt>스푸핑</dt><dd>공유기나 DNS 답을 가짜로 꾸며 속입니다</dd><dt>인증서 확인</dt><dd>엉뚱한 곳으로 가도 가짜를 알아챕니다</dd><dt>HSTS</dt><dd>처음부터 HTTPS로만 가게 합니다</dd></dl>', '길에서는 이렇게 지킵니다. 다음에는 서버로 들어오는 문을 지킵니다.'],
      ...SHOP, packets: trip(LINE, 0, '잠긴 글', '잠긴 글'), notes: [{ on: 'attacker', at: 1.1, text: '읽을 수 없음' }],
    },
  ],
};
