import { answer, ask } from '../../story.js';
import { along, marked, row, stack, still, timeline } from '../kit.js';
import { cast, data, legend, missed } from './kit.js';

const TAP = cast(row('minji', 'server'));
const BED = cast(row('junho', 'server', 'volume'), { volume: '약 넣는 기계' });
const PHONE = cast(row('stage', 'server'), { stage: '환자 휴대폰' });

export const people = {
  id: 'people',
  title: '사람과 에너지를 아끼기',
  summary: '사용성의 취소와 되돌리기, 시스템이 아는 것, 안전 상태와 연동 장치, 에너지 재기와 줄이기',
  legend,
  steps: [
    {
      kind: '문제', short: '잘못 누름', title: '시킨 대로 했는데 큰일이 났습니다',
      body: ['할머니가 검사 예약을 보려다 “취소”를 눌렀습니다. 바로 취소됐고, 그 자리는 몇 분 만에 다른 환자가 가져갔습니다. 다시 예약하니 두 달 뒤입니다. 서버는 멈추지 않았고, 빠르고, 안전하게 지켜졌습니다. 그래도 <strong>좋은 서비스는 아닙니다.</strong>', '사람이 하려던 일을 얼마나 쉽게 해내는지가 <strong>사용성</strong>(usability)입니다. 예쁜 화면만의 문제가 아닙니다. 취소한 것을 되돌리려면 <strong>서버가 그 자리를 잠시 비워 두어야</strong> 하므로, 구조를 만들 때 정할 일입니다.'],
      ...TAP, packets: [ask('minji', 'server', 0.3, '취소'), answer('server', 'minji', 1.6, '취소됨'), ask('minji', 'server', 3.6, '아니, 다시'), answer('server', 'minji', 4.9, '두 달 뒤')],
      cards: [{ title: '10시 검사 자리', cols: ['때', '주인'], lines: timeline([[['9:00', '할머니'], 0, '', ''], [['9:01', '빈자리'], 1.3, '잘못 누름', 'bad'], [['9:04', '다른 환자'], 3, '못 되돌림', 'bad']]) }],
    },
    {
      kind: '해결', short: '되돌리기', title: '실수해도 되는 시간을 줍니다',
      body: ['취소를 누르면 화면에서는 취소된 것으로 보여 주되, 서버는 자리를 <strong>5분 동안 붙잡아 둡니다</strong>. 그 안에 “되돌리기”를 누르면 원래대로입니다. 이미 한 일을 없던 일로 하는 것이 <strong>되돌리기</strong>(undo)이고, 아직 하는 중인 일을 그만두게 하는 것이 <strong>취소</strong>(cancel)입니다. 멈췄다 이어 하기(pause/resume)와 여럿을 한 번에 처리하기(aggregate)도 <strong>사용자가 이끄는 일을 돕는</strong> 전술입니다.', '대가는 되돌아갈 상태를 저장하는 것과, 5분 동안 <strong>다른 환자가 그 자리를 못 쓰는 것</strong>입니다. 문자 보내기처럼 되돌릴 수 없는 일은 그 시간이 지난 뒤에 합니다.'],
      ...TAP, packets: [ask('minji', 'server', 0.3, '취소'), answer('server', 'minji', 1.6, '되돌릴래요?'), ask('minji', 'server', 3.6, '되돌리기'), answer('server', 'minji', 4.9, '10시 그대로')], notes: [{ on: 'server', at: 1.4, until: 4.5, text: '5분 붙잡음' }],
      cards: [{ title: '10시 검사 자리', cols: ['때', '주인'], lines: timeline([[['9:00', '할머니'], 0, '', ''], [['9:01', '할머니 (5분 동안)'], 1.3, '붙잡음', 'checking'], [['9:04', '할머니'], 4.6, '되돌림']]) }],
    },
    {
      kind: '개념', short: '알아서 돕기', title: '시스템이 아는 만큼 거들 수 있습니다',
      body: ['이번에는 <strong>시스템이 먼저</strong> 돕는 쪽입니다. 그러려면 시스템이 무언가를 알고 있어야 합니다. 이 환자는 큰 글씨를 쓴다(<strong>사용자 모델</strong>, user model), 지금 하는 일은 예약이고 마지막 단계만 남았다(<strong>일 모델</strong>, task model), 서류를 올리는 데 30초쯤 더 걸린다(<strong>시스템 모델</strong>, system model)를 알면 그에 맞게 거들 수 있습니다.', '치르는 것은 짐작이 틀릴 때의 불편과 개인 정보입니다. 지난번에 내과를 갔다고 오늘도 내과로 정해 버리면 귀찮습니다. <strong>제안만 하고 고르는 것은 환자에게</strong> 맡깁니다.'],
      ...TAP, packets: [ask('minji', 'server', 0.3, '예약할래'), answer('server', 'minji', 1.6, '큰 글씨로'), ask('minji', 'server', 3, '서류 올림'), answer('server', 'minji', 4.3, '30초 남음')],
      cards: [{ title: '아는 것과 돕는 것 (예)', cols: ['무엇을 아나', '돕는 일'], lines: timeline([[['사용자: 큰 글씨를 씀', '글씨 크게'], 1.6], [['시스템: 올리는 빠르기', '남은 시간'], 4.3], [['일: 시각만 남음', '빈 시간 제안'], 5.3]]) }],
    },
    {
      kind: '문제', short: '위험한 상태', title: '이번에는 몸이 다칠 수 있습니다',
      body: ['예약 서비스에 검사 기능을 붙였습니다. 조영제는 사진이 잘 보이도록 몸에 넣는 약인데, 어떤 환자에게는 심한 알레르기를 일으킵니다. 화면에서 앞 환자의 정보가 바뀌지 않은 채 “시작”이 눌리면 <strong>넣으면 안 되는 사람에게 약이 들어갑니다.</strong>', '사람을 다치게 하거나 큰 피해를 내는 상태에 빠지지 않는 성질이 <strong>안전</strong>(safety)입니다. 보안이 나쁜 마음을 먹은 사람을 막는 일이라면, 안전은 <strong>실수와 고장이 사고가 되는 것</strong>을 막는 일입니다. 멈추지 않는 것보다 멈추는 것이 안전할 때도 많습니다.'],
      ...BED, packets: [ask('junho', 'server', 0, '검사 시작'), ask('server', 'volume', 1.4, '약 넣어')], notes: [{ on: 'volume', at: 2.6, text: '위험!', tone: 'bad' }],
      cards: [{ title: '기계가 받은 정보', cols: ['', '누구', '알레르기'], lines: timeline([[['화면에 남은 환자', '김환자', '없음'], 1, '앞 환자', 'checking'], [['누워 있는 환자', '이환자', '있음'], 2.4, '다름', 'bad']]) }],
    },
    {
      kind: '개념', short: '안전 상태', title: '이상하면 가장 안전한 쪽으로 갑니다',
      body: ['먼저 위험한 상태를 <strong>피합니다</strong>. 약이 정해진 양보다 많이 들어갈 수 없게 물리적인 마개를 다는 식으로, 소프트웨어 대신 더 믿을 만한 장치를 쓰는 것이 <strong>대체</strong>(substitution)입니다. 그다음 위험한 상태를 <strong>알아챕니다</strong>. 팔찌를 읽어 화면의 환자와 견주고, 센서가 답하는 시간도 봅니다.', '이상하면 약을 멈추고 의료진을 부릅니다. 하던 일을 그만두고 다치지 않는 상태로 가는 것이 <strong>중단</strong>(abort)이고, 그 상태를 <strong>안전 상태</strong>(safe state)라고 합니다.', '무엇이 안전 상태인지는 <strong>일마다 다릅니다</strong>. 조영제는 멈추면 안전하지만, 숨을 돕는 기계는 멈추면 위험합니다. 이것은 프로그래머 혼자 정할 수 없고 의사와 함께 정합니다.'],
      ...BED, packets: [ask('junho', 'server', 0, '검사 시작'), data('volume', 'server', 0.6, '팔찌: 이환자'), missed('server', 'volume', 2.8, '약 넣어', 0.2), answer('server', 'junho', 3.6, '다른 환자예요')], notes: [{ on: 'server', at: 1.7, until: 3.5, text: '둘이 다름', tone: 'bad' }, { on: 'volume', at: 3.6, text: '멈춤 (안전)' }],
      cards: [{ title: '이상할 때 갈 안전 상태', cols: ['하는 일', '안전 상태'], lines: marked([[['조영제 넣기', '멈춤'], 3.6, '이번 일'], [['숨 돕기', '계속하고 부름'], 4.1, '멈추면 위험', 'checking']]) }],
    },
    {
      kind: '해결', short: '연동 장치', title: '모두 맞아야만 다음이 열립니다',
      body: ['세탁기는 문이 열려 있으면 돌지 않습니다. 이렇게 <strong>앞의 조건이 맞아야만 다음 동작이 되게 묶어 두는</strong> 것이 <strong>연동 장치</strong>(interlock)입니다. 약 넣는 기계는 “팔찌가 맞다”, “알레르기를 확인했다”, “의료진이 옆에 있다”가 모두 참일 때만 움직입니다. 순서를 건너뛸 길이 없습니다.', '화면의 버튼만 잠그면 다른 길로 온 명령을 못 막습니다. 그래서 확인은 <strong>기계에 가장 가까운 곳</strong>에서 한 번 더 합니다.', '대가는 급할 때도 막힌다는 것입니다. 응급 때 의료진이 풀 길을 두되, 누가 왜 풀었는지 남깁니다. 귀찮다고 늘 풀어 두면 없는 것과 같습니다.'],
      things: {}, trays: [stack('약 넣는 기계', [0, 0], [{ cells: ['팔찌'], state: 'passed', then: [{ at: 0.6, state: 'new' }] }, { cells: ['알레르기'], state: 'passed', then: [{ at: 1.6, state: 'new' }] }, { cells: ['의료진'], state: 'passed', then: [{ at: 3.2, state: 'new' }] }, { cells: ['시작'], state: 'bad', then: [{ at: 3.8, state: 'new' }] }])],
      cards: [{ title: '시작 버튼이 열리는 조건', cols: ['조건', '지금'], lines: [['팔찌가 맞나', 0.6], ['알레르기를 확인했나', 1.6], ['의료진이 옆에 있나', 3.2]].map(([k, at]) => ({ cells: [k, '아직'], state: 'passed', then: [{ at, state: 'new', cells: [k, '네'] }] })).concat([{ cells: ['시작', '잠김'], state: 'bad', then: [{ at: 3.8, state: 'new', cells: ['시작', '열림'], note: '모두 맞음' }] }]) }],
    },
    {
      kind: '문제', short: '에너지 재기', title: '배터리를 누가 썼는지부터 봅니다',
      body: ['“예약 앱을 깔면 휴대폰이 빨리 닳아요”라는 말이 들어왔습니다. 짐작으로 화면 색부터 바꾸기 전에 <strong>어디에 얼마나 쓰는지 잽니다</strong>. 이것이 <strong>계량</strong>(metering)입니다. 재 보니 앱이 1분마다 서버에 “바뀐 것 있나요?” 하고 묻느라 통신 장치를 깨우고 있었습니다.', '맡은 일을 하면서 전기를 적게 쓰는 성질이 <strong>에너지 효율</strong>(energy efficiency)입니다. 휴대폰만의 일이 아닙니다. 서버의 전기는 곧 요금입니다. 직접 잴 수 없는 장치는 제품 설명서의 값으로 어림합니다(<strong>정적 분류</strong>, static classification).'],
      ...PHONE, packets: [0, 1.2, 2.4].map((t) => ask('stage', 'server', t, '있나요?')).concat([answer('server', 'stage', 3.8, '없어요')]), notes: [{ on: 'stage', at: 4.9, text: '배터리 닳음', tone: 'bad' }],
      cards: [{ title: '앱이 하루에 쓴 배터리 (예)', cols: ['어디에', '배터리'], lines: timeline([[['화면 보여 주기', '1%'], 1], [['1분마다 묻기', '7%'], 3.4, '가장 큼', 'bad'], [['지도', '0.5%'], 4]]) }],
    },
    {
      kind: '해결', short: '덜 쓰기', title: '깨우지 말고, 모으고, 끕니다',
      body: ['앱이 묻는 대신 <strong>바뀌었을 때만 서버가 알려 주게</strong> 했습니다. 급하지 않은 소식은 모았다가 한 번에 보냅니다. 통신 장치가 덜 깨어나니 배터리가 덜 닳습니다. 할 일을 줄이는 성능 전술이 여기서도 그대로 통합니다.', '서버 쪽에서는 예약이 거의 없는 밤에 서버 네 대 가운데 셋을 끕니다. 안 쓰는 자원을 끄거나 낮추는 것이 <strong>사용 줄이기</strong>(reduce usage)이고, 급하지 않은 통계를 전기가 남는 때로 옮기는 것은 <strong>자원 일정 정하기</strong>(schedule resources)입니다.', '대가는 <strong>깨어나는 시간</strong>입니다. 새벽에 갑자기 몰리면 꺼 둔 서버가 켜질 때까지 느립니다. 여분을 다 꺼 버리면 고장에도 약해집니다. 그래서 하나는 남겨 둡니다.'],
      ...PHONE, packets: [ask('stage', 'server', 0, '알려 주세요'), answer('server', 'stage', 3.4, '소식 3개')], notes: [{ on: 'stage', at: 1.4, until: 3.4, text: '쉬는 중' }],
      cards: [{ title: '하루에 쓴 것 (예)', cols: ['', '앞', '뒤'], lines: timeline([[['통신 장치 깨우기', '1,440번', '20번'], 4.4], [['앱이 쓴 배터리', '8.5%', '2%'], 4.9], [['밤에 켜 둔 서버', '4대', '1대'], 5.4, '느릴 수 있음', 'checking']]) }],
    },
    {
      kind: '요약', short: '정리', title: '사람이 실수해도, 기계가 고장 나도',
      body: ['<dl class="terms"><dt>사용성</dt><dd>취소와 되돌리기로 사용자를 돕고, 사용자, 일, 시스템을 알아 먼저 거듦</dd><dt>안전</dt><dd>위험한 상태를 피하고, 알아채고, 안전 상태로 감</dd><dt>연동 장치</dt><dd>조건이 모두 맞아야 다음 동작이 됨</dd><dt>에너지 효율</dt><dd>재고, 안 쓰는 것을 끄고, 할 일을 줄임</dd></dl>', '이제 전술을 꽤 많이 압니다. 그런데 밤에 서버를 끄면 여분이 줄고, 인증을 더하면 느려집니다. <strong>전술끼리 부딪칠 때</strong>는 어떻게 고를까요?'],
      ...BED, packets: [...along(['junho', 'server', 'volume'], 0, '확인 끝')], notes: [{ on: 'volume', at: 2.4, text: '이제 시작' }],
      cards: [{ title: '얻는 것과 치르는 것', cols: ['전술', '대가'], lines: still(['되돌리기', '자리를 붙잡아 둠'], ['연동 장치', '급할 때도 막힘'], ['밤에 서버 끄기', '깨어나는 시간']) }],
    },
  ],
};
