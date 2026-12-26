import { answer, ask } from '../../story.js';
import { along, marked, row, stack, timeline } from '../kit.js';
import { BOOK, cast, data, legend, missed, PAIR } from './kit.js';

const RETURN = { ...PAIR, labels: { ...PAIR.labels, serverB: '일하는 서버', server: '고친 서버' } };
const TWO = cast(row('serverB', 'server'), { serverB: '일하는 서버', server: '고친 서버' });

export const prevent = {
  id: 'prevent',
  title: '다시 들이고 미리 막기',
  summary: '섀도, 상태 맞추기, 단계적 재시작, 서비스에서 빼기, 트랜잭션, 예측, 예외 막기',
  legend,
  steps: [
    {
      kind: '문제', short: '바로 맡기면', title: '고친 서버가 또 쓰러졌습니다',
      body: ['멈췄던 예약 서버를 고쳐 바로 환자의 요청을 맡겼습니다. 그런데 고친 줄 알았던 잘못이 남아 있어 30초 만에 또 멈췄습니다. 멈춰 있던 동안 들어온 예약도 몰라서, 이미 찬 시간을 “비어 있다”고 답했습니다.', '고친 서버를 다시 일하게 하는 것도 하나의 위험한 일입니다. 가용성 전술은 이 순간을 <strong>되돌아오기</strong>(reintroduction)라고 따로 다룹니다. 물어볼 것은 둘입니다. <strong>정말 고쳐졌나? 그동안의 일을 아나?</strong>'],
      ...RETURN, packets: [...along(['customer', 'balancer', 'server'], 0, '10시 되나?'), answer('server', 'balancer', 2.4, '비었음'), answer('balancer', 'customer', 3.6, '비었음')], off: { server: 4.8 }, notes: [{ on: 'server', at: 4.8, text: '또 멈춤', tone: 'bad' }],
      cards: [{ title: '10시 자리', cols: ['누가 아는 것', '10시'], lines: marked([[['일하는 서버', '찼음'], 2.4, '맞음'], [['고친 서버', '비었음'], 2.4, '옛날 기록', 'bad']]) }],
    },
    {
      kind: '해결', short: '섀도', title: '답은 버리고 연습만 시킵니다',
      body: ['고친 서버에 진짜 예약 요청을 똑같이 보내되, 그 답은 <strong>환자에게 보내지 않고</strong> 일하는 서버의 답과 견주기만 합니다. 며칠 동안 답이 같고 멈추지 않으면 그때 정식으로 맡깁니다. 그림자처럼 따라 하게 한다고 해서 <strong>섀도</strong>(shadow)라고 합니다.', '대가는 연습하는 동안에도 서버 한 대 값이 든다는 것입니다. 그리고 연습하는 서버가 <strong>문자를 보내거나 결제를 하면 안 됩니다.</strong> 환자가 문자를 두 통 받게 됩니다. 바깥으로 나가는 일은 막아 두고 연습시킵니다.'],
      ...RETURN, packets: [ask('customer', 'balancer', 0, '예약'), ask('balancer', 'serverB', 1.2, '예약'), ask('balancer', 'server', 1.2, '연습용'), answer('serverB', 'balancer', 2.5, '됨'), { ...answer('server', 'balancer', 2.9, '됨'), stop: 0.75 }, answer('balancer', 'customer', 3.8, '됨')], notes: [{ on: 'balancer', at: 3.8, text: '답이 같음' }],
      cards: [{ title: '연습 성적 (예)', cols: ['', '일하는 서버', '고친 서버'], lines: timeline([[['예약 답', '됨', '됨'], 3.8, '같음'], [['환자에게', '보냄', '보내지 않음'], 4.2, '연습 중', 'passed']]) }],
    },
    {
      kind: '해결', short: '상태 맞추기', title: '없는 동안의 일을 알려 줍니다',
      body: ['고친 서버는 자기가 멈춘 시각까지만 압니다. 일하는 서버가 <strong>그 뒤에 바뀐 것</strong>을 보내 두 서버의 기록을 같게 만듭니다. 이것이 <strong>상태 맞추기</strong>(state resynchronization)입니다. 앞에서 본 핫과 웜 여분이 늘 하던 일이기도 합니다.', '전부 다시 보내면 확실하지만 오래 걸리고, 빠진 것만 보내면 빠르지만 <strong>무엇이 빠졌는지 알아낼 순번</strong>이 있어야 합니다. 보내는 동안에도 예약은 계속 들어오므로, 다 따라잡은 뒤에 맡깁니다.'],
      ...TWO, packets: [ask('server', 'serverB', 0, '41번 뒤로?'), data('serverB', 'server', 1.4, '42번'), data('serverB', 'server', 2.3, '43번'), data('serverB', 'server', 3.2, '44번')], notes: [{ on: 'server', at: 4.5, text: '다 따라잡음' }],
      cards: [{ title: '고친 서버의 예약 기록', cols: ['순번', '바뀐 일'], lines: [{ cells: ['41', '9시 예약'] }, ...timeline([[['42', '10시 예약'], 2.4, '받음'], [['43', '11시 예약'], 3.3, '받음'], [['44', '9시 취소'], 4.2, '받음']])] }],
    },
    {
      kind: '개념', short: '단계적 재시작', title: '작은 것부터 다시 켭니다',
      body: ['이상하면 껐다 켜는 것이 잘 통할 때가 많습니다. 그런데 처음부터 서버를 통째로 껐다 켜면 멀쩡한 예약까지 몇 분 멈춥니다. 그래서 <strong>가장 작은 것부터</strong> 다시 켜 보고, 안 되면 조금 더 큰 것을 다시 켭니다. 이것이 <strong>단계적 재시작</strong>(escalating restart)입니다.', '대가는 만들 때 치릅니다. 예약 기능만 따로 다시 켤 수 있으려면 <strong>부분끼리 얽혀 있지 않아야</strong> 합니다. 또 작은 재시작을 되풀이하느라 시간을 다 쓰지 않도록, 몇 번 해 보고 다음 단계로 갈지 정합니다.'],
      things: {}, trays: [stack('다시 켜는 것', [0, 0], [{ cells: ['예약 기능'], then: [{ at: 0.6, state: 'checking' }, { at: 1.5, state: 'bad' }] }, { cells: ['예약 앱'], then: [{ at: 2, state: 'checking' }, { at: 3.2, state: 'new' }] }, { cells: ['서버 전체'], state: 'passed' }])],
      cards: [{ title: '어디까지 다시 켤까 (예)', cols: ['다시 켜는 것', '멈추는 시간'], lines: [{ cells: ['예약 기능', '0.1초'], then: [{ at: 0.6, state: 'checking' }, { at: 1.5, state: 'bad', note: '그대로임' }] }, { cells: ['예약 앱', '5초'], then: [{ at: 2, state: 'checking' }, { at: 3.2, state: 'new', note: '나음' }] }, { cells: ['서버 전체', '3분'], then: [{ at: 3.2, state: 'passed', note: '안 해도 됨' }] }] }],
    },
    {
      kind: '개념', short: '서비스에서 빼기', title: '쓰러지기 전에 잠시 쉬게 합니다',
      body: ['이제부터는 결함이 실패가 되기 전에 막는 전술입니다. 예약 서버가 메모리를 조금씩 흘려 일주일쯤 지나면 멈춥니다. 그렇다면 사흘마다 손님이 적은 새벽에 <strong>일부러 한 대씩 빼서</strong> 다시 켜면 됩니다. 이것이 <strong>서비스에서 빼기</strong>(removal from service)입니다.', '빼는 순서가 있습니다. 먼저 새 요청을 보내지 않고, 하던 일이 끝나기를 기다린 뒤에 끕니다. 빼 둔 동안 <strong>남은 서버가 모든 요청을 견뎌야</strong> 하고, 메모리가 새는 까닭을 찾는 일은 여전히 남아 있습니다.'],
      ...PAIR, packets: [...along(['customer', 'balancer', 'server'], 0, '예약 1'), ...along(['customer', 'balancer', 'serverB'], 3, '예약 2')], off: { server: [3.2, 5.6] }, notes: [{ on: 'server', at: 2.3, until: 3.4, text: '새 일은 그만' }, { on: 'server', at: 5.6, text: '말끔해짐' }],
      cards: [{ title: '예약 서버 2의 메모리 (예)', cols: ['때', '쓰는 양'], lines: timeline([[['사흘째', '78%'], 0.4, '', 'checking'], [['뺀 뒤', '꺼짐'], 3.2, '아무도 모름', 'passed'], [['다시 넣음', '31%'], 5.6, '막음']]) }],
    },
    {
      kind: '개념', short: '트랜잭션', title: '모두 되거나, 모두 안 되거나',
      body: ['예약 하나를 저장하려면 “10시를 찬 것으로 바꾸기”와 “예약 적기”를 함께 해야 합니다. 앞의 것만 하고 서버가 멈추면, <strong>아무도 예약하지 않았는데 자리는 찬</strong> 이상한 상태가 남습니다.', '<strong>트랜잭션</strong>(transaction)은 여러 변경을 하나로 묶어, 끝까지 되면 모두 남기고 중간에 멈추면 하나도 남기지 않습니다. 반쯤 된 상태가 아예 생기지 않으니 고칠 일도 없습니다.', '대가는 속도입니다. 묶인 일이 끝날 때까지 같은 자리를 바꾸려는 다른 예약이 기다립니다. 결제 회사처럼 <strong>남의 시스템까지 하나로 묶기는 어려워서</strong>, 그때는 취소를 따로 보내는 방법을 씁니다.'],
      ...BOOK, packets: [ask('minji', 'server', 0, '10시 예약'), data('server', 'db', 1.3, '자리 참'), missed('server', 'db', 2.9, '예약 적기', 0.4)], off: { server: 3.2 }, notes: [{ on: 'db', at: 4.2, text: '없던 일로' }],
      cards: [{ title: '묶음 하나 안의 두 변경', cols: ['변경', '상태'], lines: [{ cells: ['10시를 찬 것으로', '임시로 적음'], at: 2.3, state: 'checking', then: [{ at: 4.2, state: 'lost', cells: ['10시를 찬 것으로', '되돌림'], note: '빈자리' }] }, { cells: ['예약 적기', '오지 않음'], at: 3.4, state: 'bad', note: '멈춤' }] }],
    },
    {
      kind: '개념', short: '예측', title: '지금 추세라면 언제 멈출까',
      body: ['디스크가 하루에 2%씩 찹니다. 지금 84%라면 8일 뒤에 가득 찹니다. 아직 아무 고장도 없지만 <strong>지난 값의 움직임으로 앞날을 내다보고</strong> 미리 손을 쓰는 전술이 <strong>예측 모델</strong>(predictive model)입니다. 앞 레슨의 상태 점검이 “지금 괜찮은가”를 본다면, 예측은 “이대로 두면 언제 안 괜찮은가”를 봅니다.', '예측은 틀릴 수 있습니다. 독감 철이 되면 예약이 갑자기 늘어 사흘 만에 찰 수도 있습니다. 그래서 예측에만 기대지 않고 <strong>한계를 넘으면 울리는 경보도</strong> 함께 둡니다.'],
      things: {}, trays: [{ label: '날마다 찬 정도', at: [0, 0], lines: ['80', '82', '84'].map((n, i) => ({ cells: [n], at: 0.3 + i * 0.6, state: '' })).concat([{ cells: ['86'], at: 2.4, state: 'checking' }, { cells: ['…'], at: 2.9, state: 'checking' }, { cells: ['100'], at: 3.4, state: 'bad' }]) }],
      cards: [{ title: '디스크 내다보기 (예)', cols: ['날', '찬 정도'], lines: timeline([[['그제', '80%'], 0.3, '', ''], [['어제', '82%'], 0.9, '', ''], [['오늘', '84%'], 1.5, '', ''], [['8일 뒤', '100%'], 3.4, '예측', 'bad'], [['이번 주', '옛 기록 옮기기'], 4.2, '미리 막음']]) }],
    },
    {
      kind: '개념', short: '예외 막기', title: '예외가 될 일을 평소의 일로',
      body: ['한 환자가 생일 칸에 “2월 30일”을 넣자 예약 서버가 계산하다 멈췄습니다. 막는 길은 둘입니다. 하나는 <strong>그런 값이 아예 들어올 수 없게</strong> 달력에서 고르게 하는 것입니다. 예외가 생길 틈을 없애는 <strong>예외 막기</strong>(exception prevention)입니다.', '다른 하나는 예외로 여기던 일을 <strong>평소에 다루는 일로 끌어안는 것</strong>입니다. 결제 회사가 답이 없으면 오류를 내는 대신 “병원에서 결제”로 예약을 받습니다. 이것을 <strong>다룰 수 있는 범위 넓히기</strong>(increase competence set)라고 합니다.', '범위를 넓힐수록 코드와 시험할 경우가 늘어납니다. 드물고 다시 하면 되는 일까지 끌어안지는 않습니다.'],
      ...cast(row('minji', 'server', 'gateway')), packets: [ask('minji', 'server', 0, '예약'), missed('server', 'gateway', 1.2, '결제'), answer('server', 'minji', 3.4, '예약됨')], off: { gateway: 0.6 }, notes: [{ on: 'server', at: 2.3, text: '병원에서 결제' }],
      cards: [{ title: '뜻밖의 일을 막는 두 길', cols: ['일', '바꾼 것'], lines: timeline([[['없는 날짜 입력', '달력에서만 고름'], 0.4, '안 생김'], [['결제 회사가 멈춤', '병원에서 결제'], 2.3, '평소의 일']]) }],
    },
    {
      kind: '요약', short: '정리', title: '들일 때는 확인하고, 평소에는 막습니다',
      body: ['<dl class="terms"><dt>섀도, 상태 맞추기</dt><dd>연습시켜 보고, 빠진 기록을 채운 뒤 맡김</dd><dt>단계적 재시작</dt><dd>작은 것부터 다시 켜 봄</dd><dt>서비스에서 빼기, 예측</dt><dd>쓰러지기 전에 쉬게 하고, 앞날을 내다봄</dd><dt>트랜잭션</dt><dd>반쯤 된 상태가 남지 않게 묶음</dd><dt>예외 막기</dt><dd>생길 틈을 없애거나 평소의 일로 다룸</dd></dl>', '이제 예약 서비스는 쉽게 멈추지 않습니다. 그런데 월요일 아침 9시, 멈춘 것은 없는데 <strong>모두가 느리다고</strong> 합니다.'],
      ...PAIR, packets: [...along(['customer', 'balancer', 'serverB'], 0, '예약 1'), ...along(['customer', 'balancer', 'server'], 0.6, '예약 2')], notes: [{ on: 'balancer', at: 3.2, text: '왜 느리지?', tone: 'bad' }],
      cards: [{ title: '가용성 전술의 세 갈래', cols: ['갈래', '묻는 것'], lines: timeline([[['알아채기', '지금 멈췄나?'], 0.6], [['되살리기', '누가 이어받나?'], 1.2], [['미리 막기', '안 멈추게 할 수 있나?'], 1.8]]) }],
    },
  ],
};
