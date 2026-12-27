import { answer, ask } from '../../story.js';
import { along, fork, marked, row, timeline } from '../kit.js';
import { cast, data, legend, PAIR } from './kit.js';

const LAB = cast({ things: { controller: [0, 0], server: [0, -290], svcB: [-290, -290], gateway: [0, -580] }, links: [['controller', 'server'], ['server', 'svcB'], ['server', 'gateway']] }, { controller: '시험 도구', svcB: '가짜 알림', gateway: '가짜 결제' });
const CLOCK = cast({ things: { controller: [0, 0], server: [-300, 0], scheduler: [0, -300] }, links: [['controller', 'server'], ['server', 'scheduler'], ['controller', 'scheduler']] }, { controller: '시험 도구', scheduler: '시계' });
const SHIP = cast({ things: { laptop: [0, 0], controller: [0, -290], serverB: [-290, -290], server: [0, -580] }, links: [['laptop', 'controller'], ['controller', 'serverB'], ['controller', 'server']] }, { laptop: '개발자', controller: '배포 도구', serverB: '예약 서버 1', server: '예약 서버 2' });

export const ship = {
  id: 'ship',
  title: '시험하고 조금씩 내보내기',
  summary: '시험 용이성, 상태의 제어와 관찰, 샌드박스, 녹화와 재생, 단계적 출시, 되돌리기, 배포 스크립트',
  legend,
  steps: [
    {
      kind: '문제', short: '내일 봐야', title: '하루를 기다려야 맞는지 압니다',
      body: ['“진료 하루 전 알림”을 만들었습니다. 잘 되는지 보려면 내일 예약을 하나 넣고 하루를 기다려야 합니다. 알림이 안 오면 고치고 또 하루를 기다립니다. 결제까지 시험하려면 진짜 카드로 진짜 돈을 내야 합니다.', '시험으로 잘못을 쉽게 드러낼 수 있는 성질이 <strong>시험하기 쉬움</strong>(시험 용이성, testability)입니다. 시험하려면 두 가지가 되어야 합니다. <strong>원하는 상황을 만들 수 있고</strong>(제어), <strong>그 결과를 볼 수 있어야</strong>(관찰) 합니다.'],
      ...CLOCK, packets: [ask('controller', 'server', 0, '알림 확인'), ask('server', 'scheduler', 1.2, '지금 몇 시?'), answer('scheduler', 'server', 2.4, '오늘 9시')], notes: [{ on: 'server', at: 3.6, text: '아직 아님', tone: 'bad' }],
      cards: [{ title: '알림을 한 번 시험하는 데 (예)', cols: ['하는 일', '걸리는 시간'], lines: timeline([[['예약 넣기', '1분'], 1], [['알림이 오는지 기다리기', '하루'], 3.6, '너무 김', 'bad'], [['고치고 다시', '또 하루'], 4.1, '', 'bad']]) }],
    },
    {
      kind: '해결', short: '제어와 관찰', title: '시계를 바꿔 끼웁니다',
      body: ['예약 서버가 시계를 직접 읽지 않고 <strong>밖에서 받게</strong> 고쳤습니다. 평소에는 진짜 시계를 받고, 시험할 때는 시험 도구가 “내일 아침 9시”라고 말해 줍니다. 하루가 0.01초로 줄었습니다. 데이터가 오는 곳을 바꿔 끼울 수 있게 하는 전술이 <strong>데이터 출처 추상화</strong>(abstract data sources)입니다.', '안의 상태를 넣거나 꺼내 볼 수 있는 시험용 창구를 두는 것은 <strong>전용 인터페이스</strong>(specialized interfaces)입니다. 상태를 여기저기 두지 않고 <strong>한곳에 모으면</strong>(localize state storage) 시작할 상태를 만들기도 쉽습니다.', '시험용 창구가 실제 서비스에 그대로 열려 있으면 공격자가 씁니다. 내보낼 때는 막아 둡니다.'],
      ...CLOCK, packets: [ask('controller', 'scheduler', 0, '내일 9시로'), ask('controller', 'server', 1.3, '알림 확인'), ask('server', 'scheduler', 2.5, '지금 몇 시?'), answer('scheduler', 'server', 3.7, '내일 9시')], notes: [{ on: 'server', at: 4.9, text: '알림을 보냄' }],
      code: {
        JavaScript: "const DAY = 24 * 60 * 60 * 1000;\n// now는 시계를 읽는 함수. 밖에서 받는다\nconst due = (visit, now) =>\n  visit - now() <= DAY;\ndue(visit, Date.now);          // 평소\ndue(visit, () => visit - DAY); // 시험",
        Python: 'DAY = 24 * 60 * 60\n# now는 시계를 읽는 함수. 밖에서 받는다\ndef due(visit, now):\n  return visit - now() <= DAY\ndue(visit, time.time)           # 평소\ndue(visit, lambda: visit - DAY)  # 시험',
        Java: 'long DAY = 24 * 60 * 60 * 1000;\n// now는 시계를 읽는 함수. 밖에서 받는다\nboolean due(long visit,\n    Supplier<Long> now) {\n  return visit - now.get() <= DAY;\n}\ndue(visit, System::currentTimeMillis);\ndue(visit, () -> visit - DAY); // 시험',
        Kotlin: 'val DAY = 24 * 60 * 60 * 1000L\n// now는 시계를 읽는 함수. 밖에서 받는다\nfun due(visit: Long, now: () -> Long) =\n  visit - now() <= DAY\ndue(visit, System::currentTimeMillis)\ndue(visit) { visit - DAY } // 시험',
      },
    },
    {
      kind: '개념', short: '샌드박스', title: '마음껏 망쳐도 되는 곳',
      body: ['예약을 취소하고 돈을 돌려주는 시험을 진짜 서비스에서 할 수는 없습니다. 그래서 <strong>바깥과 떼어 놓은 연습장</strong>을 만듭니다. 결제 회사와 알림 서버 자리에 가짜를 놓아, 부탁받은 것을 적어 두기만 하게 합니다. 이것이 <strong>샌드박스</strong>(sandbox)입니다. 무슨 짓을 해도 되돌릴 수 있습니다.', '대가는 <strong>진짜와의 차이</strong>입니다. 가짜 결제는 늘 바로 “됨”이라고 하지만 진짜는 가끔 3초 뒤에 거절합니다. 그래서 가짜도 늦거나 거절하게 만들어 시험하고, 마지막에는 결제 회사가 마련해 둔 시험용 창구로 한 번 더 봅니다.', '연습장에 진짜 환자의 정보를 복사해 넣지 않습니다.'],
      ...LAB, packets: [ask('controller', 'server', 0, '취소'), ask('server', 'gateway', 1.2, '환불'), ask('server', 'svcB', 1.6, '취소 알림'), answer('gateway', 'server', 2.6, '됨'), answer('server', 'controller', 3.9, '취소됨')],
      cards: [{ title: '가짜가 적어 둔 것', cols: ['누가', '받은 부탁'], lines: timeline([[['가짜 결제', '환불 5,000원'], 2.2, '돈은 안 나감'], [['가짜 알림', '취소 문자 1통'], 2.6, '문자는 안 감']]) }],
    },
    {
      kind: '개념', short: '녹화와 재생', title: '그날 그 순간을 다시 틉니다',
      body: ['금요일 오후에 딱 한 번 예약이 겹쳤습니다. 다시 해 봐도 멀쩡합니다. 이런 잘못은 그때의 상황을 다시 만들지 못해 찾기 어렵습니다. 그래서 창구를 지나는 요청을 <strong>차례대로 적어 두었다가</strong> 샌드박스에서 똑같이 다시 보냅니다. 이것이 <strong>녹화와 재생</strong>(record/playback)입니다.', '코드 안에 “예약된 수는 자리 수보다 많을 수 없다”처럼 <strong>늘 참이어야 하는 말</strong>을 적어 두고 어기면 바로 멈추게 하기도 합니다(<strong>실행되는 확인문</strong>, executable assertions). 잘못이 생긴 바로 그 자리를 알려 줍니다.', '녹화에는 저장할 자리가 들고 환자의 정보가 섞입니다. 이름을 가린 뒤 적고, 필요한 창구만 녹화합니다.'],
      ...cast(row('file', 'server'), { file: '금요일 녹화', server: '연습용 서버' }), packets: ['김 9시', '이 10시', '박 10시'].map((n, i) => data('file', 'server', i * 1.2, n)), notes: [{ on: 'server', at: 3.6, text: '여기서 겹침', tone: 'bad' }],
      cards: [{ title: '다시 튼 요청 (예)', cols: ['때', '요청', '10시 예약'], lines: timeline([[['14:02:10', '김, 9시', '0명'], 1], [['14:02:11', '이, 10시', '1명'], 2.2], [['14:02:11', '박, 10시', '2명'], 3.4, '자리는 하나', 'bad']]) }],
    },
    {
      kind: '개념', short: '복잡도 줄이기', title: '경우의 수가 적어야 다 봅니다',
      body: ['예약을 켜고 끄는 설정이 하나면 볼 경우가 둘, 셋이면 여덟, 열이면 천이십넷입니다. 서로 영향을 주는 것이 많을수록 다 시험할 수 없습니다. 그림의 블록은 설정 셋을 끄고(0) 켠(1) 경우를 모두 늘어놓은 것입니다. 서로 부르는 관계를 줄이고 얽힌 고리를 푸는 것이 <strong>구조의 복잡도 줄이기</strong>(limit structural complexity)입니다.', '같은 시험이 어떤 때는 되고 어떤 때는 안 되면 믿을 수 없습니다. 여러 일이 끝나는 순서, 무작위 값처럼 <strong>할 때마다 달라지는 것</strong>을 줄이는 것이 <strong>비결정성 줄이기</strong>(limit nondeterminism)입니다. 동시에 하는 일을 늘려 빨라지면 이것도 함께 늘어납니다.'],
      things: {}, trays: [{ label: '설정 셋의 경우', at: [0, 0], lines: ['000', '001', '010', '011', '100', '101', '110', '111'].map((n, i) => ({ cells: [n], at: 0.3 + (i < 2 ? 0 : i < 4 ? 1.2 : 2.4) + i * 0.1, state: 'checking' })) }],
      cards: [{ title: '켜고 끄는 설정의 수', cols: ['설정', '시험할 경우'], lines: timeline([[['1개', '2가지'], 0.4], [['2개', '4가지'], 1.8], [['3개', '8가지'], 3.4], [['10개', '1,024가지'], 4, '다 못 봄', 'bad']]) }],
    },
    {
      kind: '문제', short: '한꺼번에', title: '모두에게 내보냈다가 모두 멈췄습니다',
      body: ['시험을 다 통과한 새 버전을 예약 서버 두 대에 한꺼번에 올렸습니다. 그런데 실제 환자의 휴대폰 가운데 옛 기종에서 예약이 되지 않았습니다. <strong>모든 환자가 한꺼번에</strong> 새 버전을 받았으니 옛 기종을 쓰는 환자는 모두 막혔습니다.', '새 버전을 예측할 수 있는 시간과 수고로 내보낼 수 있고, 잘못되면 되돌릴 수 있는 성질이 <strong>배포하기 쉬움</strong>(배포 용이성, deployability)입니다. 재는 것은 내보내는 데 걸린 시간, 실패했을 때 <strong>영향받은 환자의 수</strong>, 되돌리는 데 걸린 시간입니다.'],
      ...SHIP, packets: [ask('laptop', 'controller', 0, '새 버전'), data('controller', 'serverB', 1.2, '새 버전'), data('controller', 'server', 1.2, '새 버전')], notes: [{ on: 'controller', at: 3, text: '오류가 쏟아짐', tone: 'bad' }],
      cards: [{ title: '한꺼번에 내보낸 날 (예)', cols: ['재는 것', '값'], lines: timeline([[['새 버전을 받은 환자', '100%'], 2.2, '', 'checking'], [['예약을 못 한 환자', '8%'], 3, '옛 기종 모두', 'bad'], [['되돌리는 데', '1시간'], 3.6, '', 'bad']]) }],
    },
    {
      kind: '해결', short: '단계적 출시', title: '열 명 중 한 명에게 먼저',
      body: ['먼저 환자의 10%에게만 새 버전을 보여 주고 오류가 늘어나는지 봅니다. 괜찮으면 50%, 100%로 넓힙니다. 이것이 <strong>단계적 출시</strong>(scale rollouts)입니다. 옛 기종의 문제가 있어도 <strong>열 명 중 한 명 안에서</strong> 드러납니다.', '대가는 그동안 <strong>옛 버전과 새 버전이 함께 돈다</strong>는 것입니다. 둘이 같은 예약 DB를 쓰므로 새 버전이 표의 모양을 바꾸면 옛 버전이 깨집니다. 여러 버전이 함께 있어도 말이 통하게 하는 것이 <strong>서비스 사이의 대화 관리</strong>(manage service interactions)입니다.', '환자가 하루 스무 명이면 10%는 두 명이라 아무것도 알 수 없습니다. 그럴 때는 직원이 먼저 써 보는 편이 낫습니다.'],
      things: {}, trays: [{ label: '환자 열 명', at: [0, 0], lines: Array.from({ length: 10 }, (_, i) => ({ cells: [i + 1], then: i === 0 ? [{ at: 0.6, state: 'checking' }, { at: 2, state: 'new' }] : [{ at: i < 5 ? 2.4 + i * 0.1 : 4 + i * 0.1, state: 'new' }] })) }],
      cards: [{ title: '새 버전을 받은 환자 (예)', cols: ['단계', '오류'], lines: timeline([[['10%', '0.1%'], 1.8, '괜찮음'], [['50%', '0.1%'], 3.6, '괜찮음'], [['100%', '0.1%'], 5.2, '다 됨']]) }],
    },
    {
      kind: '해결', short: '되돌리기', title: '고치기 전에 먼저 되돌립니다',
      body: ['10%에서 오류가 늘었습니다. 원인을 찾는 데는 몇 시간이 걸리니 <strong>먼저 옛 버전으로 되돌립니다</strong>(롤백, roll back). 앞에서는 데이터를 되돌렸고 이번에는 프로그램을 되돌립니다. 옛 버전을 지우지 않고 남겨 두어야 금방 됩니다.', '새 기능을 <strong>스위치 뒤에</strong> 숨겨 두면 더 빠릅니다. 프로그램은 그대로 두고 스위치만 끕니다. 이것이 <strong>기능 스위치</strong>(feature toggle)입니다. 다 쓴 스위치를 치우지 않으면 앞에서 본 “설정 열 개”가 됩니다.', '새 버전이 DB의 칸을 지웠다면 되돌릴 수 없습니다. 그래서 칸은 <strong>먼저 더하고, 옛 버전이 다 사라진 뒤에</strong> 지웁니다.'],
      ...PAIR, labels: { ...PAIR.labels, serverB: '옛 버전', server: '새 버전' }, packets: [...along(['customer', 'balancer', 'server'], 0, '예약'), ...along(['customer', 'balancer', 'serverB'], 3.6, '예약')], off: { server: 3.2 }, notes: [{ on: 'server', at: 2.2, text: '오류', tone: 'bad' }],
      cards: [{ title: '되돌리는 데 드는 시간 (예)', cols: ['방법', '시간'], lines: timeline([[['원인을 찾아 고침', '몇 시간'], 2.4, '', 'passed'], [['옛 버전으로 보냄', '1분'], 5.8], [['스위치 끄기', '1초'], 6.2]]) }],
    },
    {
      kind: '개념', short: '배포 스크립트', title: '사람의 손을 줄입니다',
      body: ['배포하는 날 사람이 명령 열두 개를 차례로 쳤습니다. 피곤한 날 7번째를 빠뜨리자 서버 두 대의 설정이 달라졌습니다. 이 명령을 파일에 적어 <strong>늘 똑같이 실행되게</strong> 하는 것이 <strong>배포 명령 스크립트</strong>(script deployment commands)입니다. 이 파일도 코드처럼 검토하고, 시험하고, 버전을 남깁니다.', '예약 서버가 쓰는 라이브러리와 설정을 <strong>한 꾸러미로 묶어</strong> 보내면 “내 컴퓨터에서는 됐는데”가 줄어듭니다(<strong>의존물 함께 싸기</strong>, package dependencies).', '대가는 스크립트도 고장 난다는 것입니다. 틀린 스크립트는 서버 백 대를 <strong>똑같이, 순식간에</strong> 망칩니다. 그래서 한 대에 먼저 하고 확인합니다.'],
      ...SHIP, packets: [ask('laptop', 'controller', 0, '배포해'), data('controller', 'serverB', 1.2, '꾸러미'), answer('serverB', 'controller', 2.9, '정상'), data('controller', 'server', 4.2, '꾸러미')],
      cards: [{ title: '스크립트에 적힌 차례', lines: timeline([['꾸러미를 1번 서버에 보내기', 2.2, '됨'], ['1번 서버가 정상인지 묻기', 3.9, '정상'], ['2번 서버에 똑같이 하기', 5.2, '됨']]) }],
    },
    {
      kind: '요약', short: '정리', title: '작게 해 보고, 되돌릴 수 있게',
      body: ['<dl class="terms"><dt>제어와 관찰</dt><dd>전용 인터페이스, 녹화와 재생, 샌드박스로 상황을 만들고 결과를 봄</dd><dt>복잡도 줄이기</dt><dd>얽힘과 할 때마다 달라지는 것을 줄임</dd><dt>배포 과정 관리</dt><dd>단계적 출시, 되돌리기, 배포 명령 스크립트</dd><dt>배포된 시스템 관리</dt><dd>대화 관리, 의존물 함께 싸기, 기능 스위치</dd></dl>', '이제 새 버전도 마음 놓고 내보냅니다. 그런데 할머니 한 분이 <strong>버튼을 잘못 눌러 검사 예약을 취소했습니다</strong>. 시스템은 시킨 대로 했을 뿐입니다.'],
      ...cast(fork('controller', 'serverB', 'server'), { controller: '배포 도구', serverB: '예약 서버 1', server: '예약 서버 2' }), packets: [data('controller', 'serverB', 0, '새 버전'), answer('serverB', 'controller', 1.4, '정상'), data('controller', 'server', 2.8, '새 버전')],
      cards: [{ title: '잘못이 드러나는 곳', cols: ['언제', '다치는 환자'], lines: marked([[['샌드박스에서', '없음'], 0.6], [['10%에서', '열 명 중 한 명 안쪽'], 1.6, '', 'checking'], [['한꺼번에 낸 뒤', '누구나'], 2.6, '', 'bad']]) }],
    },
  ],
};
