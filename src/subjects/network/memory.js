import { answer, ask } from '../../story.js';
import { fork, marked, row, still, timeline, trip } from '../kit.js';
import { DIRECT, legend } from './kit.js';

const PAIR = ['laptop', 'server'];
const STORED = row('laptop', 'server', 'db');
const NEAR = fork('laptop', 'cache', 'server');

export const memory = {
  id: 'memory',
  title: '기억하고 다시 쓰기',
  summary: '쿠키, 세션과 토큰, 브라우저 캐시, 출처와 CORS',
  legend,
  steps: [
    {
      kind: '해결', short: '쿠키', title: '번호표를 주고 매번 보여 달라고 합니다',
      body: ['서버가 <code>Set-Cookie</code> 헤더로 작은 값을 주면, 브라우저는 저장했다가 같은 사이트에 보내는 요청마다 <strong>저절로 붙입니다</strong>. 이것이 쿠키입니다.', '덕분에 HTTP는 앞의 대화를 잊어도, 서버는 같은 손님임을 알아봅니다.'],
      ...DIRECT, packets: [ask(...PAIR, 0, '로그인'), answer('server', 'laptop', 1.2, '쿠키'), ask(...PAIR, 2.6, '쿠키'), answer('server', 'laptop', 4, '내 주문')],
      cards: [{ title: '브라우저가 가진 쿠키', cols: ['이름', '값'], lines: [{ cells: ['sid', 'a81f…'], at: 2.2, state: 'new', note: '저장', then: [{ at: 2.6, state: 'checking', note: '함께 보냄' }, { at: 3.6, state: 'new', note: '저장됨' }] }] }],
    },
    {
      kind: '개념', short: '세션', title: '내용은 서버가, 번호는 손님이',
      body: ['쿠키에는 뜻 없는 번호만 담고, 누구인지는 <strong>서버 쪽에</strong> 적어 두는 방법이 <strong>세션</strong>입니다.', '서버가 적힌 것을 지우면 바로 로그아웃됩니다. 대신 요청마다 찾아봐야 하고, 서버가 여러 대면 같은 곳을 함께 봐야 합니다.'],
      ...STORED, labels: { db: '세션 저장소' }, packets: trip(['laptop', 'server', 'db'], 0, 'a81f', '민지'),
      cards: [{ title: '세션 저장소', cols: ['번호', '누구'], lines: marked([[['a81f…', '민지'], 2.2, '찾음'], [['c07b…', '준호'], 2.2, '', 'passed']]) }],
    },
    {
      kind: '개념', short: '토큰', title: '서명된 이름표를 들려 보냅니다',
      body: ['누구인지를 적고 서버가 서명한 <strong>토큰</strong>을 주는 방법도 있습니다. 흔한 형식이 JWT입니다. 서버는 저장소를 찾지 않고 <strong>서명만</strong> 확인합니다.', '내용은 잠긴 것이 아니어서 누구나 읽을 수 있습니다. 한번 준 것은 거두기 어려워 유효 시간을 짧게 둡니다.'],
      ...DIRECT, packets: trip(PAIR, 0, '토큰', '내 주문'), notes: [{ on: 'server', at: 1.05, text: '서명 확인' }],
      cards: [{ title: '세션과 토큰', cols: ['', '세션', '토큰'], lines: still(['누가 적어 두나', '서버', '손님'], ['확인하는 법', '찾아본다', '서명을 본다'], ['바로 취소', '쉽다', '어렵다']) }],
    },
    {
      kind: '개념', short: '쿠키 지키기', title: '쿠키를 아무 데나 보내지 않게',
      body: ['로그인 쿠키를 훔치면 그 사람인 척할 수 있습니다. 그래서 쿠키에 <strong>보내고 읽는 조건</strong>을 함께 적습니다.', '<code>Secure</code>는 HTTPS에서만 보내고, <code>HttpOnly</code>는 페이지의 코드가 읽지 못하게 합니다. <code>SameSite</code>는 다른 사이트에서 시작한 요청에 붙일지를 정합니다.'],
      ...DIRECT, packets: trip(PAIR, 0, '로그인', '쿠키'), code: 'Set-Cookie: sid=a81f;\n  Secure; HttpOnly; SameSite=Lax',
      cards: [{ title: '쿠키의 조건', cols: ['이름', '막는 것'], lines: timeline([[['Secure', '잠기지 않은 길로 보내기'], 2.4], [['HttpOnly', '페이지 코드가 읽기'], 2.8], [['SameSite', '남의 사이트가 이용하기'], 3.2]]) }],
    },
    {
      kind: '개념', short: '캐시', title: '한번 받은 것은 가까이 둡니다',
      body: ['책 표지는 자주 바뀌지 않습니다. 서버가 <code>Cache-Control: max-age=3600</code>이라고 적으면, 브라우저는 한 시간 동안 <strong>다시 묻지 않고</strong> 가진 것을 씁니다.', '이렇게 가까이 둔 복사본이 <strong>캐시</strong>입니다. 가장 빠른 요청은 보내지 않는 요청입니다.'],
      ...NEAR, labels: { cache: '브라우저 캐시' }, packets: [ask(...PAIR, 0, '표지?'), answer('server', 'laptop', 1.2, '표지'), ask('laptop', 'cache', 3, '표지?'), answer('cache', 'laptop', 4.2, '표지')],
      cards: [{ title: '표지를 받은 곳', cols: ['차례', '어디서'], lines: timeline([[['첫 번째', '서버'], 2.2], [['두 번째', '브라우저 캐시'], 5.2, '묻지 않음']]) }],
    },
    {
      kind: '개념', short: '바뀌었나요', title: '바뀐 것이 없으면 번호만 받습니다',
      body: ['시간이 지났다고 꼭 바뀐 것은 아닙니다. 브라우저는 전에 받은 <strong>ETag</strong>(내용의 표시)를 보내 “아직 이것인가요?”라고 묻습니다.', '그대로면 서버는 본문 없이 <code>304</code>만 답합니다. 글이 크다면 오가는 양이 크게 줄어듭니다.'],
      ...DIRECT, packets: [ask(...PAIR, 0, 'v1인가요?'), answer('server', 'laptop', 1.4, '304')],
      cards: [{ title: '표지 그림', cols: ['', '크기 (예)'], lines: timeline([[['처음 받을 때', '200KB'], 0.1, '', ''], [['304를 받을 때', '1KB 안쪽'], 2.4, '그대로 사용']]) }],
    },
    {
      kind: '개념', short: '출처', title: '다른 사이트의 답은 읽지 못합니다',
      body: ['브라우저는 약속, 이름, 포트가 모두 같아야 같은 <strong>출처</strong>로 봅니다. 한 페이지의 코드가 다른 출처의 답을 마음대로 읽지 못하게 막습니다.', '서버가 “그 출처는 읽어도 된다”고 헤더에 적으면 열어 줍니다. 이 약속이 <strong>CORS</strong>입니다. 막는 쪽은 서버가 아니라 브라우저입니다.'],
      ...DIRECT, labels: { laptop: '서점 페이지', server: '날씨 서버' }, packets: trip(PAIR, 0, '날씨?', '맑음'), notes: [{ on: 'laptop', at: 2.6, text: '허락 확인' }],
      cards: [{ title: 'Access-Control-Allow-Origin', cols: ['서버가 적은 값', '브라우저'], lines: timeline([[['https://shop.example', '읽게 해 줌'], 2.6, '통과'], [['(없음)', '읽지 못하게 함'], 3.1, '막힘', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '잊는 HTTP 위에 기억을 얹기',
      body: ['<dl class="terms"><dt>쿠키</dt><dd>브라우저가 저절로 붙여 보내는 값</dd><dt>세션과 토큰</dt><dd>서버가 적어 두거나, 서명해서 들려 줍니다</dd><dt>캐시</dt><dd>받은 것을 두었다가 다시 씁니다</dd><dt>출처와 CORS</dt><dd>다른 사이트의 답을 읽는 조건</dd></dl>', '다시 쓰기만으로 부족하다면, 길 자체를 짧고 넓게 만들 차례입니다.'],
      ...NEAR, labels: { cache: '브라우저 캐시' }, packets: [ask(...PAIR, 0, '쿠키'), answer('server', 'laptop', 1.4, '응답'), ask('laptop', 'cache', 2.8, '저장된 것?'), answer('cache', 'laptop', 4)],
    },
  ],
};
