import { answer, ask } from '../../story.js';
import { fork, row, stack, still, timeline, trip } from '../kit.js';
import { legend, PAIR, via } from './kit.js';

const PARTS = ['책', '주문', '결제', '추천'];
const GATE = { ...PAIR, labels: { balancer: 'API 게이트웨이', serverB: '책 서비스', server: '주문 서비스' } };
const PAY = { ...fork('app', 'serverB', 'server'), labels: { serverB: '결제 서비스', server: '배송 서비스' } };
const WHOLE = { things: { balancer: [0, 290], app: [0, 0], cache: [-290, 0], db: [0, -290] }, links: [['balancer', 'app'], ['app', 'cache'], ['app', 'db']] };

export const split = {
  id: 'split',
  title: '서비스 나누기와 들여다보기',
  summary: '모놀리스와 마이크로서비스, API 게이트웨이, 사가, 로그와 지표와 추적',
  legend,
  steps: [
    {
      kind: '개념', short: '한 덩어리', title: '처음에는 한 덩어리가 낫습니다',
      body: ['책, 주문, 결제, 추천이 앱 하나에 들어 있으면 <strong>모놀리스</strong>라고 합니다. 한 프로그램 안에서 서로 함수로 부르니 빠르고, 주문과 결제를 함께 저장하거나 함께 취소하도록 트랜잭션 하나로 묶을 수 있습니다.', '낡은 방식이 아닙니다. 안쪽을 잘 나눠 두면 꽤 큰 서비스도 이걸로 충분합니다.'],
      things: {}, trays: [stack('서점 앱', [0, 0], PARTS.map((name, i) => ({ cells: [name], at: 0.3 + i * 0.4, state: '' })))],
      cards: [{ title: '한 덩어리의 좋은 점', lines: timeline([['한 번에 실행하고 시험한다', 1.8], ['함수로 바로 부른다', 2.2], ['트랜잭션 하나로 묶는다', 2.6]]) }],
    },
    {
      kind: '문제', short: '함께 묶임', title: '추천만 고쳐도 전체를 다시 배포합니다',
      body: ['앱을 만드는 개발자가 백 명으로 늘자 서로의 일에 자꾸 걸립니다. 추천의 코드 한 줄만 고쳐도 앱 <strong>전체를 새 버전으로 다시 배포</strong>해야 하고, 추천에서 난 오류 때문에 결제까지 멈춥니다.', '추천만 바쁜데 앱을 통째로 늘려야 하는 것도 아깝습니다.'],
      things: {}, trays: [stack('서점 앱', [0, 0], PARTS.map((name, i) => ({ cells: [name], then: i === 3 ? [{ at: 0.5, state: 'checking' }, { at: 1.8, state: 'bad' }] : [{ at: 2.2, state: 'bad' }] })))],
      cards: [{ title: '추천을 고친 날', cols: ['부분', '일어난 일'], lines: [{ cells: ['추천', '한 줄 고침'], then: [{ at: 0.5, state: 'checking', note: '' }, { at: 1.8, state: 'bad', cells: ['추천', '오류'], note: '멈춤' }] }, ...PARTS.slice(0, 3).map((p) => ({ cells: [p, '안 고침'], then: [{ at: 2.2, state: 'bad', cells: [p, '안 고침'], note: '함께 멈춤' }] }))] }],
    },
    {
      kind: '해결', short: '서비스 나누기', title: '일마다 따로 돌리고 따로 고칩니다',
      body: ['일을 기준으로 나눠 저마다 앱과 DB를 갖게 한 것이 <strong>마이크로서비스</strong>입니다. 따로 배포하고, 바쁜 것만 늘립니다.', '대신 함수 호출이 네트워크 호출로 바뀝니다. 느려지고, 실패할 수 있고, 지켜볼 것이 많아집니다. <strong>팀이 커서</strong> 나누는 이득이 더 클 때 나눕니다.'],
      ...GATE, packets: [...via('serverB', 0, '책'), ...via('server', 1, '주문')],
      cards: [{ title: '나누기 전과 후', cols: ['', '한 덩어리', '나눈 뒤'], lines: still(['배포', '모두 함께', '따로따로'], ['서로 부르기', '함수', '네트워크'], ['트랜잭션', '쉬움', '어려움'], ['맞는 팀', '작은 팀', '여러 팀']) }],
    },
    {
      kind: '개념', short: '게이트웨이', title: '손님이 볼 문은 하나로',
      body: ['서비스가 열 개라고 손님 앱이 주소 열 개를 알 필요는 없습니다. <strong>API 게이트웨이</strong>가 모든 요청을 문 하나로 받아, 주소 뒤에 붙은 경로(<code>/orders</code> 등)를 보고 알맞은 서비스로 보냅니다.', '로그인 확인, 처리율 제한, 기록 남기기처럼 모두에게 필요한 일도 여기서 합니다.'],
      ...GATE, packets: [ask('customer', 'balancer', 0, '/orders'), ask('balancer', 'server', 2, '/orders'), answer('server', 'balancer', 3.2, '주문'), answer('balancer', 'customer', 4.4, '주문')],
      cards: [{ title: '게이트웨이가 하는 일', lines: timeline([['로그인 확인', 1.1], ['처리율 제한', 1.4], ['/orders → 주문 서비스', 1.7]]) }],
    },
    {
      kind: '개념', short: '사가', title: '되돌리는 일을 짝지어 둡니다',
      body: ['주문, 결제, 배송이 저마다 다른 DB를 쓰면 트랜잭션 하나로 묶을 수 없습니다. <strong>사가</strong>는 단계마다 <strong>되돌리는 일</strong>을 함께 정해 두고, 중간에 실패하면 앞에서 한 일을 되돌리는 방법입니다.', '배송이 실패하면 결제를 환불하고 주문을 취소합니다. 잠깐은 돈만 나간 상태가 보일 수 있다는 점이 트랜잭션과 다릅니다.'],
      ...PAY, packets: [ask('app', 'serverB', 0, '결제'), answer('serverB', 'app', 1.2, '완료'), ask('app', 'server', 2.4, '배송'), answer('server', 'app', 3.6, '불가'), ask('app', 'serverB', 4.8, '환불')],
      cards: [{ title: '단계와 되돌리기', cols: ['단계', '되돌리는 일'], lines: [{ cells: ['주문 만들기', '주문 취소'], at: 0, state: 'new', note: '완료', then: [{ at: 6.2, state: 'passed', note: '취소함' }] }, { cells: ['결제', '환불'], at: 2.2, state: 'new', note: '완료', then: [{ at: 5.8, state: 'passed', note: '환불함' }] }, { cells: ['배송', '없음'], at: 4.6, state: 'bad', note: '실패' }] }],
    },
    {
      kind: '개념', short: '세 가지 기록', title: '숫자로 알아채고, 기록으로 찾습니다',
      body: ['서버가 많으면 하나씩 들여다볼 수 없습니다. <strong>지표</strong>는 요청 수와 응답 시간 같은 숫자로, 이상하다는 것을 알려 줍니다.', '<strong>로그</strong>는 그때 무슨 일이 있었는지 적은 글입니다. <strong>추적</strong>은 요청마다 번호(그림의 #a7)를 붙여, 어느 서비스를 거쳐 어디서 오래 걸렸는지 이어서 보여 줍니다. 카드에서 주문 서비스의 1.9초에는 결제를 기다린 1.8초가 들어 있으니, 느린 곳은 결제입니다.'],
      ...row('app', 'serverB', 'server'), labels: { serverB: '주문 서비스', server: '결제 서비스' }, packets: trip(['app', 'serverB', 'server'], 0, '#a7', '#a7'),
      cards: [{ title: '추적 #a7', cols: ['어디', '걸린 시간'], lines: timeline([[['결제 서비스', '1.8초'], 3.6, '느린 곳', 'checking'], [['주문 서비스', '1.9초'], 4.8, '결제 포함'], [['서점 앱', '2초'], 5.1, '전체']]) }],
    },
    {
      kind: '개념', short: '전체 그림', title: '필요할 때 하나씩 더했습니다',
      body: ['한 대로 시작한 서점에 로드 밸런서, 캐시, 복제본과 큐가 붙었습니다. 처음부터 있던 것은 하나도 없고, 모두 <strong>막힌 곳을 풀려고</strong> 더한 것입니다.', '새 시스템을 설계할 때도 같습니다. 가장 단순한 그림을 그리고, 숫자를 어림하고, 좁은 곳을 찾아 하나씩 더합니다.'],
      ...WHOLE, packets: [ask('balancer', 'app', 0, '책?'), ask('app', 'cache', 1.2, '책?'), answer('cache', 'app', 2.4, '없음'), ask('app', 'db', 3.6, '책?')],
      cards: [{ title: '막힌 곳과 더한 것', cols: ['막힌 곳', '더한 것'], lines: timeline([[['앱이 바쁨', '로드 밸런서'], 0.6], [['같은 것을 또 읽음', '캐시'], 2.2], [['DB가 바쁨', '복제본, 샤딩'], 4.6], [['오래 걸리는 일', '메시지 큐'], 5]]) }],
    },
    {
      kind: '요약', short: '정리', title: '단순하게 시작해, 재어 보며 키우기',
      body: ['<dl class="terms"><dt>모놀리스</dt><dd>한 덩어리. 작은 팀에 잘 맞습니다</dd><dt>마이크로서비스</dt><dd>일마다 따로 돌리고 따로 고칩니다</dd><dt>사가</dt><dd>되돌리는 일을 짝지어 둡니다</dd><dt>지표, 로그, 추적</dt><dd>숫자로 알아채고, 글로 살펴보고, 요청을 따라갑니다</dd></dl>', '작은 서점에서 시작해 큰 서점까지 왔습니다. 정답보다 “왜 이것을 더했나”를 말할 수 있으면 충분합니다.'],
      ...GATE, packets: [...via('serverB', 0, '책'), ...via('server', 0.8, '주문')],
    },
  ],
};
