import { along, still, timeline, trip } from '../kit.js';
import { DIRECT, legend, NET, PAIR, VIA } from './kit.js';

const CAFE = { ...VIA, labels: { router: '카페 공유기' } };
const chain = [['서점', '중간 기관'], ['중간 기관', '루트 기관'], ['루트 기관', '컴퓨터가 이미 믿음']];

export const secure = {
  id: 'secure',
  title: '엿보지 못하게 잠그기',
  summary: 'HTTPS와 TLS, 대칭키와 공개키, 인증서',
  legend,
  steps: [
    {
      kind: '문제', short: '엿보기', title: '길목에서는 다 보입니다',
      body: ['HTTP로 보낸 비밀번호는 그림의 <code>pw=1234</code>처럼 <strong>글자 그대로</strong> 지나갑니다. 카페 공유기를 다루는 사람이라면 읽을 수 있습니다.', '읽는 것만이 아닙니다. 중간에서 내용을 바꾸거나, 서점인 척 대신 답할 수도 있습니다.'],
      ...CAFE, packets: along(NET, 0, 'pw=1234'), notes: [{ on: 'router', at: 1.1, text: '읽을 수 있음', tone: 'bad' }],
      cards: [{ title: '공유기에서 보이는 것', lines: timeline([['POST /login', 1.1, '보임', 'bad'], ['pw=1234', 1.4, '보임', 'bad']]) }],
    },
    {
      kind: '해결', short: 'HTTPS', title: '같은 HTTP를 잠가서 보냅니다',
      body: ['<strong>HTTPS</strong>는 새로운 대화법이 아닙니다. 같은 HTTP를 <strong>TLS</strong>라는 층에 넣어 잠가 보냅니다.', 'TLS는 세 가지를 지킵니다. 남이 읽지 못하게 하고, 누가 중간에서 바꾸면 알아채고, 상대가 진짜 서점인지 확인합니다. 어느 주소와 통신하는지는 여전히 보일 수 있습니다.'],
      ...CAFE, packets: along(NET, 0, '잠긴 글'), notes: [{ on: 'router', at: 1.1, text: '읽을 수 없음' }],
      cards: [{ title: '공유기에서 보이는 것', cols: ['보이는 것', '무엇인가'], lines: timeline([[['8f3a c1…', '알 수 없는 글'], 1.1, '잠김'], [['203.0.113.10', '받는 주소'], 1.4, '보임', 'checking']]) }],
    },
    {
      kind: '개념', short: '대칭키', title: '같은 열쇠로 잠그고 엽니다',
      body: ['두 사람이 똑같은 열쇠를 나눠 가지면 빠르게 잠그고 열 수 있습니다. 이것이 <strong>대칭키</strong> 암호이고, 실제 데이터는 이 방법으로 잠급니다.', '문제는 처음에 열쇠를 나누는 일입니다. 만난 적 없는 서점에 열쇠를 보내면, 길목에서 그 열쇠도 함께 보입니다.'],
      ...CAFE, packets: along(NET, 0, '열쇠'), notes: [{ on: 'router', at: 1.1, text: '열쇠도 보임', tone: 'bad' }],
      cards: [{ title: '대칭키', cols: ['', ''], lines: still(['장점', '빠르다'], ['어려운 점', '열쇠를 어떻게 나눌까?']) }],
    },
    {
      kind: '개념', short: '열쇠 만들기', title: '열쇠를 보내지 않고 함께 만듭니다',
      body: ['두 쪽은 각자 비밀 값(a, b)을 만들고, 거기서 계산한 <strong>공개 값(A, B)만</strong> 주고받습니다. 자기 비밀과 상대의 공개 값을 합치면 둘 다 같은 열쇠가 나옵니다.', '공개 값만 본 사람은 현실적인 시간 안에 열쇠를 계산하기 어렵습니다. 이런 방법을 <strong>키 교환</strong>이라고 합니다.'],
      ...CAFE, packets: trip(NET, 0, '공개 A', '공개 B'), notes: [{ on: 'laptop', at: 4.9, text: '같은 열쇠' }, { on: 'server', at: 4.9, text: '같은 열쇠' }],
      cards: [{ title: '누가 무엇을 아나', cols: ['', '아는 것', '열쇠'], lines: [{ cells: ['나', '비밀 a, 공개 B', ''], then: [{ at: 4.9, state: 'new', cells: ['나', '비밀 a, 공개 B', '만듦'] }] }, { cells: ['공유기', '공개 A, 공개 B', ''], then: [{ at: 4.9, state: 'passed', cells: ['공유기', '공개 A, 공개 B', '못 만듦'] }] }, { cells: ['서점', '비밀 b, 공개 A', ''], then: [{ at: 4.9, state: 'new', cells: ['서점', '비밀 b, 공개 A', '만듦'] }] }] }],
    },
    {
      kind: '개념', short: '인증서', title: '진짜 서점인지 신분증을 봅니다',
      body: ['가짜 서점과 열쇠를 만들면 소용이 없습니다. 그래서 서버는 “이 공개키는 shop.example의 것”이라고 적힌 <strong>인증서</strong>를 보여 줍니다. 공개키는 서버만 가진 비밀 열쇠의 짝으로, 누구에게나 보여 줘도 되는 열쇠입니다.', '인증서에는 믿을 만한 기관(CA)의 <strong>서명</strong>이 있습니다. 서명은 그 기관만 만들 수 있지만 맞는지는 누구나 확인할 수 있는 표시입니다. 컴퓨터와 브라우저는 믿을 기관(루트 기관)의 목록을 미리 갖고 있습니다. 서점을 보증한 중간 기관, 그 기관을 보증한 루트 기관까지 서명을 따라가며 확인합니다.'],
      ...DIRECT, packets: trip(PAIR, 0, '누구세요?', '인증서'),
      cards: [{ title: '서명 따라가기', cols: ['누구', '보증하는 곳'], lines: chain.map((cells, i) => ({ cells, at: 2.4 + i * 0.6, state: 'new', note: '확인' })) }],
    },
    {
      kind: '개념', short: 'TLS 순서', title: '한 번 오가면 준비가 끝납니다',
      body: ['TLS의 최신 버전인 1.3에서는 첫인사에 공개 값을 함께 보냅니다. 공개 값은 열쇠를 만드는 재료 가운데 남이 봐도 되는 쪽입니다. 서버는 자기 공개 값과 인증서로 답하고, 그 뒤로는 <strong>모두 잠긴 글</strong>입니다.', '데이터는 여기서 만든 대칭키로 잠급니다. 공개키 방식으로 안전하게 시작하고, 빠른 대칭키로 이어 가는 셈입니다.'],
      ...DIRECT, packets: [...trip(PAIR, 0, '공개 A', '인증서'), ...trip(PAIR, 3, '잠긴 GET', '잠긴 답')],
      cards: [{ title: 'TLS 1.3의 순서', lines: timeline([['나: 쓸 수 있는 잠금 방식, 공개 값', 1], ['서버: 공개 값과 인증서', 2.4], ['나: 인증서 확인, 열쇠 완성', 2.8], ['둘 다: 잠긴 HTTP로 대화', 4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '읽지도, 바꾸지도, 속이지도 못하게',
      body: ['<dl class="terms"><dt>TLS</dt><dd>HTTP를 잠가 보내는 층</dd><dt>대칭키</dt><dd>같은 열쇠로 빠르게 잠급니다</dd><dt>키 교환</dt><dd>공개 값으로 같은 열쇠를 만듭니다</dd><dt>인증서</dt><dd>공개키의 주인을 기관이 보증합니다</dd></dl>', '주소창의 자물쇠 표시는 길이 안전하다는 뜻이지 상대가 착하다는 뜻은 아닙니다. 다음에는 서버가 손님을 기억하는 방법을 봅니다.'],
      ...CAFE, packets: trip(NET, 0, '잠긴 글', '잠긴 글'),
    },
  ],
};
