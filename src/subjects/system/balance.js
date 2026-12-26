import { answer, ask } from '../../story.js';
import { timeline } from '../kit.js';
import { copy, legend, PAIR, via } from './kit.js';

const STORE = { things: { balancer: [0, 0], serverB: [-290, 0], server: [0, -290], cache: [-290, -290] }, links: [['balancer', 'serverB'], ['balancer', 'server'], ['serverB', 'cache'], ['server', 'cache']], labels: { serverB: '서버 1', server: '서버 2', cache: '세션 저장소' } };

export const balance = {
  id: 'balance',
  title: '여러 대로 나눠 받기',
  summary: '로드 밸런서, 나누는 방법, 상태 확인, 무상태 서버, 자동 확장',
  legend,
  steps: [
    {
      kind: '해결', short: '로드 밸런서', title: '문 앞에서 나눠 보냅니다',
      body: ['손님은 서버가 몇 대인지 모릅니다. 주소 하나로 오면 <strong>로드 밸런서</strong>가 받아 뒤의 서버 가운데 하나로 보냅니다.', '그림의 1번부터 4번은 요청이 온 순서입니다. 서버를 더하거나 빼도 손님이 아는 주소는 그대로입니다.'],
      ...PAIR, packets: [...via('serverB', 0, '1번'), ...via('server', 0.7, '2번'), ...via('serverB', 1.4, '3번'), ...via('server', 2.1, '4번')],
      cards: [{ title: '누가 받았나', cols: ['요청', '서버'], lines: timeline([['1번', '서버 1', 2.2], ['2번', '서버 2', 2.9], ['3번', '서버 1', 3.6], ['4번', '서버 2', 4.3]].map(([a, b, at]) => [[a, b], at])) }],
    },
    {
      kind: '개념', short: '나누는 방법', title: '차례대로, 또는 한가한 곳으로',
      body: ['가장 단순한 방법은 <strong>차례대로</strong> 돌아가며 주는 것입니다. 요청마다 걸리는 시간이 비슷하면 이걸로 충분합니다.', '어떤 요청이 유난히 오래 걸리면, 지금 처리 중인 요청이 <strong>가장 적은</strong> 서버에 줍니다. 그림에서는 새로 온 5번 요청이 덜 바쁜 서버 2로 갑니다. 같은 손님을 늘 같은 서버로 보내는 방법도 있습니다.'],
      ...PAIR, packets: [...via('server', 0.4, '5번')], notes: [{ on: 'serverB', at: 0, text: '3건 처리 중' }, { on: 'server', at: 0, until: 2.5, text: '1건 처리 중' }, { on: 'server', at: 2.6, text: '2건 처리 중' }],
      cards: [{ title: '처리 중인 요청', cols: ['서버', '건수'], lines: [{ cells: ['서버 1', '3건'], then: [{ at: 1.4, state: 'passed', note: '' }] }, { cells: ['서버 2', '1건'], then: [{ at: 1.4, state: 'checking', note: '가장 적음' }, { at: 2.6, state: 'new', note: '5번을 받음', cells: ['서버 2', '2건'] }] }] }],
    },
    {
      kind: '개념', short: '상태 확인', title: '아픈 서버에는 보내지 않습니다',
      body: ['로드 밸런서는 몇 초마다 서버에 “괜찮나요?”라고 묻습니다. 이것이 <strong>상태 확인</strong>입니다. 몇 번 답이 없으면 요청을 보낼 서버 목록에서 뺍니다.', '그 서버가 다시 답하면 목록에 도로 넣습니다. 그 사이 다른 서버가 요청을 모두 받으므로, 한 대쯤 빠져도 견딜 만큼 <strong>여유</strong>를 둬야 합니다.'],
      ...PAIR, packets: [ask('balancer', 'serverB', 0, '괜찮나요?'), ask('balancer', 'server', 0, '괜찮나요?'), answer('server', 'balancer', 1.4, '네'), ...via('server', 3, '주문')], off: { serverB: 0.6 },
      cards: [{ title: '보낼 수 있는 서버', cols: ['서버', '상태'], lines: [{ cells: ['서버 1', '확인 중'], then: [{ at: 2.6, state: 'lost', cells: ['서버 1', '답 없음'], note: '뺌' }] }, { cells: ['서버 2', '확인 중'], then: [{ at: 2.4, state: 'new', cells: ['서버 2', '괜찮음'], note: '요청 보냄' }] }] }],
    },
    {
      kind: '문제', short: '사라진 로그인', title: '옆 서버는 손님을 알아보지 못합니다',
      body: ['민지가 로그인하자 서버 1이 그 사실을 <strong>자기 메모리에만</strong> 적어 두었습니다. 민지의 다음 요청이 서버 2로 가면, 서버 2는 민지가 누구인지 모릅니다.', '늘 같은 서버로 보내면 피할 수 있지만, 그 서버가 멈추면 로그인도 함께 사라집니다.'],
      ...PAIR, packets: [...via('serverB', 0, '로그인'), ...via('server', 2.4, '내 주문')], notes: [{ on: 'server', at: 4.6, text: '누구세요?', tone: 'bad' }],
      cards: [{ title: '서버의 메모리', cols: ['서버', '아는 손님'], lines: [{ cells: ['서버 1', '없음'], then: [{ at: 2.2, state: 'new', cells: ['서버 1', '민지'], note: '적어 둠' }] }, { cells: ['서버 2', '없음'], then: [{ at: 4.6, state: 'bad', note: '모름' }] }] }],
    },
    {
      kind: '해결', short: '무상태 서버', title: '기억은 서버 밖에 둡니다',
      body: ['서버가 손님에 관한 것을 자기 안에만 기억해 두지 않으면, 요청을 어느 서버가 받아도 됩니다. 이런 서버를 <strong>무상태</strong>라고 합니다.', '로그인 정보는 모든 서버가 함께 쓰는 세션 저장소에, 손님이 올린 그림은 파일 저장소에 둡니다. 로그인할 때 손님에게 준 번호(a81f…)로 저장소에서 누구인지 찾습니다. 이제 서버는 언제든 <strong>더하고 버릴 수</strong> 있습니다.'],
      ...STORE, packets: [ask('balancer', 'serverB', 0, '로그인'), copy('serverB', 'cache', 1.2, '민지'), ask('balancer', 'server', 2.8, '내 주문'), ask('server', 'cache', 4, '누구?'), answer('cache', 'server', 5.2, '민지')],
      cards: [{ title: '세션 저장소', cols: ['번호', '누구'], lines: [{ cells: ['a81f…', '민지'], at: 2.2, state: 'new', note: '적어 둠', then: [{ at: 5, state: 'checking', note: '찾음' }, { at: 6.2, state: 'new', note: '함께 씀' }] }] }],
    },
    {
      kind: '개념', short: '자동 확장', title: '바쁠 때 늘리고, 한가하면 줄입니다',
      body: ['저녁에 손님이 몰리고 새벽에는 한가합니다. <strong>자동 확장</strong>은 CPU 사용률 같은 숫자를 보고 서버 수를 알아서 바꿉니다.', '새 서버가 준비되는 데는 시간이 걸립니다. 순식간에 몰리는 행사라면 미리 늘려 둡니다. 이렇게 서버를 쉽게 늘리고 줄일 수 있는 것은 어느 서버가 받아도 되는 무상태 서버이기 때문입니다.'],
      things: {}, trays: [{ label: '서버', at: [0, 0], lines: [1, 2, 3, 4].map((n, i) => (i < 2 ? { cells: [n] } : { cells: [n], at: 1 + (i - 2) * 0.5, state: 'new', then: [{ at: 3.6, state: 'hidden' }] })) }],
      cards: [{ title: '하루의 서버 수 (예)', cols: ['때', 'CPU', '서버'], lines: timeline([[['오후', '40%', '2대'], 0.2, '', ''], [['저녁', '85%', '4대'], 1.5, '늘림'], [['새벽', '15%', '2대'], 3.6, '줄임', 'passed']]) }],
    },
    {
      kind: '요약', short: '정리', title: '어느 서버가 받아도 괜찮게',
      body: ['<dl class="terms"><dt>로드 밸런서</dt><dd>요청을 받아 서버에 나눠 줍니다</dd><dt>상태 확인</dt><dd>답하지 않는 서버를 뺍니다</dd><dt>무상태</dt><dd>서버가 손님을 따로 기억하지 않습니다</dd><dt>자동 확장</dt><dd>바쁜 정도에 맞춰 수를 바꿉니다</dd></dl>', '앱은 넉넉해졌습니다. 그런데 모든 서버가 DB 하나에 몰립니다. 다음에는 DB의 짐을 덜어 줍니다.'],
      ...PAIR, packets: [...via('serverB', 0, '1번'), ...via('server', 0.7, '2번')],
    },
  ],
};
