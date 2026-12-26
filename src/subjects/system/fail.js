import { answer, ask } from '../../story.js';
import { row, timeline } from '../kit.js';
import { legend, PAIR } from './kit.js';

const CALL = { ...row('app', 'server'), labels: { server: '결제 서버' } };
const REGIONS = { things: { dns: [0, 310], customer: [0, 0], serverB: [-320, 0], server: [0, -320] }, links: [['dns', 'customer'], ['customer', 'serverB'], ['customer', 'server']], labels: { serverB: '서울', server: '도쿄' } };

export const fail = {
  id: 'fail',
  title: '고장 나도 멈추지 않기',
  summary: '단일 장애점, 타임아웃과 재시도, 서킷 브레이커, 처리율 제한, 가용성',
  legend,
  steps: [
    {
      kind: '문제', short: '하나뿐인 곳', title: '하나가 멈추면 모두 멈춥니다',
      body: ['서버를 둘로 늘렸지만 로드 밸런서는 하나입니다. 이것이 멈추면 멀쩡한 서버 둘도 소용이 없습니다. 이런 곳을 <strong>단일 장애점</strong>이라고 합니다.', '그림을 그려 놓고 하나씩 지워 봅니다. 지웠을 때 길이 끊기는 곳이 단일 장애점입니다.'],
      ...PAIR, packets: [{ ...ask('customer', 'balancer', 1.2, '주문'), stop: 0.8 }], off: { balancer: 0.6 }, notes: [{ on: 'balancer', at: 0.6, text: '멈춤', tone: 'bad' }],
      cards: [{ title: '하나씩 지워 보면', cols: ['지운 것', '주문'], lines: timeline([[['로드 밸런서', '안 됨'], 2, '단일 장애점', 'bad'], [['서버 1', '됨'], 2.6], [['서버 2', '됨'], 3.1]]) }],
    },
    {
      kind: '해결', short: '여분 두기', title: '중요한 것은 둘 이상 둡니다',
      body: ['같은 일을 하는 것을 하나 더 두는 것이 <strong>이중화</strong>입니다. 평소에 쉬다가 대신 나서게 할 수도, 둘 다 일하게 할 수도 있습니다.', '멈춘 것을 알아채고 넘기는 일이 <strong>장애 조치</strong>(failover)입니다. 여분이 정말로 일을 이어받는지는 평소에 일부러 넘겨 봐야 압니다.'],
      things: { customer: [0, 0], balancer: [0, -310], serverC: [-310, 0], server: [-310, -310] }, links: [['customer', 'balancer'], ['customer', 'serverC'], ['balancer', 'server'], ['serverC', 'server']], labels: { balancer: '밸런서 1', serverC: '밸런서 2', server: '서버들' },
      packets: [{ ...ask('customer', 'balancer', 0.9, '주문'), stop: 0.8 }, ask('customer', 'serverC', 3, '주문'), ask('serverC', 'server', 4.2, '주문')], off: { balancer: 0.5 }, notes: [{ on: 'serverC', at: 2.4, text: '대신 나섬' }],
      cards: [{ title: '밸런서의 상태', cols: ['', '상태'], lines: [{ cells: ['밸런서 1', '일하는 중'], then: [{ at: 0.5, state: 'lost', cells: ['밸런서 1', '멈춤'], note: '' }] }, { cells: ['밸런서 2', '기다림'], then: [{ at: 2.4, state: 'new', cells: ['밸런서 2', '일하는 중'], note: '넘겨받음' }] }] }],
    },
    {
      kind: '개념', short: '타임아웃', title: '끝없이 기다리지 않습니다',
      body: ['결제 서버가 답하지 않습니다. 앱이 마냥 기다리면 기다리는 요청이 쌓여 <strong>앱까지 멈춥니다</strong>. 바로 실패하면 다음 일을 할 수 있지만 답이 늦으면 계속 붙잡혀 있어, 느린 서버가 멈춘 서버보다 더 위험할 수 있습니다.', '그래서 얼마까지 기다릴지 <strong>타임아웃</strong>을 정합니다. 그 시간을 넘으면 그만 기다리고, 손님에게 “잠시 뒤 다시 해 주세요”라고 알립니다.'],
      ...CALL, packets: [ask('app', 'server', 0, '결제')], notes: [{ on: 'server', at: 1.1, text: '답이 없음', tone: 'bad' }, { on: 'app', at: 3.4, text: '그만 기다림' }],
      cards: [{ title: '기다린 시간', lines: timeline([['0초', 0, '보냄', ''], ['1초', 1.8, '기다림', 'checking'], ['2초', 3.4, '타임아웃']]) }],
    },
    {
      kind: '개념', short: '다시 시도', title: '점점 뜸하게 다시 해 봅니다',
      body: ['잠깐 끊긴 것이라면 다시 보내면 됩니다. 하지만 모두가 바로 다시 보내면 겨우 살아나던 서버가 또 쓰러집니다.', '1초, 2초, 4초처럼 간격을 늘리는 것이 <strong>지수 백오프</strong>입니다. 여기에 조금씩 다른 시간을 섞어 한꺼번에 몰리지 않게 합니다. 결제처럼 데이터를 바꾸는 요청은 두 번 가도 한 번만 처리되게(멱등하게) 해 두어야 합니다.'],
      ...CALL, packets: [{ ...ask('app', 'server', 0, '1번째'), stop: 0.7 }, { ...ask('app', 'server', 1.3, '2번째'), stop: 0.7 }, ask('app', 'server', 3.2, '3번째'), answer('server', 'app', 4.5, '완료')], off: { server: [-9, 3] },
      cards: [{ title: '다시 보내는 때', cols: ['시도', '보내기 전에 쉰 시간'], lines: timeline([[['1번째', '없음'], 0.8, '실패', 'bad'], [['2번째', '1초'], 2.1, '실패', 'bad'], [['3번째', '2초'], 5.5, '성공']]) }],
    },
    {
      kind: '개념', short: '차단기', title: '계속 실패하면 잠시 끊습니다',
      body: ['열 번 중 아홉 번 실패한다면 보내 봐야 서로 힘만 듭니다. <strong>서킷 브레이커</strong>는 집의 차단기처럼 연결을 끊고, 상대 서버에 보내지 않은 채 바로 실패로 답합니다. 전기 회로처럼 닫힘이 이어진 상태, 열림이 끊긴 상태입니다.', '잠시 뒤 한 건만 보내 보고, 성공하면 다시 잇습니다. 끊긴 동안에는 추천 목록처럼 없어도 되는 것을 화면에서 <strong>빼고</strong> 보여 줍니다.'],
      ...CALL, labels: { server: '추천 서버' }, packets: [{ ...ask('app', 'server', 0, '추천?'), stop: 0.7 }, { ...ask('app', 'server', 0.5, '추천?'), stop: 0.7 }, ask('app', 'server', 4, '한 건만'), answer('server', 'app', 5.2, '됨')], off: { server: [-9, 3.6] }, notes: [{ on: 'app', at: 1.4, until: 3.9, text: '보내지 않음' }],
      cards: [{ title: '차단기의 상태', cols: ['상태', '하는 일'], lines: timeline([[['닫힘', '평소처럼 보냄'], 0, '', ''], [['열림', '바로 실패로 답함'], 1.4, '', 'bad'], [['반쯤 열림', '한 건만 보내 봄'], 4, '', 'checking'], [['닫힘', '평소처럼 보냄'], 6.2, '되살아남']]) }],
    },
    {
      kind: '개념', short: '처리율 제한', title: '한 사람이 다 쓰지 못하게',
      body: ['누군가 프로그램으로 1초에 천 번 요청하면 다른 손님이 못 씁니다. <strong>처리율 제한</strong>은 한 사람이 1분에 몇 번까지 요청할 수 있는지 정해 두는 일입니다. 넘으면 맨 앞에서 요청을 받는 API 게이트웨이가 “요청이 너무 많다”는 뜻의 응답 번호 <code>429</code>로 거절합니다.', '흔한 방법이 <strong>토큰 버킷</strong>입니다. 손님마다 통을 두고 이용권 같은 토큰을 일정한 속도로 채웁니다. 요청마다 하나씩 쓰고, 통이 비면 다시 채워질 때까지 거절합니다.'],
      ...row('customer', 'balancer'), things: { customer: [0, 0], balancer: [0, -310] }, labels: { balancer: 'API 게이트웨이' }, packets: [0, 1, 2, 3].map((i) => ask('customer', 'balancer', i * 0.5, `${i + 1}번`)).concat([answer('balancer', 'customer', 2.8, '429')]),
      trays: [{ label: '토큰', at: [-330, -330], lines: [1, 2, 3].map((n, i) => ({ cells: [n], state: 'new', then: [{ at: 1 + i * 0.5, state: 'passed' }] })) }],
      cards: [{ title: '토큰 세 개일 때', cols: ['요청', '결과'], lines: timeline([[['1번', '받음'], 1], [['2번', '받음'], 1.5], [['3번', '받음'], 2], [['4번', '429 거절'], 2.5, '토큰 없음', 'bad']]) }],
    },
    {
      kind: '개념', short: '여러 지역', title: '건물이 통째로 멈춰도',
      body: ['정전이나 화재가 나면 서버를 모아 둔 건물인 데이터센터가 통째로 멈춥니다. 그래서 서로 떨어진 <strong>여러 지역</strong>에 같은 서버와 DB를 둡니다. 평소에 손님의 요청은 가까운 지역으로 갑니다.', '한 지역이 멈추면, 서점 이름을 서버 주소로 바꿔 주는 DNS가 다른 지역의 주소를 알려 주어 그쪽이 받습니다. 멀리 떨어진 DB를 늘 똑같이 맞추기는 어려워, 앞에서 본 강한 일관성과 최종 일관성 가운데 무엇을 쓸지 다시 골라야 합니다.'],
      ...REGIONS, packets: [ask('customer', 'dns', 0, '서점 주소?'), answer('dns', 'customer', 1.2, '도쿄'), ask('customer', 'server', 2.6, '주문'), answer('server', 'customer', 3.8, '완료')], off: { serverB: 0.3 }, notes: [{ on: 'serverB', at: 0.4, text: '정전', tone: 'bad' }],
      cards: [{ title: '손님을 보내는 곳', cols: ['지역', '상태'], lines: [{ cells: ['서울', '가까움'], then: [{ at: 0.4, state: 'lost', cells: ['서울', '멈춤'], note: '' }] }, { cells: ['도쿄', '여분'], then: [{ at: 3.6, state: 'new', cells: ['도쿄', '받는 중'], note: '대신 받음' }] }] }],
    },
    {
      kind: '개념', short: '가용성', title: '99.9%는 1년에 아홉 시간',
      body: ['쓸 수 있는 시간의 비율이 <strong>가용성</strong>입니다. 99.9%라고 하면 훌륭해 보이지만, 1년에 아홉 시간 가까이 멈춘다는 뜻입니다.', '99.9%를 99.99%로 올리듯 9를 하나 더할 때마다 비용과 복잡함이 크게 늘어납니다. 모든 서비스가 99.999%일 필요는 없습니다. 우리 서비스는 얼마면 되는지 목표(SLO)를 정합니다.'],
      things: {}, trays: [{ label: '9의 개수', at: [0, 0], lines: [2, 3, 4, 5].map((n, i) => ({ cells: [n], at: 0.4 + i * 0.5, state: 'new' })) }],
      cards: [{ title: '1년에 멈추는 시간', cols: ['가용성', '멈춤'], lines: timeline([[['99%', '약 3.7일'], 0.4], [['99.9%', '약 8.8시간'], 0.9], [['99.99%', '약 53분'], 1.4], [['99.999%', '약 5분'], 1.9]]) }],
    },
    {
      kind: '요약', short: '정리', title: '고장은 막는 것이 아니라 견디는 것',
      body: ['<dl class="terms"><dt>단일 장애점</dt><dd>멈추면 모두 멈추는 곳. 둘 이상 둡니다</dd><dt>타임아웃과 백오프</dt><dd>그만 기다리고, 점점 뜸하게 다시 합니다</dd><dt>서킷 브레이커</dt><dd>계속 실패하면 잠시 끊습니다</dd><dt>처리율 제한</dt><dd>한 사람이 다 쓰지 못하게 합니다</dd></dl>', '이제 남은 것은 앱 자체입니다. 하나였던 서점 앱을 언제, 어떻게 나눌까요?'],
      ...CALL, packets: [{ ...ask('app', 'server', 0, '1번째'), stop: 0.7 }, ask('app', 'server', 1.6, '2번째'), answer('server', 'app', 3, '완료')],
    },
  ],
};
