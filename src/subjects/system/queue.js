import { answer, ask } from '../../story.js';
import { along, row, timeline } from '../kit.js';
import { copy, legend, LINE } from './kit.js';

const JOBS = ['주문 저장', '메일 보내기', '영수증 만들기'];
const TRAY = [-400, -560];
const FAN = { things: { app: [0, 290], queue: [0, 0], worker: [-290, 0], ledger: [0, -290] }, links: [['app', 'queue'], ['queue', 'worker'], ['queue', 'ledger']] };

export const queue = {
  id: 'queue',
  title: '할 일은 줄 세우기',
  summary: '메시지 큐, 버퍼, 재시도와 멱등성, 순서, 발행과 구독',
  legend: { ...legend, write: '메시지' },
  steps: [
    {
      kind: '문제', short: '다 끝날 때까지', title: '메일까지 보내고 나서야 답합니다',
      body: ['주문 하나가 오면 앱은 주문 저장, 메일 보내기, 영수증 만들기를 차례로 합니다. 손님은 셋이 모두 끝날 때까지 <strong>빈 화면을 봅니다</strong>.', '메일 서버가 느리면 주문도 느려지고, 메일 서버가 멈추면 주문까지 실패합니다. 메일은 1분 뒤에 가도 되는데 말입니다.'],
      ...row('customer', 'app'), things: { customer: [0, 0], app: [0, -310] }, packets: [ask('customer', 'app', 0, '주문'), answer('app', 'customer', 4.6, '완료')], notes: [{ on: 'app', at: 1.1, until: 4.5, text: '하나씩 하는 중' }],
      cards: [{ title: '손님이 기다린 시간 (예)', cols: ['할 일', '걸린 시간'], lines: timeline(JOBS.map((j, i) => [[j, ['0.1초', '2초', '1초'][i]], [1.4, 3, 4.2][i], '', i ? 'bad' : 'new'])) }],
    },
    {
      kind: '해결', short: '메시지 큐', title: '적어 두고 먼저 답합니다',
      body: ['앱은 주문만 저장하고, “메일 보내기” 같은 나머지 일은 할 일을 줄 세워 두는 <strong>메시지 큐</strong>에 넣은 뒤 손님에게 바로 답합니다. 그 뒤에 처리 앱이 큐에서 하나씩 꺼내 일합니다.', '이렇게 일이 끝나기를 기다리지 않는 방식을 <strong>비동기</strong>라고 합니다. 큐에 넣는 쪽은 생산자, 꺼내는 쪽은 소비자라고 부릅니다.'],
      ...LINE, packets: [copy('app', 'queue', 0.6, '메일'), copy('app', 'queue', 1, '영수증'), copy('queue', 'worker', 2.2, '메일'), copy('queue', 'worker', 3.6, '영수증')], notes: [{ on: 'app', at: 2, text: '손님께 답함' }],
      cards: [{ title: '누가 언제 하나', cols: ['할 일', '맡은 곳'], lines: timeline([[['주문 저장', '서점 앱'], 0.3, '바로'], [['메일 보내기', '처리 앱'], 3.2, '나중에'], [['영수증 만들기', '처리 앱'], 4.6, '나중에']]) }],
    },
    {
      kind: '개념', short: '완충', title: '몰려와도 줄이 길어질 뿐입니다',
      body: ['순간적으로 백 건이 와도 큐가 받아 둡니다. 처리 앱은 <strong>자기 속도로</strong> 꺼내면 됩니다. 댐이 물을 모아 두었다가 조금씩 내보내는 것과 같습니다.', '줄이 계속 길어지기만 하면 처리 앱이 모자란 것입니다. 큐의 길이를 보고 처리 앱을 늘립니다.'],
      ...LINE, packets: [0, 1, 2, 3].map((i) => copy('app', 'queue', 0.1 + i * 0.25)).concat([0, 1, 2, 3].map((i) => copy('queue', 'worker', 1.8 + i * 0.9))),
      trays: [{ label: '큐에 있는 일', at: TRAY, lines: [1, 2, 3, 4].map((n, i) => ({ cells: [n], at: 1.1 + i * 0.25, state: '', then: [{ at: 1.8 + i * 0.9, state: 'checking' }, { at: 2.8 + i * 0.9, state: 'passed' }] })) }],
      cards: [{ title: '큐의 길이', cols: ['때', '남은 일'], lines: timeline([[['몰려온 순간', '4건'], 1.85, '', 'checking'], [['조금 뒤', '2건'], 2.7, '', 'checking'], [['조금 더 뒤', '0건'], 4.5, '다 처리함']]) }],
    },
    {
      kind: '개념', short: '다시 하기', title: '끝났다고 해야 지웁니다',
      body: ['처리 앱이 일하다 멈추면 그 일은 어떻게 될까요? 큐는 꺼내 간 일을 바로 지우지 않고, <strong>끝났다는 확인</strong>(ack)이 올 때까지 갖고 있습니다.', '확인이 오지 않으면 그 일을 다시 내주므로 잃어버리지 않습니다. 대신 처리 앱이 일을 마치고 확인을 보내기 직전에 멈췄다면, 같은 일이 <strong>두 번 올 수</strong> 있습니다.'],
      ...row('queue', 'worker'), packets: [copy('queue', 'worker', 0, '메일'), copy('queue', 'worker', 3.4, '메일'), answer('worker', 'queue', 5, '끝')], off: { worker: [1.4, 3] },
      cards: [{ title: '큐에 있는 일', cols: ['일', '상태'], lines: [{ cells: ['메일', '기다림'], then: [{ at: 0, state: 'checking', cells: ['메일', '내줌'], note: '' }, { at: 2.6, state: 'bad', cells: ['메일', '확인 없음'], note: '' }, { at: 3.4, state: 'checking', cells: ['메일', '다시 내줌'], note: '' }, { at: 6, state: 'new', cells: ['메일', '지움'], note: '끝' }] }] }],
    },
    {
      kind: '개념', short: '멱등성', title: '두 번 해도 결과는 한 번',
      body: ['“민지에게 100점 쌓기”라는 메시지가 두 번 와도 포인트가 두 번 쌓이면 안 됩니다. 여러 번 해도 한 번 한 것과 결과가 같은 성질이 <strong>멱등성</strong>입니다.', '메시지마다 <strong>번호</strong>(그림의 #71)를 붙이고, 처리한 번호를 DB에 적어 둡니다. 이미 적힌 번호면 건너뜁니다. 번호 적기와 포인트 쌓기는 둘 중 하나만 되는 일이 없도록 한 트랜잭션으로 묶습니다.'],
      ...row('queue', 'worker', 'db'), packets: [copy('queue', 'worker', 0, '#71'), ask('worker', 'db', 1.2, '+100'), copy('queue', 'worker', 2.8, '#71'), ask('worker', 'db', 4, '#71?'), answer('db', 'worker', 5.2, '있음')],
      cards: [{ title: '민지의 포인트', cols: ['받은 메시지', '쌓인 포인트'], lines: timeline([[['#71', '100점'], 2.2, '100점 쌓음'], [['#71 (또 옴)', '100점'], 6.2, '건너뜀', 'passed']]) }],
    },
    {
      kind: '개념', short: '순서', title: '여럿이 꺼내면 순서가 바뀝니다',
      body: ['처리 앱을 둘로 늘리면 “주문”보다 “취소”가 먼저 끝날 수 있습니다. 모든 메시지의 순서를 지키려면 처리 앱 하나가 차례로 처리해야 해서 느려집니다.', '그래서 <strong>같은 주문끼리만</strong> 순서를 지킵니다. 주문 번호가 같으면 같은 줄에 넣고, 줄마다 처리 앱 하나가 맡습니다. 그림에 적힌 숫자가 주문 번호입니다. 큐로 많이 쓰는 카프카에서는 이런 줄을 파티션이라고 부릅니다.'],
      things: {}, trays: [{ label: '1번 줄', at: [0, 0], lines: [{ cells: ['주문'], tile: '7' }, { cells: ['취소'], tile: '7' }].map((l, i) => ({ ...l, at: 0.4 + i * 0.9, state: 'new' })) }, { label: '2번 줄', at: [0, -190], back: true, lines: [{ cells: ['주문'], tile: '8' }, { cells: ['주문'], tile: '9' }].map((l, i) => ({ ...l, at: 0.8 + i * 0.9, state: '' })) }],
      cards: [{ title: '주문 번호로 줄 고르기', cols: ['주문 번호', '메시지', '넣은 줄'], lines: timeline([[['7번', '주문', '1번 줄'], 0.4], [['8번', '주문', '2번 줄'], 0.8, '', ''], [['7번', '취소', '1번 줄'], 1.3, '순서 지킴'], [['9번', '주문', '2번 줄'], 1.7, '', '']]) }],
    },
    {
      kind: '개념', short: '발행과 구독', title: '한 번 알리면 필요한 곳이 듣습니다',
      body: ['주문이 들어왔다는 소식(“주문됨”)이 필요한 앱은 메일, 정산, 추천처럼 자꾸 늘어납니다. 서점 앱은 하나하나 부르는 대신 “주문됨”이라고 <strong>한 번만 알립니다</strong>. 소식이 필요한 앱은 미리 구독해 두고 받습니다.', '소식을 받을 앱이 새로 생겨도 서점 앱은 고치지 않습니다. 이것이 <strong>발행/구독</strong>(pub/sub)입니다.'],
      ...FAN, labels: { queue: '주문됨' }, packets: [copy('app', 'queue', 0, '7번 주문'), copy('queue', 'worker', 1.4, '7번 주문'), copy('queue', 'ledger', 1.4, '7번 주문')],
      cards: [{ title: '“주문됨”을 들은 앱', cols: ['앱', '하는 일'], lines: timeline([[['처리 앱', '메일 보내기'], 2.4], [['정산 앱', '매출에 더하기'], 2.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '손님께 먼저 답하고, 일은 차근차근',
      body: ['<dl class="terms"><dt>메시지 큐</dt><dd>나중에 할 일을 맡아 두는 줄</dd><dt>확인과 재시도</dt><dd>끝났다고 할 때까지 지우지 않습니다</dd><dt>멱등성</dt><dd>두 번 와도 결과는 한 번</dd><dt>발행/구독</dt><dd>한 번 알리면 여럿이 듣습니다</dd></dl>', '부품이 많아졌습니다. 많아진 만큼 어딘가는 늘 고장 나 있다고 생각해야 합니다.'],
      ...LINE, packets: along(['app', 'queue', 'worker'], 0, '메일', 'write'),
    },
  ],
};
