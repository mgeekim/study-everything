import { answer, ask } from '../../story.js';
import { fork, row, timeline } from '../kit.js';
import { legend, strike } from './kit.js';

const PAIR = ['browser', 'server'];
const REVIEW = { ...row(...PAIR, 'attacker'), labels: { server: '서점 서버' } };
const read = [strike('attacker', 'server', 0, '나쁜 후기'), ask(...PAIR, 1.3, '책 페이지'), answer('server', 'browser', 2.6, '후기 포함')];
const FORGED = { ...row('file', ...PAIR), labels: { file: '낯선 페이지', server: '서점 서버' } };
const FETCH = { ...row('attacker', 'server', 'serverB'), labels: { server: '서점 서버', serverB: '안쪽 관리 서버' } };
const PHISH = { ...fork('laptop', 'serverB', 'server'), labels: { serverB: '가짜 서점', server: '진짜 서점' } };

export const web = {
  id: 'web',
  title: '웹을 노리는 공격',
  summary: 'XSS와 CSP, CSRF, SSRF, 피싱과 패스키',
  legend,
  steps: [
    {
      kind: '문제', short: 'XSS', title: '후기에 적힌 코드가 실행됩니다',
      body: ['공격자가 책 후기에 글 대신 <code>&lt;script&gt;</code>로 시작하는 <strong>코드</strong>를 적습니다. 서점이 이것을 그대로 페이지에 넣으면, 민지의 브라우저는 서점이 만든 코드인 줄 알고 실행합니다.', '이것이 <strong>XSS</strong>입니다. 그 코드는 서점 페이지 안에서 돌기 때문에 민지가 할 수 있는 일을 민지 이름으로 합니다. 그림에서는 민지의 이메일을 공격자의 것으로 바꿉니다. 로그인했다는 표시인 쿠키를 코드가 읽지 못하게 막아도(<code>HttpOnly</code>), 코드가 민지의 브라우저에서 요청을 보내는 것은 막지 못합니다.'],
      ...REVIEW, packets: [...read, strike(...PAIR, 4.4, '메일 바꿔')], notes: [{ on: 'browser', at: 3.7, text: '코드 실행', tone: 'bad' }],
      cards: [{ title: '민지의 계정', cols: ['항목', '값'], lines: [{ cells: ['이름', '민지'] }, { cells: ['이메일', '민지의 것'], then: [{ at: 5.4, state: 'bad', cells: ['이메일', '공격자의 것'], note: '바뀜' }] }] }],
    },
    {
      kind: '해결', short: '이스케이프', title: '코드가 아니라 글자로 보여 줍니다',
      body: ['페이지에 넣기 전에 <code>&lt;</code>를 <code>&amp;lt;</code>처럼 바꾸면, 브라우저는 태그의 시작이 아니라 <strong>글자</strong>로 보여 줍니다. 이것이 <strong>이스케이프</strong>입니다.', 'React 같은 도구는 글을 넣을 때 저절로 이렇게 합니다. 하지만 HTML을 그대로 넣는 기능을 쓰면 다시 뚫립니다. 굵은 글씨처럼 꾸민 글을 꼭 받아야 한다면, 허락한 태그만 남기는 검증된 라이브러리를 씁니다.'],
      ...REVIEW, packets: read, notes: [{ on: 'browser', at: 3.7, text: '글자로 보임' }],
      cards: [{ title: '후기 한 줄의 모습', cols: ['어디서', '글'], lines: timeline([[['공격자가 쓴 것', '<script>'], 1, '', ''], [['서버가 보낸 것', '&lt;script&gt;'], 2.6, '바꿈'], [['화면에 보이는 것', '<script>'], 3.7, '실행 안 됨']]) }],
    },
    {
      kind: '개념', short: 'CSP', title: '실행해도 되는 코드를 정해 둡니다',
      body: ['이스케이프를 한 군데라도 빠뜨리면 뚫립니다. 그래서 한 겹을 더 둡니다. 서버가 <code>Content-Security-Policy</code> 헤더로 <strong>어디서 온 코드만 실행할지</strong> 적으면, 브라우저가 나머지를 막습니다. 이것이 <strong>CSP</strong>입니다.', '<code>\'self\'</code>는 이 페이지와 같은 주소(출처)에서 온 코드 파일만 실행하라는 뜻입니다. 후기 속에 끼어든 코드는 따로 받아 온 파일이 아니라 페이지에 바로 적힌 것이어서 실행되지 않습니다. 이스케이프를 대신하는 것이 아니라 놓쳤을 때를 위한 안전망입니다.'],
      ...row(...PAIR), labels: { server: '서점 서버' }, packets: [ask(...PAIR, 0, '책 페이지'), answer('server', 'browser', 1.3, '페이지, CSP')],
      code: "Content-Security-Policy:\n  script-src 'self'",
      cards: [{ title: '브라우저의 판단', cols: ['코드', '실행'], lines: timeline([[['서점의 app.js', '함'], 2.5], [['후기 속 <script>', '안 함'], 3, '막음', 'bad'], [['다른 곳의 파일', '안 함'], 3.5, '막음', 'bad']]) }],
    },
    {
      kind: '문제', short: 'CSRF', title: '낯선 페이지가 내 이름으로 부탁합니다',
      body: ['민지는 서점에 로그인해 두었습니다. 이때 낯선 페이지를 열면, 그 페이지가 서점의 “배송지 바꾸기” 폼(적은 값을 서버로 보내는 양식)을 민지의 브라우저가 <strong>몰래 보내게</strong> 할 수 있습니다. 이것이 <strong>CSRF</strong>입니다.', '서점이 쿠키에 “다른 사이트가 시킨 요청에는 붙이지 말 것”이라고 적어 두지 않으면, 브라우저에 따라 민지의 로그인 쿠키가 함께 갑니다. 그러면 서점은 민지가 보낸 요청으로 압니다. 낯선 페이지는 답을 읽지 못하지만 <strong>배송지는 이미 바뀌었습니다</strong>.'],
      ...FORGED, packets: [strike('file', 'browser', 0, '폼 보내기'), ask(...PAIR, 1.2, '폼과 쿠키'), answer('server', 'browser', 2.6, '바꿈')],
      cards: [{ title: '민지의 배송지', cols: ['', '값'], lines: [{ cells: ['배송지', '민지의 집'], then: [{ at: 2.3, state: 'bad', cells: ['배송지', '공격자의 집'], note: '바뀜' }] }] }],
    },
    {
      kind: '해결', short: 'CSRF 토큰', title: '서점 페이지에서 왔는지 확인합니다',
      body: ['쿠키에 <code>SameSite=Lax</code>를 적으면, 다른 사이트가 보낸 폼에는 쿠키가 <strong>붙지 않습니다</strong>. 서점은 누구의 부탁인지 몰라 거절합니다.', '한 겹을 더 둡니다. 서점은 자기 페이지의 폼에 <strong>CSRF 토큰</strong>이라는 맞히기 어려운 값을 숨겨 두고, 폼이 올 때 이 값도 함께 왔는지 봅니다. 낯선 페이지는 이 값을 읽지 못합니다. 배송지 변경처럼 무언가를 바꾸는 일은 GET(링크를 누를 때 쓰는 요청 방식)으로 받지 않아야 합니다. 다른 사이트의 링크를 눌러 들어올 때는 <code>Lax</code> 쿠키도 함께 가기 때문입니다.'],
      ...FORGED, packets: [strike('file', 'browser', 0, '폼 보내기'), ask(...PAIR, 1.2, '쿠키 없는 폼'), answer('server', 'browser', 2.6, '거절')],
      cards: [{ title: '서버가 확인한 것', cols: ['확인', '결과'], lines: timeline([[['로그인 쿠키', '없음'], 2.2, '거절', 'bad'], [['CSRF 토큰', '없음'], 2.5, '거절', 'bad'], [['배송지', '민지의 집'], 2.6, '그대로']]) }],
    },
    {
      kind: '문제', short: 'SSRF', title: '서버를 시켜 안쪽을 엿봅니다',
      body: ['서점에 “표지 그림 주소를 넣으면 서버가 가져와 주는” 기능이 있습니다. 공격자가 그림 주소 대신 <strong>회사 안쪽 관리 서버의 주소</strong>를 넣습니다.', '방화벽은 공격자를 막지만, 서점 서버는 이미 안쪽에 있습니다. 그래서 서점 서버가 관리 서버의 비밀 설정을 대신 읽어 와 공격자에게 건네줍니다. 이렇게 서버가 엉뚱한 곳에 요청하게 만드는 공격이 <strong>SSRF</strong>입니다.'],
      ...FETCH, packets: [strike('attacker', 'server', 0, '그림 가져와'), ask('server', 'serverB', 1.3, '그림 줘'), answer('serverB', 'server', 2.6, '비밀 설정'), answer('server', 'attacker', 3.9, '비밀 설정')], notes: [{ on: 'attacker', at: 5, text: '설정을 얻음', tone: 'bad' }],
      cards: [{ title: '받은 그림 주소', cols: ['주소', '실제로는'], lines: timeline([[['http://10.0.0.7/admin', '안쪽 서버'], 1, '그냥 믿음', 'bad']]) }],
    },
    {
      kind: '해결', short: '주소 확인', title: '가져올 수 있는 곳을 정합니다',
      body: ['될 수 있으면 <strong>허락한 곳의 목록</strong>을 두고 거기서만 가져옵니다. 아무 주소나 받아야 한다면, 이름을 IP로 바꾼 뒤 안쪽 주소인지 확인하고 <strong>확인한 그 IP로</strong> 연결합니다. 확인한 뒤에 이름이 가리키는 IP가 안쪽 주소로 바뀔 수도 있기 때문입니다. 다른 주소로 가라는 답을 받으면 그 주소도 똑같이 확인합니다.', '앞에서 본, 방화벽의 나가는 규칙도 도움이 됩니다. 그림을 가져오는 서버가 관리 서버에 닿을 까닭이 없다면 방화벽에서 막아 둡니다.'],
      ...FETCH, packets: [strike('attacker', 'server', 0, '그림 가져와'), answer('server', 'attacker', 2.2, '거절')], notes: [{ on: 'server', at: 1.1, text: '주소 확인' }],
      cards: [{ title: '받은 그림 주소', cols: ['주소', '실제로는'], lines: timeline([[['http://10.0.0.7/admin', '안쪽 서버'], 1.6, '막음', 'bad']]) }],
    },
    {
      kind: '문제', short: '피싱', title: '기술이 아니라 사람을 속입니다',
      body: ['“주문에 문제가 생겼습니다”라는 문자의 링크를 누르니 서점과 똑같은 화면이 나옵니다. 주소는 <code>shop-login.example</code>입니다. 이렇게 가짜로 비밀번호를 얻어 내는 일이 <strong>피싱</strong>입니다.', '주소창의 자물쇠 표시는 글이 잠긴다는 뜻일 뿐, 진짜 서점이라는 뜻이 아닙니다. 가짜 서점도 <strong>자기 이름의</strong> 인증서는 받을 수 있습니다. 문자로 받은 인증 번호도 안심할 수 없습니다. 가짜 화면에 넣으면 공격자가 곧바로 진짜 서점에 넣습니다.'],
      ...PHISH, links: [['laptop', 'serverB'], ['serverB', 'server']], things: { laptop: [0, 0], serverB: [0, -290], server: [0, -580] },
      packets: [ask('laptop', 'serverB', 0, '비밀번호'), strike('serverB', 'server', 1.3, '비밀번호'), answer('server', 'serverB', 2.6, '로그인됨')], notes: [{ on: 'serverB', at: 3.7, text: '민지인 척', tone: 'bad' }],
      cards: [{ title: '가짜 화면에 넣은 것', cols: ['넣은 것', '공격자가'], lines: timeline([[['비밀번호', '그대로 씀'], 2.3, '뚫림', 'bad'], [['문자 인증 번호', '바로 씀'], 2.8, '뚫림', 'bad']]) }],
    },
    {
      kind: '해결', short: '패스키', title: '열쇠가 진짜 주소에만 답합니다',
      body: ['<strong>패스키</strong>는 비밀번호 대신 쓰는 열쇠 한 쌍입니다. 만들 때 어느 사이트의 열쇠인지 함께 저장되고, 서점에는 공개키만 줍니다. 로그인할 때는 기기가 지문이나 화면 잠금으로 나를 확인한 뒤, 서점에 주지 않은 개인키로 서명해 보냅니다.', '이름이 다른 가짜 서점에서는 브라우저가 이 열쇠를 <strong>쓰지 않습니다</strong>. 내가 속아도 넘겨줄 것이 없습니다. 비밀번호를 쓴다면 사이트마다 다르게 하고, 주소까지 맞춰 보는 비밀번호 관리자에 맡깁니다.'],
      ...PHISH, packets: [ask('laptop', 'serverB', 0, '로그인'), strike('serverB', 'laptop', 1.2, '서명해 줘'), ask('laptop', 'server', 3, '로그인'), answer('server', 'laptop', 4.2, '서명해 줘'), ask('laptop', 'server', 5.4, '서명')], notes: [{ on: 'laptop', at: 2.3, until: 3.6, text: '맞는 열쇠 없음' }, { on: 'server', at: 6.4, text: '로그인됨' }],
      cards: [{ title: '내 기기가 찾은 패스키', cols: ['사이트', '패스키'], lines: timeline([[['shop-login.example', '없음'], 2.2, '서명 안 함', 'passed'], [['shop.example', '있음'], 5.2, '서명함']]) }],
    },
    {
      kind: '요약', short: '정리', title: '들어온 값도, 보낸 곳도 확인합니다',
      body: ['<dl class="terms"><dt>XSS</dt><dd>남의 글이 코드로 실행됩니다. 이스케이프로 막습니다</dd><dt>CSRF</dt><dd>낯선 페이지가 내 이름으로 몰래 요청합니다. 토큰으로 막습니다</dd><dt>SSRF</dt><dd>서버를 시켜 회사 안쪽을 엿봅니다. 가져올 곳을 정해 막습니다</dd><dt>피싱</dt><dd>사람을 속입니다. 패스키가 막아 줍니다</dd></dl>', '다음에는 한꺼번에 몰려오는 공격을 버티는 방법을 봅니다.'],
      ...REVIEW, packets: read, notes: [{ on: 'browser', at: 3.7, text: '글자로 보임' }],
    },
  ],
};
