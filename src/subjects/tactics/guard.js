import { answer, ask } from '../../story.js';
import { marked, row, still, timeline } from '../kit.js';
import { cast, data, legend, missed } from './kit.js';

const RAID = cast(row('attacker', 'server', 'db'));
const DOOR = cast({ things: { attacker: [0, 0], firewall: [0, -290], server: [0, -580], db: [-290, -580] }, links: [['attacker', 'firewall'], ['firewall', 'server'], ['server', 'db']] }, { firewall: '문 하나' });
const SPLIT = cast({ things: { attacker: [0, 0], server: [0, -290], db: [-290, -290], docs: [0, -580] }, links: [['attacker', 'server'], ['server', 'db'], ['server', 'docs']] }, { docs: '진료 기록' });
const DESK = cast(row('minji', 'registry', 'db'), { registry: '확인 창구' });

export const guard = {
  id: 'guard',
  title: '지키고, 들켜도 버티기',
  summary: '보안, 공격 알아채기, 신원 확인과 인증과 인가, 접근 제한, 노출 줄이기, 암호화, 감사 기록',
  legend,
  steps: [
    {
      kind: '문제', short: '남의 예약', title: '주소의 숫자만 바꿨더니 보였습니다',
      body: ['예약 확인 주소가 <code>/visits/41</code>처럼 생겼습니다. 누군가 숫자를 42로 바꾸자 다른 환자의 이름과 진료 과목이 그대로 나왔습니다. 예약 서버는 “42번을 달라”는 말만 듣고 <strong>누가 달라는지는 묻지 않았습니다.</strong>', '허락된 사람은 쓰게 하고, 허락 없는 사람에게서 데이터와 기능을 지키는 성질을 <strong>보안</strong>(security)이라고 합니다. 볼 수 없게(기밀성), 몰래 바꿀 수 없게(무결성), 쓸 사람은 쓸 수 있게(가용성) 지킵니다. 보안 전술은 <strong>알아채기, 견디기, 반응하기, 회복하기</strong> 넷으로 나뉩니다.'],
      ...RAID, packets: [ask('attacker', 'server', 0, '42번 줘'), ask('server', 'db', 1.2, '42번'), answer('db', 'server', 2.4, '이웃 예약'), answer('server', 'attacker', 3.6, '이웃 예약')],
      cards: [{ title: '보안 시나리오 (예)', cols: ['부분', '내용'], lines: timeline([[['자극', '남의 예약을 달라고 함'], 1], [['응답', '거절하고 기록함'], 4.6, '못 했음', 'bad'], [['응답 측정', '새어 나간 예약 0건'], 5, '1건 샘', 'bad']]) }],
    },
    {
      kind: '개념', short: '알아채기', title: '평소와 다른 움직임을 찾습니다',
      body: ['한곳에서 1분에 로그인을 300번 시도합니다. 사람이라면 한두 번입니다. 이미 알려진 공격의 모습이나 평소와 견줘 수상한 접속을 찾는 전술이 <strong>침입 감지</strong>(detect intrusion)입니다. 엄청난 요청을 쏟아부어 진짜 환자가 못 쓰게 하는 공격을 알아보는 것은 <strong>서비스 거부 감지</strong>(detect service denial)입니다.', '대가는 헛경보입니다. 독감 철에 몰린 환자를 공격으로 착각하면 <strong>진짜 환자를 막게 됩니다</strong>. 기준을 느슨하게 하면 진짜 공격을 놓칩니다.'],
      ...cast(row('attacker', 'server', 'controller')), packets: [...[0, 0.35, 0.7, 1.05].map((t) => ask('attacker', 'server', t, '로그인')), data('server', 'controller', 2.6, '접속 기록')], notes: [{ on: 'controller', at: 3.8, text: '수상함!', tone: 'bad' }],
      cards: [{ title: '1분 동안의 로그인 (예)', cols: ['어디서', '시도'], lines: timeline([[['가 휴대폰', '1번'], 3.6, '평소'], [['나 컴퓨터', '2번'], 3.9, '평소'], [['다 컴퓨터', '300번'], 4.2, '수상함', 'bad']]) }],
    },
    {
      kind: '개념', short: '손댄 흔적', title: '가는 길에 바뀌었는지 확인합니다',
      body: ['병원이 “검사 전 8시간 금식”이라고 보냈는데, 누군가 중간에서 3시간으로 바꿨습니다. 받은 쪽은 어떻게 알까요? 보내는 쪽이 글로 짧은 값을 계산해 함께 보냅니다. 받는 쪽도 같은 계산을 해서 값이 다르면 바뀐 것입니다. 이것이 <strong>메시지 무결성 확인</strong>(verify message integrity)입니다.', '글만 넣어 계산하면 나쁜 사람도 바꾼 글로 값을 새로 만들 수 있습니다. 그래서 <strong>둘만 아는 비밀 키를 함께 넣어</strong> 계산합니다. 대가는 그 키를 안전하게 나눠 갖고 지키는 일입니다. 이 방법은 바뀐 것을 알려 줄 뿐, 글을 못 보게 숨겨 주지는 않습니다.'],
      ...cast(row('serverB', 'attacker', 'server'), { serverB: '병원', attacker: '중간의 공격자' }), packets: [data('serverB', 'attacker', 0, '8시간·a7'), data('attacker', 'server', 2, '3시간·a7')], notes: [{ on: 'server', at: 4, text: '버림' }],
      cards: [{ title: '예약 서버가 해 본 계산 (예)', cols: ['', '값'], lines: timeline([[['함께 온 값', 'a7'], 3, '', ''], [['“3시간”으로 계산', 'e2'], 3.6, '다름', 'bad']]) }],
    },
    {
      kind: '해결', short: '세 가지 확인', title: '누구인지, 맞는지, 해도 되는지',
      body: ['앞의 “42번 줘”를 막는 데는 확인이 셋 필요합니다. 먼저 누구라고 하는지 듣습니다(<strong>신원 확인</strong>, identify). 정말 그 사람인지 비밀번호나 지문으로 확인합니다(<strong>인증</strong>, authenticate). 그 사람이 <strong>이 일을 해도 되는지</strong> 봅니다(<strong>인가</strong>, authorize).', '앞의 문제는 셋째가 빠진 것이었습니다. 로그인을 했어도 42번은 그 사람의 예약이 아닙니다. 인가는 화면에서 버튼을 숨기는 것으로 대신할 수 없고, 예약 서버가 <strong>요청마다</strong> 해야 합니다.', '대가는 번거로움입니다. 볼 때마다 지문을 찍게 하면 환자가 앱을 떠납니다. 진료 기록처럼 중요한 것을 볼 때만 한 번 더 확인합니다.'],
      ...DESK, packets: [ask('minji', 'registry', 0, '김환자예요'), ask('minji', 'registry', 1.5, '비밀번호'), ask('minji', 'registry', 3, '42번 줘'), answer('registry', 'minji', 4.8, '거절')], notes: [{ on: 'registry', at: 4.2, text: '남의 것', tone: 'bad' }],
      cards: [{ title: '확인 창구의 세 질문', cols: ['질문', '답'], lines: timeline([[['누구라고 하나', '김환자'], 1, '신원 확인'], [['정말 그 사람인가', '비밀번호가 맞음'], 2.5, '인증'], [['42번을 봐도 되나', '이환자의 예약'], 4, '인가 안 됨', 'bad']]) }],
    },
    {
      kind: '개념', short: '접근 제한', title: '들어오는 문을 줄입니다',
      body: ['예약 DB가 인터넷에 바로 열려 있으면 온 세상이 비밀번호를 맞혀 볼 수 있습니다. 바깥에서는 문 하나로만 들어오게 하고, 예약 DB는 예약 서버만 부르게 합니다. 이렇게 자원에 닿는 길과 드나드는 것의 종류를 줄이는 전술이 <strong>접근 제한</strong>(limit access)입니다. 지킬 문이 적으면 살피기도 쉽습니다.', '열어 둔 문으로 들어온 글도 살핍니다. 이름 칸에 DB 명령을 적어 넣는 공격이 있으므로, 받은 값이 정해 둔 모양인지 보고 <strong>명령이 아닌 값으로만</strong> 다룹니다(<strong>입력 확인</strong>, validate input).', '대가로 직원이 급할 때 DB를 바로 못 고칩니다. 정해 둔 길로 들어가야 합니다.'],
      ...DOOR, packets: [missed('attacker', 'firewall', 0, 'DB 열어', 0.85), ask('attacker', 'firewall', 1.8, '예약'), ask('firewall', 'server', 3, '예약'), data('server', 'db', 4.2, '값')],
      cards: [{ title: '문 하나의 규칙', cols: ['들어오려는 것', '결과'], lines: timeline([[['예약 DB로 바로', '막음'], 0.9, '길이 없음', 'bad'], [['예약 화면으로', '들여보냄'], 2.8]]) }],
    },
    {
      kind: '개념', short: '노출 줄이기', title: '뚫려도 조금만 잃게 합니다',
      body: ['아무리 막아도 언젠가는 뚫릴 수 있다고 봅니다. 예약과 진료 기록이 한 DB에 있고 비밀번호도 하나라면, 한 번 뚫리면 다 잃습니다. 진료 기록을 <strong>다른 DB, 다른 비밀번호</strong>로 떼어 두면 예약만 잃습니다. 한 번에 새어 나갈 양을 줄이는 전술이 <strong>노출 줄이기</strong>(limit exposure)이고, 서버나 통신망을 아예 떼어 놓는 것은 <strong>개체 분리</strong>(separate entities)입니다.', '가장 확실한 방법은 <strong>갖고 있지 않는 것</strong>입니다. 카드 번호는 결제 회사에만 두고 우리는 저장하지 않습니다.', '대가로 두 DB를 함께 봐야 하는 의사의 화면은 만들기도 복잡하고 느려집니다.'],
      ...SPLIT, packets: [ask('attacker', 'server', 0, '뚫음'), ask('server', 'db', 1.3, '예약 비번'), answer('db', 'server', 2.5, '예약들'), missed('server', 'docs', 3.8, '예약 비번', 0.8)], notes: [{ on: 'docs', at: 4.7, text: '비번이 다름' }],
      cards: [{ title: '한 번 뚫렸을 때 잃는 것', cols: ['', '한 DB', '나눈 뒤'], lines: timeline([[['예약', '잃음', '잃음'], 3.5, '', 'bad'], [['진료 기록', '잃음', '지킴'], 4.7], [['카드 번호', '잃음', '처음부터 없음'], 5.1]]) }],
    },
    {
      kind: '개념', short: '암호화', title: '가져가도 읽을 수 없게 합니다',
      body: ['백업한 디스크를 도둑맞았습니다. <strong>암호화</strong>(encrypt data)는 데이터를 키가 있어야만 읽을 수 있는 글자로 바꾸는 전술입니다. 저장할 때(디스크)와 보낼 때(통신)를 따로 챙겨야 합니다. 통신만 암호화하면 도둑맞은 디스크는 그대로 읽힙니다.', '대가는 둘입니다. 바꾸고 되돌리는 계산에 시간이 들고, 암호화한 이름으로는 “김”으로 시작하는 환자를 찾기 어렵습니다. 그리고 <strong>키를 디스크와 같은 곳에 두면 아무 소용이 없고</strong>, 키를 잃으면 병원도 읽지 못합니다.'],
      things: {}, trays: [{ label: '도둑맞은 디스크', at: [0, 0], lines: [{ cells: ['김환자'], tile: '이름', then: [{ at: 1, state: 'new' }] }, { cells: ['내과'], tile: '과목', then: [{ at: 1.5, state: 'new' }] }, { cells: ['9시'], tile: '시각', then: [{ at: 2, state: 'new' }] }] }],
      cards: [{ title: '도둑이 보는 글 (예)', cols: ['칸', '글'], lines: [['이름', '김환자', 'x9Qe…'], ['과목', '내과', 'Lr02…'], ['시각', '9시', '7bTz…']].map(([k, plain, secret], i) => ({ cells: [k, plain], then: [{ at: 1 + i * 0.5, state: 'new', cells: [k, secret], note: '못 읽음' }] })) }],
    },
    {
      kind: '개념', short: '반응하기', title: '공격받는 중이면 문을 좁힙니다',
      body: ['비밀번호를 다섯 번 틀리면 그 계정이나 컴퓨터의 로그인을 잠시 막습니다(<strong>로그인 제한</strong>, restrict login). 공격이 확실하면 평소에 허락하던 것도 거둡니다. 진료 기록 내려받기를 직원에게도 잠시 막는 식입니다(<strong>접근 거두기</strong>, revoke access). 그리고 당직자와 병원에 알립니다(<strong>관련자에게 알리기</strong>, inform actors).', '대가는 <strong>진짜 환자도 막힐 수 있다</strong>는 점입니다. 나쁜 사람이 일부러 남의 비밀번호를 다섯 번 틀려 그 환자를 못 들어오게 할 수도 있습니다. 그래서 영영 막지 않고 시간을 정해 막고, 본인임을 확인해 풀 길을 둡니다.'],
      ...cast(row('attacker', 'server')), packets: [...[0, 0.7, 1.4].map((t, i) => ask('attacker', 'server', t, `${i + 3}번 틀림`)), missed('attacker', 'server', 3.2, '6번째', 0.8)], notes: [{ on: 'server', at: 2.5, text: '10분 동안 막음' }],
      cards: [{ title: '반응 (예)', cols: ['일', '한 일'], lines: timeline([[['5번 틀림', '10분 동안 로그인 막음'], 2.5], [['수백 계정이 당함', '기록 내려받기 막음'], 3.4], [['공격이 확실함', '당직자와 병원에 알림'], 4]]) }],
    },
    {
      kind: '개념', short: '회복하기', title: '무슨 일이 있었는지 되짚습니다',
      body: ['공격이 지나간 뒤에는 앞에서 본 여분과 롤백으로 서비스를 되살립니다. 보안에서 더 필요한 것은 <strong>누가, 언제, 무엇을 했는지의 기록</strong>입니다. 이것을 남기고 살피는 전술이 <strong>감사 기록</strong>(audit)입니다. 누구의 정보가 샜는지 알아야 그 환자에게 알릴 수 있습니다.', '환자가 “저는 취소한 적 없어요”라고 하면 어떻게 할까요? 보낸 사람만 가진 키로 <strong>전자 서명</strong>을 하게 하면 나중에 아니라고 할 수 없습니다. 이것이 <strong>부인 방지</strong>(nonrepudiation)입니다.', '기록에는 대가가 있습니다. 자리를 차지하고, <strong>기록 자체가 새면 또 다른 사고</strong>입니다. 비밀번호나 진료 내용은 적지 않고, 관리자도 고칠 수 없는 곳에 둡니다.'],
      ...cast(row('minji', 'server', 'file'), { file: '감사 기록' }), packets: [ask('minji', 'server', 0, '취소+서명'), data('server', 'file', 1.3, '9:02 취소'), ask('server', 'file', 3.6, '누가 취소?'), answer('file', 'server', 4.8, '김환자')],
      cards: [{ title: '감사 기록 (예)', cols: ['언제', '누가', '무엇'], lines: [...still(['8:40', '김환자', '41번 예약']), ...timeline([[['9:02', '김환자', '41번 취소'], 2.3, '서명 있음'], [['9:05', '박직원', '41번 봄'], 3]])] }],
    },
    {
      kind: '요약', short: '정리', title: '막는 것만으로는 끝나지 않습니다',
      body: ['<dl class="terms"><dt>알아채기</dt><dd>침입, 서비스 거부, 바뀐 메시지를 찾음</dd><dt>견디기</dt><dd>신원 확인, 인증, 인가, 접근 제한, 노출 줄이기, 암호화</dd><dt>반응하기</dt><dd>로그인을 막고, 접근을 거두고, 알림</dd><dt>회복하기</dt><dd>감사 기록과 부인 방지, 그리고 가용성 전술</dd></dl>', '보안 전술은 거의 모두 <strong>빠르기나 편리함과 맞바꿉니다</strong>. 그런데 이런 확인을 다 넣은 뒤, 정말 잘 막는지는 어떻게 시험할까요? 공격이 올 때까지 기다릴 수는 없습니다.'],
      ...DOOR, packets: [ask('attacker', 'firewall', 0, '예약'), ask('firewall', 'server', 1.2, '예약')], notes: [{ on: 'server', at: 2.4, text: '남의 것은 거절' }],
      cards: [{ title: '한 겹이 뚫려도', cols: ['겹', '막는 것'], lines: marked([[['문 하나', '다른 길로 들어오기'], 1], [['인가', '남의 예약 보기'], 2.2]]).concat(still(['DB 나누기', '한꺼번에 잃기'], ['암호화', '훔친 디스크 읽기'], ['감사 기록', '모르고 지나가기'])) }],
    },
  ],
};
