import { answer, ask } from '../../story.js';
import { along, fork, row, still, timeline } from '../kit.js';
import { cast, HANDS, legend, talk } from './kit.js';

const SEND = cast(row('server', 'svcB', 'gateway'), { svcB: '알림 창구', gateway: '문자 회사' });
const SWAP = cast({ things: { server: [0, 0], svcB: [0, -280], music: [-300, -280], gateway: [0, -570] }, links: [['server', 'svcB'], ['svcB', 'music'], ['svcB', 'gateway']] }, { svcB: '알림 창구', gateway: '문자 회사', music: '앱 알림' });
const INSURE = cast({ things: { server: [0, 0], registry: [0, -290], browser: [-290, -290], music: [0, -580] }, links: [['server', 'registry'], ['registry', 'browser'], ['registry', 'music']] }, { registry: '중개자', browser: '가 보험사', music: '나 보험사' });
const LAYERS = cast({ things: { browser: [0, 0], server: [-290, 0], db: [-290, -290] }, links: [['browser', 'server'], ['server', 'db'], ['browser', 'db', undefined, [-9, 2.4]]] }, { browser: '예약 화면' });
const module = (label, y, rows) => ({ label, at: [0, y], back: y < 0, lines: rows });

export const change = {
  id: 'change',
  title: '고치기 쉽게, 잇기 쉽게',
  summary: '응집도와 결합도, 감싸기, 중개자, 의존 제한, 추상화, 결정 늦추기, 표준, 지휘와 안무',
  legend,
  steps: [
    {
      kind: '문제', short: '번지는 변경', title: '하나 바꾸는데 다섯 곳을 고칩니다',
      body: ['병원이 “문자 대신 앱 알림으로 보내 주세요”라고 했습니다. 간단해 보였는데 문자를 보내는 코드가 예약, 취소, 결제, 검사 안내, 통계에 하나씩 흩어져 있었습니다. 다섯 곳을 고치고 다섯 곳을 다시 시험하느라 사흘이 걸렸습니다.', '바꾸는 데 드는 시간과 위험이 적은 성질을 <strong>고치기 쉬움</strong>(변경 용이성, modifiability)이라고 합니다. 이번 자극은 고장도 몰려온 요청도 아닌 <strong>“바꿔 달라”는 부탁</strong>입니다. 응답 측정은 고친 곳의 수와 걸린 날입니다.'],
      things: {}, trays: [module('예약 서비스의 코드', 0, ['예약', '취소', '결제', '검사', '통계'].map((n, i) => ({ cells: [n], then: [{ at: 0.6 + i * 0.6, state: 'bad' }] })))],
      cards: [{ title: '알림 방법을 바꾸는 일 (예)', cols: ['재는 것', '값'], lines: timeline([[['고친 곳', '5곳'], 3, '너무 많음', 'bad'], [['다시 시험한 곳', '5곳'], 3.5, '', 'bad'], [['걸린 시간', '사흘'], 4, '', 'bad']]) }],
    },
    {
      kind: '해결', short: '응집도', title: '함께 바뀌는 것끼리 모읍니다',
      body: ['흩어진 문자 코드를 떼어 “알림”이라는 한곳에 모았습니다. 이제 알림을 바꾸려면 그곳만 고치면 됩니다. 한 묶음 안의 것들이 <strong>같은 일로 함께 바뀌는 정도</strong>를 <strong>응집도</strong>(cohesion)라고 합니다. 여기저기 흩어진 일을 모으는 전술이 <strong>책임 다시 나누기</strong>(redistribute responsibilities)입니다.', '거꾸로 한 묶음에 상관없는 일이 섞여 있으면 둘로 쪼갭니다. 이것이 <strong>모듈 나누기</strong>(split module)입니다.', '바뀔 일이 없는 것까지 잘게 쪼개면 <strong>파일만 늘고 따라가기 어려워집니다.</strong> 실제로 자주 바뀌는 곳부터 합니다.'],
      things: {}, trays: [module('예약 서비스의 코드', 0, ['예약', '취소', '결제', '검사', '통계'].map((n, i) => ({ cells: [n], state: 'bad', then: [{ at: 0.5 + i * 0.4, state: '' }] }))), module('알림', -190, [{ cells: ['보냄'], at: 2.6, state: 'new' }])],
      cards: [{ title: '알림 방법을 바꾸는 일 (예)', cols: ['', '흩어짐', '모음'], lines: timeline([[['고칠 곳', '5곳', '1곳'], 3.2], [['걸린 시간', '사흘', '반나절'], 3.7]]) }],
    },
    {
      kind: '개념', short: '감싸기', title: '창구 하나로만 부탁하게 합니다',
      body: ['모으기만 해서는 모자랍니다. 다른 코드가 문자 회사의 이름과 비밀번호를 직접 알고 있으면 회사를 바꿀 때 또 고쳐야 합니다. 그래서 “이 환자에게 이 말을 전해 줘”라는 <strong>부탁하는 말만 정해 두고 안쪽은 숨깁니다</strong>. 이것이 <strong>감싸기</strong>(encapsulate)입니다.', '그림에서 알림 창구 뒤의 문자 회사가 앱 알림으로 바뀌어도, 예약 서버가 보내는 말은 똑같습니다. 이렇게 한쪽을 바꿔도 다른 쪽이 덜 흔들리게 만드는 것을 <strong>결합도</strong>(coupling)를 낮춘다고 합니다.', '대가는 부탁하는 말을 처음에 잘 정해야 한다는 것입니다. <strong>그 말이 바뀌면</strong> 부르는 쪽을 모두 고쳐야 합니다.'],
      ...SWAP, packets: [...along(['server', 'svcB', 'gateway'], 0, '전해 줘'), ...along(['server', 'svcB', 'music'], 3.4, '전해 줘')], notes: [{ on: 'svcB', at: 2.4, until: 4.3, text: '안쪽만 바꿈' }],
      cards: [{ title: '문자에서 앱 알림으로', cols: ['누구', '고칠 것'], lines: timeline([[['예약 서버', '없음'], 4.4, '그대로'], [['알림 창구', '보내는 방법'], 5.6, '여기만', 'checking']]) }],
    },
    {
      kind: '개념', short: '중개자', title: '사이에서 말을 바꿔 줍니다',
      body: ['보험사마다 환자 정보를 받는 모양이 다릅니다. 예약 서버가 보험사 열 곳의 모양을 다 알면, 보험사 한 곳이 바꿀 때마다 예약 서버를 고쳐야 합니다. 그래서 사이에 <strong>말을 바꿔 전하는 것</strong>을 둡니다. 이것이 <strong>중개자</strong>(intermediary)입니다. 예약 서버는 늘 같은 말로 중개자에게만 부탁합니다.', '감싸기는 안쪽을 숨기는 일이고, 중개자는 <strong>서로 모르는 둘 사이에 새로 들어가는 것</strong>입니다.', '대가는 걸음이 하나 늘어 조금 느려지고, 중개자가 멈추면 모두 끊긴다는 점입니다. 상대가 하나뿐이고 바뀔 일도 없다면 바로 부르는 편이 낫습니다.'],
      ...INSURE, packets: [ask('server', 'registry', 0, '김환자'), ask('registry', 'browser', 1.4, 'KIM'), ask('server', 'registry', 3, '김환자'), ask('registry', 'music', 4.4, '{"name"}')],
      cards: [{ title: '같은 부탁을 바꿔 전하면 (예)', cols: ['받는 곳', '받은 모양'], lines: timeline([[['가 보험사', '한 줄짜리 글'], 2.4], [['나 보험사', 'JSON'], 5.4]]) }],
    },
    {
      kind: '개념', short: '의존 제한', title: '아무 데나 손대지 못하게 합니다',
      body: ['예약 화면이 급하다고 예약 DB를 직접 읽게 했습니다. 빨라졌지만, 표의 칸 이름을 바꾸자 화면이 깨졌습니다. DB를 고치는 사람은 화면이 그 칸을 쓰는 줄도 몰랐습니다.', '<strong>누가 누구를 불러도 되는지 정해 두고 나머지는 막는</strong> 전술이 <strong>의존 제한</strong>(restrict dependencies)입니다. 화면은 예약 서버만, 예약 서버만 예약 DB를 부릅니다. 이제 DB의 칸 이름을 바꿔도 예약 서버만 고치면 됩니다.', '대가는 돌아가는 길입니다. 화면에 칸 하나를 더하는 일도 서버를 거쳐야 합니다. 말로만 정하면 곧 어기게 되니, <strong>어기면 빌드가 실패하도록</strong> 검사를 걸어 둡니다.'],
      ...LAYERS, packets: [ask('browser', 'db', 0, '직접 읽기'), ...along(['browser', 'server', 'db'], 3, '빈 시간?')], notes: [{ on: 'browser', at: 2.2, until: 3.4, text: '이 길은 막음' }],
      cards: [{ title: '칸 이름을 바꾸면 고칠 곳', cols: ['길', '고칠 곳'], lines: timeline([[['화면이 DB를 직접', '예약 서버와 화면'], 1.4, '번짐', 'bad'], [['예약 서버를 거침', '예약 서버'], 5.2]]) }],
    },
    {
      kind: '개념', short: '추상화', title: '비슷한 것들을 한 가지로 다룹니다',
      body: ['문자, 앱 알림, 이메일은 보내는 방법이 저마다 다르지만 “누구에게 무슨 말을 전한다”는 점은 같습니다. 이 <strong>공통점만 뽑아 한 가지 약속</strong>으로 만들면, 부르는 쪽은 셋을 구별하지 않아도 됩니다. 이것이 <strong>공통 서비스 추상화</strong>(abstract common services)입니다. 넷째 방법이 생겨도 약속만 지키면 끼워 넣을 수 있습니다.', '약속에는 공통점만 담기므로 <strong>저마다의 특별한 기능은 쓰기 어려워집니다</strong>. 이메일의 첨부 파일이 그렇습니다. 방법이 하나뿐일 때 미리 만들면 틀리기 쉽습니다. 둘이나 셋을 실제로 만들어 본 뒤에 공통점을 뽑는 편이 안전합니다.'],
      things: {}, trays: [module('약속: 전하기', 0, [{ cells: ['문자'], at: 0.6, state: 'new' }, { cells: ['앱'], at: 1.2, state: 'new' }, { cells: ['메일'], at: 1.8, state: 'new' }, { cells: ['전화'], at: 3.2, state: 'checking', then: [{ at: 4, state: 'new' }] }])],
      code: {
        JavaScript: 'const mail = { send: (who, text) =>\n  `${who}에게 메일: ${text}` };\n// 부르는 줄은 방법이 늘어도 그대로\nfor (const way of [sms, app, mail])\n  way.send(\'김환자\', \'내일 9시\');',
        Python: "class Mail:\n  def send(self, who, text):\n    return f'{who}에게 메일: {text}'\n\n# 부르는 줄은 방법이 늘어도 그대로\nfor way in [sms, app, Mail()]:\n  way.send('김환자', '내일 9시')",
        Java: 'interface Way {\n  String send(String who, String s); }\nWay mail = (who, s) ->\n  who + "에게 메일: " + s;\n// 부르는 줄은 방법이 늘어도 그대로\nfor (Way way : List.of(sms, app, mail))\n  way.send("김환자", "내일 9시");',
        Kotlin: 'val mail = Way { who, text ->\n  "${who}에게 메일: $text" }\n// 부르는 줄은 방법이 늘어도 그대로\nfor (way in listOf(sms, app, mail))\n  way.send("김환자", "내일 9시")',
      },
    },
    {
      kind: '개념', short: '결정 늦추기', title: '코드에 박지 않고 나중에 정합니다',
      body: ['진료 하루 전에 알림을 보내기로 하고 코드에 24라고 적었습니다. 어떤 병원이 이틀 전을 원하자 코드를 고치고 다시 배포해야 했습니다. 값을 설정 파일로 빼 두면 <strong>파일만 고쳐 다시 켜면</strong> 됩니다. 관리 화면에서 바꾸게 하면 켜 둔 채로도 됩니다.', '이렇게 무엇을 쓸지 정하는 때를 뒤로 미루는 전술이 <strong>결정을 늦게 하기</strong>(defer binding)입니다. 늦출수록 <strong>바꾸기는 쉬워지고, 만들기와 시험하기는 어려워집니다</strong>. 설정이 스무 가지면 어느 조합에서 고장 나는지 알기 어렵습니다. 바뀔 일이 없는 값은 코드에 그대로 둡니다.'],
      things: {}, trays: [module('정하는 때', 0, [{ cells: ['만들 때'], tile: '코드', at: 0.4, state: 'bad' }, { cells: ['켤 때'], tile: '설정', at: 1.4, state: 'new' }, { cells: ['쓰는 중'], tile: '화면', at: 2.4, state: 'new' }])],
      cards: [{ title: '24시간을 48시간으로 (예)', cols: ['정하는 때', '바꾸는 데'], lines: timeline([[['코드를 만들 때', '하루 (다시 배포)'], 0.4, '', 'bad'], [['서버를 켤 때', '1분 (다시 켜기)'], 1.4], [['쓰는 중에', '바로'], 2.4, '만들기 어려움', 'checking']]) }],
    },
    {
      kind: '개념', short: '표준과 맞춤', title: '남의 시스템과 이을 때',
      body: ['이번에는 다른 병원의 시스템을 예약 서비스에 잇습니다. 따로 만든 것을 쉽게 잇는 성질이 <strong>통합 용이성</strong>(integrability)입니다. 칸 이름이 “날짜”와 “일시”로 다른 것은 쉬운 차이이고, <strong>“예약됨”의 뜻이 다른 것</strong>은 어려운 차이입니다. 한쪽에서는 확정이고 다른 쪽에서는 신청일 수 있습니다.', '모두가 아는 약속을 쓰면 이런 차이가 줄어듭니다(<strong>표준 따르기</strong>, adhere to standards). 의료 정보의 표준인 FHIR는 예약의 상태 이름까지 정해 두었습니다. 표준을 모르는 옛 병원의 답은 모양을 맞춰 바꿉니다(<strong>인터페이스 맞춤</strong>, tailor interface).', '표준은 크고 복잡해서, 한 곳하고만 이을 때는 짐이 될 수 있습니다.'],
      ...cast(fork('server', 'serverB', 'serverC'), { serverB: '새 병원', serverC: '옛 병원' }), packets: [...talk('server', 'serverB', 0, '예약', 'booked'), ...talk('server', 'serverC', 2.8, '예약', '코드 3')], notes: [{ on: 'server', at: 5.1, text: '3을 booked로' }],
      cards: [{ title: 'FHIR 예약의 상태', cols: ['이름', '뜻'], lines: still(['pending', '확정을 기다림'], ['booked', '확정됨'], ['cancelled', '취소됨'], ['noshow', '환자가 오지 않음']) }],
    },
    {
      kind: '개념', short: '지휘와 안무', title: '누가 다음 차례를 정하나',
      body: ['예약이 끝나려면 결제, 알림이 차례로 일해야 합니다. 예약 서버가 “결제해”, “알려 줘” 하고 하나씩 시키면 <strong>지휘</strong>(orchestrate)입니다. 순서가 한곳에 적혀 있어 알아보기 쉽지만, 단계가 늘 때마다 예약 서버를 고칩니다.', '거꾸로 “예약이 생겼다”고 알리기만 하고, 결제와 알림이 <strong>듣고 알아서 움직이면 안무</strong>(choreograph)입니다. 새 일을 더해도 예약 서버는 그대로지만, 전체 순서가 어디에도 적혀 있지 않아 <strong>중간에 멈춘 예약을 찾기 어렵습니다.</strong>', '순서와 실패 처리가 중요한 결제는 지휘로, 통계처럼 뒤따르는 일은 안무로 두는 식으로 섞어 씁니다. 그림은 지휘입니다.'],
      ...HANDS, packets: [ask('server', 'gateway', 0, '결제해'), answer('gateway', 'server', 1.3, '됨'), ask('server', 'svcB', 2.6, '알려 줘'), answer('svcB', 'server', 3.9, '됨')],
      cards: [{ title: '새로 “주차 등록”을 더한다면', cols: ['', '지휘', '안무'], lines: timeline([[['고칠 곳', '예약 서버도', '주차만'], 4.9], [['순서를 아는 곳', '예약 서버', '없음'], 5.3], [['멈춘 곳 찾기', '쉬움', '어려움'], 5.7]]) }],
    },
    {
      kind: '요약', short: '정리', title: '바뀔 것을 가두고, 약속은 좁게',
      body: ['<dl class="terms"><dt>응집도 높이기</dt><dd>함께 바뀌는 것을 모으고, 상관없는 것은 나눔</dd><dt>결합도 낮추기</dt><dd>감싸기, 중개자, 의존 제한, 공통점 추상화</dd><dt>결정을 늦게 하기</dt><dd>설정이나 실행 중에 정해 다시 만들지 않음</dd><dt>통합 용이성</dt><dd>표준, 인터페이스 맞춤, 지휘와 안무로 남의 것과 이음</dd></dl>', '모두 <strong>정말 바뀔 것</strong>에만 씁니다. 병원 수십 곳과 이어지자 이번에는 낯선 접속이 늘었습니다. 다음은 보안입니다.'],
      ...SEND, packets: [...along(['server', 'svcB', 'gateway'], 0, '전해 줘')], notes: [{ on: 'svcB', at: 2.4, text: '바뀌면 여기만' }],
      cards: [{ title: '이런 일이 잦다면', cols: ['바뀌는 것', '전술'], lines: still(['보내는 방법', '감싸기, 추상화'], ['상대의 말투', '중개자, 표준'], ['병원마다 다른 값', '결정 늦추기'], ['여러 곳을 함께 고침', '책임 다시 나누기']) }],
    },
  ],
};
