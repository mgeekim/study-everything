import { answer, ask } from '../../story.js';
import { fork, marked, row, still, timeline } from '../kit.js';
import { BOOK, cast, data, legend, missed, PAY, talk } from './kit.js';

const WATCH = cast(row('controller', 'server'));
const beat = (from, at) => data(from, 'controller', at, '박동');
const VOTE = cast({ things: { balancer: [0, 0], serverC: [-290, 0], serverB: [0, -290], server: [0, 290] }, links: [['balancer', 'serverC'], ['balancer', 'serverB'], ['balancer', 'server']] }, { balancer: '투표 받는 곳', server: '계산기 1', serverC: '계산기 2', serverB: '계산기 3' });
const ROADS = cast({ things: { server: [0, 0], cache: [-300, 0], balancer: [0, -300], svcB: [-300, -300] }, links: [['server', 'cache'], ['server', 'balancer'], ['cache', 'svcB'], ['balancer', 'svcB']] }, { cache: '느린 길', balancer: '빠른 길' });

export const detect = {
  id: 'detect',
  title: '멈춘 것을 알아채기',
  summary: '가용성, 결함과 실패, 핑과 하트비트, 감시, 상태 점검, 타임스탬프, 투표, 예외 감지',
  legend,
  steps: [
    {
      kind: '개념', short: '결함과 실패', title: '속의 잘못이 밖으로 드러나기까지',
      body: ['예약 서버와 예약 DB를 잇는 연결이 끊겼습니다. 아직 아무도 예약하지 않았으니 환자는 모릅니다. 이렇게 안에 생긴 잘못이 <strong>결함</strong>(fault)입니다. 잠시 뒤 환자가 예약하자 오류 화면이 떴습니다. 약속한 일을 못 하는 것이 밖에서 보이면 <strong>실패</strong>(failure)입니다.', '쓰고 싶을 때 쓸 수 있는 성질이 <strong>가용성</strong>(availability)입니다. 가용성 전술은 결함을 아예 없애겠다는 것이 아닙니다. <strong>결함이 실패로 번지기 전에</strong> 알아채고, 되살리고, 미리 막는 것입니다. 이 레슨은 첫 번째인 알아채기입니다.'],
      ...BOOK, packets: [ask('minji', 'server', 1.8, '예약'), missed('server', 'db', 3, '저장'), answer('server', 'minji', 4.4, '오류')], notes: [{ on: 'db', at: 0.5, text: '연결 끊김', tone: 'bad' }],
      cards: [{ title: '번져 가는 잘못', cols: ['때', '환자가 보기에'], lines: timeline([[['연결이 끊김', '아무 일 없음'], 0.5, '결함', 'checking'], [['예약 버튼을 누름', '오류 화면'], 5.4, '실패', 'bad']]) }],
    },
    {
      kind: '개념', short: '핑과 에코', title: '“거기 있니?” 하고 물어봅니다',
      body: ['감시자가 10초마다 예약 서버에 짧은 말을 보냅니다. 이것이 <strong>핑</strong>(ping)이고, 서버가 돌려주는 답이 <strong>에코</strong>(echo)입니다. 답이 오면 서버가 켜져 있고 오가는 길도 이어져 있다는 뜻입니다. 답이 오는 데 걸린 시간도 덤으로 알 수 있습니다.', '한 번 답이 없다고 바로 멈췄다고 하지는 않습니다. 잠깐 통신이 막혔을 수도 있으니 보통 <strong>몇 번 연달아</strong> 답이 없을 때 판단합니다.', '대가는 묻는 만큼 늘어나는 통신입니다. 그리고 답이 왔다는 것은 대답할 힘이 있다는 뜻일 뿐, <strong>예약을 제대로 받는다는 보장은 아닙니다.</strong>'],
      ...WATCH, packets: [...talk('controller', 'server', 0, '있니?', '응'), missed('controller', 'server', 3.4, '있니?'), missed('controller', 'server', 5, '있니?')], off: { server: 2.8 }, notes: [{ on: 'controller', at: 6.2, text: '멈췄다!', tone: 'bad' }],
      cards: [{ title: '감시자의 기록 (예)', cols: ['때', '에코'], lines: timeline([[['0초', '0.02초 만에 옴'], 2.2], [['10초', '없음'], 4.3, '한 번 더', 'checking'], [['20초', '없음'], 5.9, '멈춤으로 봄', 'bad']]) }],
    },
    {
      kind: '개념', short: '하트비트', title: '“나 살아 있어” 하고 먼저 알립니다',
      body: ['이번에는 방향이 반대입니다. 예약 서버가 심장이 뛰듯 일정한 간격으로 “살아 있음”을 보냅니다. 이것이 <strong>하트비트</strong>(heartbeat)입니다. 감시자는 묻지 않고 듣기만 하다가, 와야 할 신호가 오지 않으면 멈췄다고 봅니다. 물어보는 쪽이 없으니 오가는 말이 핑의 절반입니다. 예약 데이터를 보내는 김에 함께 실어 보내기도 합니다.', '간격은 어떻게 정할까요? 1초마다 보내면 빨리 알아채지만 통신이 늘고, 잠깐 늦은 것을 멈췄다고 착각하기 쉽습니다. 1분마다 보내면 조용하지만 <strong>멈춘 줄 모르는 시간이 길어집니다.</strong>'],
      ...WATCH, legend: { write: '살아 있다는 신호' }, packets: [0, 1.2, 2.4].map((t) => beat('server', t)), off: { server: 3.5 }, notes: [{ on: 'controller', at: 5.8, text: '소식이 없다', tone: 'bad' }],
      cards: [{ title: '5초마다 보내기로 했을 때 (예)', cols: ['때', '신호'], lines: timeline([[['0초', '옴'], 1], [['5초', '옴'], 2.2], [['10초', '옴'], 3.4], [['15초', '안 옴'], 4.7, '늦나?', 'checking'], [['20초', '안 옴'], 5.8, '멈춤으로 봄', 'bad']]) }],
    },
    {
      kind: '개념', short: '감시', title: '흩어진 소식을 한곳에 모읍니다',
      body: ['예약 서버만 살펴서는 모자랍니다. 알림 서버가 멈추면 환자가 진료 시간을 잊습니다. <strong>감시</strong>(monitor)는 여러 부분의 상태를 한곳에 모아 지켜보는 부품을 두는 전술입니다. 핑이나 하트비트로 들은 소식을 모아, 이상하면 사람을 부르거나 되살리는 일을 시작합니다.', '치를 것은 <strong>감시자도 멈출 수 있다</strong>는 점입니다. 감시자가 멈추면 사방이 조용합니다. 아무 일이 없어서 조용한지 구별할 수 없으니, 감시자도 다른 감시자가 살피게 합니다.'],
      ...cast(fork('controller', 'svcB', 'server')), legend: { write: '살아 있다는 신호' }, packets: [beat('svcB', 0), beat('server', 0.5), beat('server', 3)], off: { svcB: 1.6 }, notes: [{ on: 'controller', at: 4.2, text: '당직자 부름' }],
      cards: [{ title: '감시자가 보는 판', cols: ['무엇', '마지막 소식'], lines: [{ cells: ['예약 서버', '-'], then: [{ at: 1.5, state: 'new', cells: ['예약 서버', '방금'] }] }, { cells: ['알림 서버', '-'], then: [{ at: 1, state: 'new', cells: ['알림 서버', '방금'] }, { at: 4, state: 'bad', cells: ['알림 서버', '30초 전'], note: '이상함' }] }] }],
    },
    {
      kind: '개념', short: '상태 점검', title: '살아 있어도 아픈지 봅니다',
      body: ['서버가 “응” 하고 대답은 하는데 디스크가 거의 찼다면 곧 예약을 저장하지 못합니다. <strong>상태 점검</strong>(condition monitoring)은 디스크, 메모리, 기다리는 요청 수처럼 <strong>설계할 때 “이 안에 있을 것”이라고 생각한 조건</strong>이 지켜지는지 보는 전술입니다.', '값만 볼 것이 아니라 결과가 말이 되는지도 봅니다. 진료 시각이 새벽 3시로 저장됐다면 숫자는 멀쩡해도 어딘가 잘못됐습니다. 이런 확인을 <strong>상식 확인</strong>(sanity checking)이라고 합니다.', '대가는 점검하는 데 드는 시간과, 기준을 너무 빡빡하게 잡았을 때 쏟아지는 헛경보입니다.'],
      ...WATCH, packets: talk('controller', 'server', 0, '몸은 어때?', '점검표'),
      cards: [{ title: '예약 서버의 점검표 (예)', cols: ['무엇을', '지금', '기준'], lines: timeline([[['메모리', '61%', '80% 아래'], 2.4], [['디스크', '96%', '90% 아래'], 3, '곧 참', 'bad'], [['기다리는 요청', '12건', '100건 아래'], 3.6], [['새 예약의 시각', '03:00', '09~18시'], 4.2, '말이 안 됨', 'bad']]) }],
    },
    {
      kind: '개념', short: '타임스탬프', title: '뒤바뀐 순서를 알아챕니다',
      body: ['환자가 예약했다가 바로 취소했습니다. 예약 서버는 소식 둘을 알림 서버에 차례로 보냈는데, 길이 달라 <strong>취소가 먼저 도착</strong>했습니다. 알림 서버가 온 순서대로 믿으면, 취소한 진료를 “내일 오세요”라고 알립니다.', '그래서 소식마다 일어난 시각이나 순번을 적습니다. 이것이 <strong>타임스탬프</strong>(timestamp)입니다. 2번을 받은 뒤에 1번이 오면 옛 소식임을 알고 버립니다.', '서버마다 시계가 조금씩 어긋나므로, 서로 다른 서버의 시각은 그대로 견줄 수 없습니다. 순서만 중요하면 시각보다 <strong>1, 2, 3처럼 늘어나는 순번</strong>이 안전합니다.'],
      ...ROADS, packets: [data('server', 'cache', 0, '1 예약'), data('server', 'balancer', 0.7, '2 취소'), data('balancer', 'svcB', 1.9, '2 취소'), data('cache', 'svcB', 3.8, '1 예약')], notes: [{ on: 'cache', at: 1.1, until: 3.7, text: '밀려 있음' }, { on: 'svcB', at: 4.9, text: '옛 소식은 버림' }],
      cards: [{ title: '알림 서버가 받은 순서', cols: ['순번', '소식', '한 일'], lines: timeline([[['2', '취소', '알림을 지움'], 2.9], [['1', '예약', '하지 않음'], 4.8, '2보다 옛것', 'passed']]) }],
    },
    {
      kind: '개념', short: '투표', title: '셋에게 시키고 많은 쪽을 믿습니다',
      body: ['멈춘 서버는 티가 나지만, <strong>멀쩡하게 틀린 답을 내는 서버</strong>는 알아채기 어렵습니다. 검사 전에 몇 시간 굶어야 하는지 계산하는 일이라면 틀려서는 안 됩니다. 그래서 같은 계산을 셋에게 시키고 답을 견줍니다. 이것이 <strong>투표</strong>(voting)입니다. 하나가 다르면 많은 쪽을 쓰고, 다른 하나를 고장으로 봅니다.', '비용이 세 배로 듭니다. 게다가 셋이 똑같은 프로그램이면 <strong>같은 실수를 똑같이</strong> 합니다. 프로그램의 잘못까지 잡으려면 서로 다른 방법으로 만들어야 해서 더 비쌉니다. 그래서 비행기처럼 틀리면 큰일 나는 곳에 주로 씁니다.'],
      ...VOTE, packets: [...['server', 'serverC', 'serverB'].map((id) => ask('balancer', id, 0, '몇 시간?')), answer('server', 'balancer', 1.3, '8'), answer('serverC', 'balancer', 1.8, '8'), answer('serverB', 'balancer', 2.3, '3')], notes: [{ on: 'balancer', at: 3.6, text: '8시간으로' }],
      cards: [{ title: '모인 답 (예)', cols: ['누가', '답'], lines: timeline([[['계산기 1', '8시간'], 2.3], [['계산기 2', '8시간'], 2.8], [['계산기 3', '3시간'], 3.3, '혼자 다름', 'bad']]) }],
    },
    {
      kind: '개념', short: '예외 감지', title: '일하다가 걸린 자리에서 압니다',
      body: ['밖에서 살피는 것 말고, <strong>일을 하던 프로그램이 스스로</strong> 이상을 알아챌 수도 있습니다. 평소의 흐름을 끊는 일을 예외라고 하고, 이것을 잡아내는 전술이 <strong>예외 감지</strong>(exception detection)입니다.', '예약 서버가 결제 회사에 물었는데 답이 없습니다. 끝없이 기다리면 그 요청이 자리를 차지합니다. 그래서 3초를 넘기면 예외로 봅니다. 이것이 <strong>타임아웃</strong>(timeout)입니다.', '조심할 것은 “답을 못 받음”이 “결제 안 됨”은 아니라는 점입니다. 결제는 됐는데 답만 사라졌을 수도 있어, <strong>같은 번호로 다시 확인</strong>해야 합니다.'],
      ...PAY, packets: [ask('server', 'gateway', 0, '7번 결제')], notes: [{ on: 'gateway', at: 1.2, text: '답이 없음', tone: 'bad' }, { on: 'server', at: 3.6, text: '3초 지남' }],
      code: {
        JavaScript: 'try {\n  await fetch(payUrl, {\n    signal: AbortSignal.timeout(3000),\n  });\n} catch (e) { // 시간이 지나면 여기로\n  checkLater(7); }',
        Python: 'try:\n  urlopen(pay_url, timeout=3)\nexcept OSError:  # 시간이 지나면 여기로\n  check_later(7)',
        Java: 'try {\n  var call = payUrl.openConnection();\n  call.setConnectTimeout(3000);\n  call.setReadTimeout(3000);\n  call.getInputStream();\n} catch (IOException e) { // 시간이 지나면\n  checkLater(7); }',
        Kotlin: 'try {\n  val call = payUrl.openConnection()\n  call.connectTimeout = 3000\n  call.readTimeout = 3000\n  call.getInputStream()\n} catch (e: IOException) { // 지나면 여기로\n  checkLater(7) }',
      },
    },
    {
      kind: '요약', short: '정리', title: '무엇이 잘못될지에 따라 고릅니다',
      body: ['<dl class="terms"><dt>핑/에코, 하트비트</dt><dd>멈췄는지 물어보거나, 살아 있다고 먼저 알리기</dd><dt>감시, 상태 점검</dt><dd>소식을 한곳에 모으고, 조건이 지켜지는지 보기</dd><dt>타임스탬프, 투표</dt><dd>뒤바뀐 순서와 틀린 답을 알아채기</dd><dt>예외 감지</dt><dd>일하던 프로그램이 스스로 이상을 알아채기</dd></dl>', '알아채기만 해서는 환자가 예약할 수 없습니다. 이제 <strong>누가 대신 일할지, 무엇부터 되살릴지</strong> 정해야 합니다.'],
      ...WATCH, legend: { write: '살아 있다는 신호' }, packets: [beat('server', 0), beat('server', 1.2)], off: { server: 2.4 }, notes: [{ on: 'controller', at: 3.4, text: '알아챔' }],
      cards: [{ title: '걱정거리와 전술', cols: ['걱정', '전술'], lines: marked([[['서버가 멈춤', '하트비트'], 3.4, '이번 일', 'checking']]).concat(still(['디스크가 참', '상태 점검'], ['소식이 뒤바뀜', '타임스탬프'], ['답이 틀림', '투표'], ['답이 안 옴', '타임아웃'])) }],
    },
  ],
};
