import { answer, ask } from '../../story.js';
import { along, row, still, timeline, trip } from '../kit.js';
import { legend } from './kit.js';

const PAIR = ['browser', 'server'];
const TWO = { ...row(...PAIR), labels: { server: '날씨 서버' } };
// 페이지의 코드는 브라우저를 거쳐서만 서버와 이야기한다
const PAGE = { ...row('file', ...PAIR), labels: { file: '서점 페이지 코드', server: '날씨 서버' } };
const ALL = ['file', ...PAIR];

export const origin = {
  id: 'origin',
  title: '출처와 CORS',
  summary: '동일 출처 정책, 허락 헤더, 사전 요청, 쿠키와 함께 보내기, 고치는 곳',
  legend,
  steps: [
    {
      kind: '개념', short: '출처', title: '약속, 이름, 포트가 모두 같아야 합니다',
      body: ['<strong>출처</strong>(origin)는 URL의 약속(<code>https</code>), 이름, 포트를 묶은 것입니다. 셋 가운데 하나라도 다르면 다른 출처입니다. 뒤의 경로는 상관없습니다.', '<strong>사이트</strong>(site)와는 다른 말입니다. 사이트는 더 넓은 묶음이라, <code>shop.example</code>과 <code>api.shop.example</code>은 출처는 달라도 같은 사이트입니다. 앞에서 본 <code>SameSite</code>는 사이트를, 이제 볼 CORS는 출처를 따집니다.'],
      things: {}, trays: [{ label: '출처', at: [0, 0], lines: ['약속', '이름', '포트'].map((name, i) => ({ cells: [name], at: 0.4 + i * 0.5, state: 'new' })) }],
      cards: [{ title: 'https://shop.example과 견주면', cols: ['주소', '출처'], lines: timeline([[['https://shop.example/books', '같음'], 2], [['http://shop.example', '다름'], 2.5, '약속', 'bad'], [['https://api.shop.example', '다름'], 3, '이름', 'bad'], [['https://shop.example:8443', '다름'], 3.5, '포트', 'bad']]) }],
    },
    {
      kind: '문제', short: '몰래 읽기', title: '낯선 페이지가 내 주문을 읽으려 합니다',
      body: ['전에 서점에 로그인해서 브라우저에 <strong>로그인 쿠키</strong>가 남아 있습니다. 서점 페이지를 닫아도 쿠키는 남습니다. 이때 낯선 페이지를 열면, 그 안의 코드가 내 브라우저를 시켜 서점 서버에 “주문 목록 주세요”라고 부탁할 수 있습니다.', '이 부탁에 내 쿠키가 함께 가면, 서점은 내가 부탁한 줄 알고 주문 목록을 줍니다. 낯선 코드가 이것을 읽으면 내 정보가 새어 나갑니다.', '그래서 브라우저는 답을 받아도 그 코드에 <strong>넘겨주지 않습니다</strong>. 다른 출처에서 온 답은 코드가 읽지 못한다는 이 규칙이 <strong>동일 출처 정책</strong>입니다.'],
      ...row('file', ...PAIR), labels: { file: '낯선 페이지 코드', browser: '내 브라우저', server: '서점 서버' },
      packets: [ask('file', 'browser', 0, '주문 목록?'), ask(...PAIR, 1.2, '내 쿠키와 함께'), answer('server', 'browser', 2.6, '내 주문 목록'), answer('browser', 'file', 4, '오류')],
      notes: [{ on: 'browser', at: 3.6, text: '넘겨주지 않음', tone: 'bad' }],
      cards: [{ title: '내 주문 목록은 어디까지 갔나', cols: ['어디', '주문 목록'], lines: timeline([[['내 브라우저', '받음'], 3.6, '', ''], [['낯선 페이지 코드', '못 읽음'], 5, '지켜 냄']]) }],
    },
    {
      kind: '문제', short: '막힌 부탁', title: '착한 페이지도 똑같이 막힙니다',
      body: ['서점 페이지에 날씨를 보여 주려고 다른 출처의 날씨 서버를 불렀더니 <strong>CORS 오류</strong>가 납니다. 다른 출처의 답을 읽지 못했다는 오류입니다. 브라우저는 착한 페이지인지 알 수 없어, 날씨 서버의 허락이 없으면 모두 막습니다.', '서버가 거절한 것이 아닙니다. 이 요청은 서버까지 가서 <strong>처리됐고</strong> 답도 왔습니다. 코드가 읽지 못할 뿐입니다. 그래서 서버 기록에는 성공(200)으로 남기도 합니다.'],
      ...PAGE, packets: [...along(ALL, 0, '날씨?'), answer('server', 'browser', 2.6, '맑음'), answer('browser', 'file', 3.8, '오류')],
      notes: [{ on: 'browser', at: 3.6, text: '허락이 없음', tone: 'bad' }],
      cards: [{ title: '같은 요청, 다른 모습', cols: ['보는 곳', '결과'], lines: timeline([[['날씨 서버의 기록', '200 성공'], 2.4], [['서점 페이지 코드', 'CORS 오류'], 4.8, '', 'bad']]) }],
    },
    {
      kind: '해결', short: 'CORS', title: '서버가 읽어도 되는 출처를 적습니다',
      body: ['브라우저는 요청에 <code>Origin</code> 헤더로 어느 출처의 페이지인지 적습니다. 서버가 답에 <code>Access-Control-Allow-Origin</code>으로 <strong>그 출처를 적으면</strong> 브라우저가 코드에 답을 넘깁니다. 이 약속이 <strong>CORS</strong>입니다.', '누구나 읽어도 되는 답이면 출처 대신 <code>*</code>를 적습니다. 출처는 하나만 적을 수 있습니다. 여러 곳을 허락하려면, 서버가 허락할 출처의 목록을 갖고 있다가 요청한 출처가 거기 있을 때 그 출처를 적습니다. 이때는 요청한 출처에 따라 답이 다르다고 캐시에 알리는 <code>Vary: Origin</code>도 붙입니다.'],
      ...PAGE, packets: trip(ALL, 0, '날씨?', '맑음'), notes: [{ on: 'browser', at: 3.5, text: '허락 확인' }],
      code: '# 요청\nOrigin: https://shop.example\n\n# 응답\nAccess-Control-Allow-Origin:\n  https://shop.example',
    },
    {
      kind: '개념', short: '사전 요청', title: '위험할 수 있으면 먼저 물어봅니다',
      body: ['코드가 답을 읽는 것만 막으면, 메모 지우기 같은 요청은 서버에서 이미 처리된 뒤입니다. 그래서 브라우저는 이런 요청을 보내기 전에 <code>OPTIONS</code>라는 메서드로 “보내도 되나요?”라고 묻습니다. 이것이 <strong>사전 요청</strong>(preflight)입니다.', '허락하는 답이 없으면 <strong>진짜 요청은 보내지 않습니다</strong>. 코드가 아니라 브라우저가 알아서 묻습니다. 서버가 답에 <code>Access-Control-Max-Age</code>로 시간을 적으면 그동안은 다시 묻지 않습니다.'],
      ...TWO, labels: { server: '메모 서버' }, packets: [ask(...PAIR, 0, '지워도 되나요?'), answer('server', 'browser', 1.2, '허락'), ask(...PAIR, 2.8, 'DELETE'), answer('server', 'browser', 4, '지움')],
      code: '# 사전 요청\nOPTIONS /notes/7\nOrigin: https://shop.example\nAccess-Control-Request-Method: DELETE\n\n# 허락\nAccess-Control-Allow-Origin:\n  https://shop.example\nAccess-Control-Allow-Methods: DELETE',
    },
    {
      kind: '개념', short: '묻는 요청', title: 'JSON을 보내면 대개 먼저 묻습니다',
      body: ['옛날부터 폼(입력 칸을 채워 보내는 양식)이나 그림 태그로도 보낼 수 있던 단순한 요청은 <strong>묻지 않고</strong> 바로 보냅니다. GET, 헤더만 받아 보는 HEAD, 폼 형식의 POST가 그렇습니다. 단, 특별한 헤더가 없어야 합니다.', '<code>PUT</code>, <code>DELETE</code>, 본문이 JSON이라고 적은 요청, <code>Authorization</code> 헤더를 단 요청은 먼저 묻습니다. 묻지 않는 POST는 코드가 <strong>답을 못 읽어도 서버에서 처리는 될 수 있으니</strong>, 원치 않는 요청은 서버가 따로 막아야 합니다.'],
      ...TWO, packets: [ask(...PAIR, 0, 'GET'), answer('server', 'browser', 1.2, '답'), ask(...PAIR, 2.6, 'OPTIONS'), answer('server', 'browser', 3.8, '허락'), ask(...PAIR, 5, 'JSON POST'), answer('server', 'browser', 6.2, '답')],
      cards: [{ title: '사전 요청을 하나요?', cols: ['요청', '먼저 묻기'], lines: timeline([[['GET, 특별한 헤더 없음', '아니요'], 1, '바로 보냄', ''], [['폼 형식의 POST', '아니요'], 1.6, '바로 보냄', ''], [['JSON을 담은 POST', '예'], 3.6, '', 'checking'], [['PUT, DELETE', '예'], 4.2, '', 'checking'], [['Authorization 헤더', '예'], 4.8, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '쿠키와 함께', title: '쿠키를 쓰려면 양쪽이 동의합니다',
      body: ['페이지의 코드는 <code>fetch</code>라는 함수로 요청을 보냅니다. 다른 출처로 보낼 때는 쿠키가 저절로 붙지 않습니다. 코드에 <code>credentials: \'include\'</code>라고 적어야 붙고, 서버가 <code>Access-Control-Allow-Credentials: true</code>로 답해야 코드가 <strong>답을 읽습니다</strong>. 이때 서버는 허락할 출처를 <code>*</code>로 적을 수 없고 <strong>정확히 적어야</strong> 합니다.', 'CORS와 별개로 쿠키의 <code>SameSite</code>도 지켜집니다. 그림의 두 주소는 같은 사이트라 <code>SameSite=Lax</code> 쿠키도 함께 갑니다. 다른 사이트라면 <code>SameSite=None; Secure</code>여야 하고, 그래도 브라우저가 막을 수 있습니다.'],
      ...row('file', ...PAIR), labels: { file: 'shop.example', server: 'api.shop.example' }, packets: [ask('file', 'browser', 0, '내 주문?'), ask(...PAIR, 1.2, '쿠키와 함께'), answer('server', 'browser', 2.6, '민지의 주문'), answer('browser', 'file', 3.8, '민지의 주문')],
      cards: [{ title: '서버가 허락한 출처', cols: ['적은 값', '쿠키와 함께라면'], lines: timeline([[['https://shop.example', '읽음'], 3.6], [['*', '못 읽음'], 4.2, '', 'bad']]) }],
      code: 'fetch(url, { credentials: \'include\' })\n\n# 응답\nAccess-Control-Allow-Origin:\n  https://shop.example\nAccess-Control-Allow-Credentials: true',
    },
    {
      kind: '개념', short: '막지 않는 것', title: 'CORS는 서버를 지키는 벽이 아닙니다',
      body: ['CORS는 <strong>브라우저 안의 코드</strong>에만 적용됩니다. 앱이나 서버, 명령어로 요청을 보내는 프로그램인 <code>curl</code>이 보낸 요청은 막지 않습니다. 요청한 사람이 누구인지, 그 일을 해도 되는지는 서버가 늘 따로 확인해야 합니다.', '다른 웹사이트의 <strong>서버가 대신 읽어</strong> 전해 주는 것도 막지 않습니다. 내 브라우저를 거치지 않기 때문입니다. 대신 그 서버에는 내 쿠키가 없어, 보통 누구나 볼 수 있는 <strong>공개 데이터만</strong> 받습니다.', '페이지에 다른 출처의 그림을 띄우거나 링크로 옮겨 가는 것도 대개 막지 않습니다. 화면에 보이기는 해도 <strong>코드가 내용을 읽는 것</strong>은 다른 일입니다.'],
      ...row('laptop', 'server'), labels: { laptop: 'curl', server: '날씨 서버' }, packets: trip(['laptop', 'server'], 0, '날씨?', '맑음'),
      cards: [{ title: '허락 헤더가 없을 때', cols: ['하는 일', '되나요?'], lines: timeline([[['curl로 읽기', '됨'], 2.2], [['다른 서버가 읽기', '됨'], 2.7, '내 쿠키 없이'], [['img로 그림 띄우기', '됨'], 3.2], [['링크로 옮겨 가기', '됨'], 3.7], [['페이지 코드로 답 읽기', '안 됨'], 4.2, '', 'bad']]) }],
    },
    {
      kind: '해결', short: '고치는 곳', title: '페이지가 아니라 서버에서 고칩니다',
      body: ['허락은 답을 주는 서버가 합니다. 남의 서버라 고칠 수 없다면 <strong>내 서버가 대신</strong> 물어보고 전해 줍니다. 페이지는 같은 출처만 부르고, 서버끼리 주고받는 요청에는 CORS가 적용되지 않습니다.', '코드에 <code>mode: \'no-cors\'</code>를 적으면 오류는 사라지지만 <strong>답은 여전히 못 읽습니다</strong>. 서버가 요청에 적힌 출처를 확인하지 않고 그대로 허락하며 쿠키까지 받아 주면, 처음에 막으려던 몰래 읽기를 다시 여는 셈입니다.'],
      ...row(...PAIR, 'serverB'), labels: { browser: '서점 페이지', server: '서점 서버', serverB: '날씨 서버' }, packets: trip(['browser', 'server', 'serverB'], 0, '날씨?', '맑음'),
      cards: [{ title: 'CORS 오류가 났을 때', cols: ['방법', '결과'], lines: still(['날씨 서버에 출처 적기', '읽음'], ['내 서버가 대신 묻기', '읽음'], ["mode: 'no-cors'", '못 읽음']) }],
    },
    {
      kind: '요약', short: '정리', title: '서버가 허락하고, 브라우저가 지킵니다',
      body: ['<dl class="terms"><dt>출처</dt><dd>약속, 이름, 포트의 묶음</dd><dt>동일 출처 정책</dt><dd>코드가 다른 출처의 답을 못 읽게 합니다</dd><dt>CORS</dt><dd>서버가 읽어도 되는 출처를 적습니다</dd><dt>사전 요청</dt><dd>위험할 수 있는 요청은 먼저 묻습니다</dd></dl>', '다음에는 요청과 답이 더 빨리 오가게 하는 방법을 봅니다.'],
      ...PAGE, packets: trip(ALL, 0, '날씨?', '맑음'),
    },
  ],
};
