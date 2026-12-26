import { answer, ask } from '../../story.js';
import { along, fork, marked, still, timeline } from '../kit.js';
import { BOOK, cast, data, legend, missed, PAY } from './kit.js';

// 로드 밸런서 뒤의 일하는 서버와 여분
const SPARE = cast({ things: { minji: [0, 310], balancer: [0, 0], serverB: [-290, 0], server: [0, -290] }, links: [['minji', 'balancer'], ['balancer', 'serverB'], ['balancer', 'server']] }, { serverB: '여분', server: '예약 서버' });
const COPY = cast({ things: { minji: [0, 0], serverB: [-300, 0], server: [0, -300] }, links: [['minji', 'server'], ['minji', 'serverB'], ['server', 'serverB']] }, { serverB: '여분' });

export const recover = {
  id: 'recover',
  title: '고장에서 되살리기',
  summary: '핫, 웜, 콜드 여분, 재시도, 기능 줄이기, 재구성, 롤백',
  legend,
  steps: [
    {
      kind: '문제', short: '하나뿐이면', title: '고치는 동안 아무도 예약을 못 합니다',
      body: ['새벽 3시에 예약 서버가 멈췄고, 감시자는 20초 만에 알아챘습니다. 하지만 대신할 서버가 없습니다. 당직자가 일어나 서버를 다시 켜기까지 40분이 걸렸고, 그동안 환자는 모두 오류 화면을 봤습니다.', '알아채는 시간을 20초에서 10초로 줄여도 40분은 거의 그대로입니다. 이 레슨에서 줄이려는 것은 <strong>알아챈 다음 다시 쓸 수 있을 때까지의 시간</strong>입니다.'],
      ...BOOK, packets: [missed('minji', 'server', 0.8, '예약'), missed('minji', 'server', 2.2, '예약'), ...along(['minji', 'server', 'db'], 4.4, '예약')], off: { server: [0.4, 4] }, notes: [{ on: 'server', at: 4, text: '다시 켜짐' }],
      cards: [{ title: '그날 새벽 (예)', cols: ['시각', '일'], lines: timeline([[['3:00:00', '서버가 멈춤'], 0.4, '', 'bad'], [['3:00:20', '감시자가 알아챔'], 1.6, '', 'checking'], [['3:40:00', '당직자가 다시 켬'], 4, '40분 멈춤']]) }],
    },
    {
      kind: '해결', short: '핫 여분', title: '둘이 늘 같은 일을 합니다',
      body: ['예약 서버와 똑같은 서버를 하나 더 두고, 들어온 예약을 <strong>둘 모두에게</strong> 보냅니다. 둘이 같은 일을 하니 아는 것도 같습니다. 하나가 멈추면 다른 하나가 바로 이어받습니다. 대신할 것을 미리 두는 전술이 <strong>여분</strong>(redundant spare)이고, 이렇게 늘 함께 일하는 여분을 핫 여분(hot spare)이라고 합니다.', '가장 빨리 되살아나는 대신 가장 비쌉니다. <strong>평소에도 두 배로 일하면서</strong> 예약은 한 대만큼만 받습니다.'],
      ...SPARE, packets: [ask('minji', 'balancer', 0, '예약 1'), ask('balancer', 'serverB', 1.2, '예약 1'), ask('balancer', 'server', 1.2, '예약 1'), ask('minji', 'balancer', 3.4, '예약 2'), missed('balancer', 'server', 4.6, '예약 2'), ask('balancer', 'serverB', 4.6, '예약 2')], off: { server: 3 }, notes: [{ on: 'serverB', at: 5.7, text: '바로 이어받음' }],
      cards: [{ title: '두 서버가 아는 예약', cols: ['예약 서버', '여분'], lines: timeline([[['예약 1', '예약 1'], 2.2, '똑같음'], [['멈춤', '예약 2'], 5.6, '끊김 없음']]) }],
    },
    {
      kind: '개념', short: '웜과 콜드', title: '얼마나 준비해 둘지가 값을 정합니다',
      body: ['여분을 조금 덜 바쁘게 둘 수도 있습니다. <strong>웜 여분</strong>(warm spare)은 켜져 있지만 예약을 받지 않고, 일하는 서버가 <strong>가끔 보내 주는 상태</strong>만 받아 둡니다. 대신 나설 때 마지막으로 받은 뒤의 일은 모르므로, 그만큼을 기록에서 찾아 채워야 합니다. 그림에서는 예약 3이 그렇습니다.', '<strong>콜드 여분</strong>(cold spare)은 꺼 둔 서버입니다. 평소에는 거의 돈이 들지 않지만, 켜고 상태를 읽어 들이는 동안 환자가 기다립니다.', '늘 핫 여분이 좋은 것은 아닙니다. 하루 통계를 내는 서버라면 10분 멈춰도 괜찮으니 콜드로 충분합니다.'],
      ...COPY, packets: [ask('minji', 'server', 0, '예약 1, 2'), data('server', 'serverB', 1.3, '1, 2'), ask('minji', 'server', 2.6, '예약 3'), ask('minji', 'serverB', 4.6, '예약 4')], off: { server: 3.9 }, notes: [{ on: 'serverB', at: 5.7, text: '3번을 모름', tone: 'bad' }],
      cards: [{ title: '여분의 세 가지 (예)', cols: ['여분', '이어받기까지', '평소 비용'], lines: still(['핫', '1초 안', '두 배'], ['웜', '몇 초~몇 분', '조금 적음'], ['콜드', '몇 분~몇십 분', '아주 적음']) }],
    },
    {
      kind: '개념', short: '재시도', title: '잠깐의 문제라면 다시 해 봅니다',
      body: ['결제 회사에 보낸 요청이 실패했습니다. 통신이 0.5초 끊겼을 뿐이라면 다시 보내면 됩니다. 이것이 <strong>재시도</strong>(retry)입니다. 여분을 두는 것보다 훨씬 싸지만, <strong>금방 지나갈 문제일 때만</strong> 통합니다.', '모두가 바로바로 다시 보내면 겨우 살아나던 상대가 또 쓰러집니다. 그래서 1초, 2초, 4초처럼 쉬는 시간을 늘리고, 몇 번까지만 하고 그만둡니다.', '돈처럼 두 번 하면 안 되는 일은 요청에 번호를 붙입니다. 받는 쪽이 <strong>같은 번호를 두 번 처리하지 않아야</strong> 마음 놓고 다시 보낼 수 있습니다. 카드 번호가 틀려서 거절된 것이라면 다시 보내도 똑같으니 하지 않습니다.'],
      ...PAY, packets: [missed('server', 'gateway', 0, '7번 결제'), missed('server', 'gateway', 1.7, '7번 결제'), ask('server', 'gateway', 4, '7번 결제'), answer('gateway', 'server', 5.2, '됨')], notes: [{ on: 'gateway', at: 0.3, until: 3.6, text: '통신 끊김', tone: 'bad' }],
      cards: [{ title: '7번 결제 (예)', cols: ['몇 번째', '앞에서 쉰 시간'], lines: timeline([[['1번째', '-'], 0.8, '실패', 'bad'], [['2번째', '1초'], 2.5, '실패', 'bad'], [['3번째', '2초'], 6.2, '성공']]) }],
    },
    {
      kind: '개념', short: '기능 줄이기', title: '모두 지킬 수 없으면 중요한 것만',
      body: ['예약 DB가 힘에 부쳐 모든 요청이 느려졌습니다. 이때 병원 추천과 지난 통계를 잠시 끄면 예약은 계속 받을 수 있습니다. 덜 중요한 기능을 내려놓고 중요한 기능을 지키는 전술이 <strong>기능 줄이기</strong>(graceful degradation)입니다.', '환자에게는 추천 자리에 “잠시 보여 드릴 수 없어요”라고 알립니다. 아무 말 없이 비워 두면 고장으로 보입니다.', '하려면 <strong>무엇이 덜 중요한지 미리</strong> 병원과 정해 두고, 따로 끌 수 있게 만들어야 합니다. 사고가 난 새벽에 정하려면 늦습니다. 끈 상태도 평소에 시험해 봐야 합니다.'],
      ...cast(fork('server', 'svcB', 'db'), { svcB: '추천 서버' }), packets: [ask('server', 'svcB', 0, '추천?'), ask('server', 'db', 0.4, '예약'), ask('server', 'db', 3.4, '예약'), answer('db', 'server', 4.6, '저장됨')], off: { svcB: 2.6 }, notes: [{ on: 'db', at: 1.5, until: 3, text: '힘에 부침', tone: 'bad' }, { on: 'svcB', at: 2.6, text: '일부러 끔' }],
      cards: [{ title: '병원과 정해 둔 순서 (예)', cols: ['기능', '중요도'], lines: [{ cells: ['예약과 취소', '꼭 지킴'], then: [{ at: 4.4, state: 'new', note: '계속 됨' }] }, { cells: ['진료 전 알림', '늦어도 됨'], then: [{ at: 3, state: 'checking', note: '천천히' }] }, { cells: ['병원 추천', '없어도 됨'], then: [{ at: 2.6, state: 'lost', note: '끔' }] }] }],
    },
    {
      kind: '개념', short: '재구성', title: '남은 서버끼리 일을 다시 나눕니다',
      body: ['서버 1은 예약을, 서버 2는 알림과 통계를 맡고 있었습니다. 서버 1이 멈추자 서버 2가 예약을 넘겨받고, 자리가 모자라 통계는 쉬게 했습니다. 이렇게 <strong>살아남은 자원에 맡은 일을 다시 나누는</strong> 전술이 <strong>재구성</strong>(reconfiguration)입니다.', '여분처럼 노는 서버를 두지 않아도 되는 대신, 평소에 빈자리가 조금은 있어야 합니다. 서버 2가 이미 꽉 차 있었다면 <strong>예약을 넘겨받다가 함께 쓰러집니다.</strong>'],
      things: {}, trays: [
        { label: '서버 1', at: [0, 0], slots: 3, lines: [{ cells: ['예약'], then: [{ at: 1, state: 'lost' }] }] },
        { label: '서버 2', at: [0, -190], slots: 3, back: true, lines: [{ cells: ['알림'] }, { cells: ['통계'], then: [{ at: 2, state: 'passed' }] }, { cells: ['예약'], at: 3, state: 'new' }] },
      ],
      cards: [{ title: '누가 무엇을 하나', cols: ['일', '맡은 곳'], lines: [{ cells: ['예약', '서버 1'], then: [{ at: 1, state: 'bad', cells: ['예약', '없음'], note: '멈춤' }, { at: 3, state: 'new', cells: ['예약', '서버 2'], note: '넘겨받음' }] }, { cells: ['알림', '서버 2'] }, { cells: ['통계', '서버 2'], then: [{ at: 2, state: 'passed', cells: ['통계', '없음'], note: '쉼' }] }] }],
    },
    {
      kind: '개념', short: '롤백', title: '멀쩡했던 때로 돌아갑니다',
      body: ['예약표를 한꺼번에 고치는 작업이 중간에 잘못되어 표가 엉망이 됐습니다. 어디가 틀렸는지 하나씩 찾는 대신, 멀쩡했을 때 남겨 둔 모습으로 통째로 되돌립니다. 이것이 <strong>롤백</strong>(rollback)입니다.', '되돌아갈 자리를 <strong>미리 저장해 두어야</strong> 합니다. 자주 저장하면 잃는 것이 적지만 저장하는 데 시간과 자리가 들고, 드물게 저장하면 그 반대입니다.', '저장한 뒤에 들어온 예약은 함께 사라지므로 기록에서 찾아 다시 넣습니다. 이미 환자에게 보낸 문자처럼 <strong>밖으로 나간 일은 롤백으로 없앨 수 없습니다.</strong> 사과 문자를 따로 보내야 합니다.'],
      things: {}, trays: [{ label: '예약표의 모습', at: [0, 0], lines: [{ cells: ['9시'], state: 'passed' }, { cells: ['10시'], then: [{ at: 3, state: 'checking' }, { at: 3.8, state: 'new' }] }, { cells: ['11시'], at: 0.6, state: 'bad', then: [{ at: 3, state: 'lost' }] }] }],
      cards: [{ title: '예약표를 저장한 때', cols: ['때', '예약표'], lines: [{ cells: ['9시', '저장해 둠'], state: 'passed' }, { cells: ['10시', '저장해 둠'], then: [{ at: 3.8, state: 'new', note: '여기로 돌아감' }] }, { cells: ['11시', '엉망이 됨'], at: 0.6, state: 'bad', note: '작업 실패', then: [{ at: 3, state: 'lost', note: '버림' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '빨리 되살릴수록 평소에 더 냅니다',
      body: ['<dl class="terms"><dt>여분</dt><dd>대신할 것을 둠. 핫, 웜, 콜드로 갈수록 싸고 느림</dd><dt>재시도</dt><dd>금방 지나갈 문제일 때 다시 해 봄</dd><dt>기능 줄이기</dt><dd>덜 중요한 기능을 내려놓고 중요한 것을 지킴</dd><dt>재구성</dt><dd>남은 자원에 일을 다시 나눔</dd><dt>롤백</dt><dd>저장해 둔 멀쩡한 때로 돌아감</dd></dl>', '여분이 일하는 동안 멈췄던 서버를 고쳤습니다. <strong>바로 예약을 맡겨도 될까요?</strong>'],
      ...SPARE, packets: [ask('minji', 'balancer', 0.6, '예약'), ask('balancer', 'serverB', 1.8, '예약')], off: { server: [0.3, 3.4] }, notes: [{ on: 'server', at: 3.4, text: '다 고쳤어요' }],
      cards: [{ title: '무엇을 고를까', cols: ['상황', '전술'], lines: marked([[['잠깐 끊김', '재시도'], 1.2, '가장 쌈'], [['힘에 부침', '기능 줄이기'], 1.8], [['서버가 멈춤', '여분, 재구성'], 2.4], [['데이터가 엉망', '롤백'], 3]]) }],
    },
  ],
};
