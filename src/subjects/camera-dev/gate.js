import { answer, ask } from '../../story.js';
import { DOWN, handles, image, legend, marked, mine, timeline, trip } from './kit.js';

const LINE = mine(DOWN, 1);
// 두 앱이 카메라 서비스에 부탁한다
const TWO = { things: { service: [0, 0], camapp: [-290, 0], phone: [0, 290] }, links: [['camapp', 'service'], ['phone', 'service']], zones: [{ label: '내 코드', at: [-88, -88, 88, 88], side: true }] };

export const gate = {
  id: 'gate',
  title: '프레임워크 개발자: 문지기와 호환성',
  summary: '여는 검사, 비용 점수, 양보, 잠금, 새 설정 더하기, 옛 HAL, 합성 스트림',
  legend,
  steps: [
    {
      kind: '개념', short: '여는 검사', title: '정해진 순서로 묻습니다',
      body: ['앱이 카메라를 열어 달라고 하면 카메라 서비스가 차례로 확인합니다. 권한이 있는지, <strong>지금 쓰이는 앱</strong>인지, 센서 전체가 꺼져 있지 않은지입니다. 하나라도 걸리면 HAL까지 가지 않고 거절합니다. 이 일은 <code>validateClientPermissionsLocked</code>가 <code>hasPermissionsForCamera</code>, <code>isUidActive</code>, <code>isSensorPrivacyEnabled</code>를 차례로 불러 합니다.', '거절할 때는 <strong>이유를 구별해서</strong> 돌려줍니다. 그래야 앱이 권한을 부탁할지, 기다릴지 정할 수 있습니다. 카메라 차단 스위치는 다릅니다. 지원하는 폰에서는 거절하지 않고 열어 준 뒤 검은 이미지를 보냅니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0, '열기'), ask('service', 'hal', 3.2, '열기'), answer('hal', 'service', 4.6, '열림'), answer('service', 'camapp', 5.8, '열림')], notes: [{ on: 'service', at: 1, until: 3.1, text: '차례로 확인' }],
      cards: [{ title: '확인하는 순서', cols: ['질문', '걸리면'], lines: marked([[['카메라 권한이 있나', '권한 없음'], 1.4, '통과'], [['뒤로 물러난 앱인가', '사용 불가'], 2, '통과'], [['모든 센서가 꺼졌나', '사용 불가'], 2.6, '통과']]) }],
    },
    {
      kind: '개념', short: '비용 점수', title: '함께 켤 양을 점수로 잽니다',
      body: ['카메라를 여럿 켜면 ISP와 메모리를 나눠 써야 합니다. 폰마다 감당할 수 있는 양이 달라서, HAL이 카메라마다 <strong>비용 점수</strong>를 알려 줍니다. 카메라 서비스는 합계가 100점을 넘는지 봅니다. HAL은 <code>getResourceCost</code>로 점수를 답하고, 100점은 <code>ClientManager</code>의 <code>DEFAULT_MAX_COST</code>에 적혀 있습니다.', '점수와 별개로 “이 둘은 같이 못 켠다”는 목록도 받습니다. 넘치면 <strong>덜 급한 앱부터</strong> 내보냅니다. 가장 급한 앱이 혼자 여럿을 켤 때는 100점을 넘어도 열어 보고, 정말 켤 수 있는지는 HAL이 답합니다. 같이 못 켜는지는 <code>isConflicting</code>이 봅니다.'],
      things: {}, trays: [{ label: '켜진 카메라의 점수 (예)', at: [0, 0], lines: [{ cells: [50], at: 0.6, state: 'new' }, { cells: [40], at: 1.6, state: 'new' }, { cells: [30], at: 2.6, state: 'bad' }] }],
      cards: [{ title: '점수 더하기 (예)', cols: ['열려는 카메라', '점수', '합계'], lines: timeline([[['뒤 카메라', '50', '50'], 0.6, '열림'], [['앞 카메라', '40', '90'], 1.6, '열림'], [['USB 카메라', '30', '120'], 2.6, '넘침', 'bad']]) }],
    },
    {
      kind: '개념', short: '누가 양보하나', title: '급한 앱에게 자리를 내줍니다',
      body: ['둘이 부딪치면 카메라 서비스는 시스템 서버에 두 앱이 <strong>얼마나 급한지</strong> 묻습니다. 화면에 보이는 앱이 뒤에 숨은 앱보다 급합니다. 새로 온 쪽이 같거나 더 급하면 먼저 쓰던 앱을 내보냅니다. 묻는 함수는 <code>getProcessStatesScoresFromPids</code>이고, 누구를 내보낼지는 <code>wouldEvict</code>가 고릅니다. 이름은 “내보내게 될 것인가”라는 뜻입니다.', '먼저 쓰던 쪽이 더 급하면 <strong>새로 온 쪽을 거절</strong>합니다. 같은 앱이 같은 카메라를 두 번 열면 나중에 연 것이 이깁니다. 시스템 서버에 묻는 과정은 그림에서 줄였습니다.'],
      ...TWO, packets: [ask('camapp', 'service', 0, '열기'), answer('service', 'camapp', 1.2, '열림'), ask('phone', 'service', 2.8, '열기'), answer('service', 'camapp', 4.6, '빼앗김'), answer('service', 'phone', 5.8, '열림')], notes: [{ on: 'service', at: 3.8, until: 5.6, text: '누가 급한가' }],
      cards: [{ title: '새로 온 앱이', cols: ['견주면', '결과'], lines: [{ cells: ['더 급하거나 같음', '먼저 쓰던 앱이 나감'], then: [{ at: 4.6, state: 'new', note: '이 경우' }] }, { cells: ['덜 급함', '새로 온 앱을 거절'] }] }],
    },
    {
      kind: '문제', short: '긴 잠금', title: '한 앱이 늦으면 모두 기다립니다',
      body: ['카메라 서비스는 어느 앱이 어느 카메라를 쓰는지 목록에 적습니다. 두 앱이 동시에 들어와 이 목록을 고치면 내용이 엉킵니다. 그래서 카메라 서비스는 한 번에 한 앱만 들어오게 <strong>잠금</strong>을 겁니다. 스레드가 잠금을 쥐고 있으면 다른 스레드는 풀릴 때까지 기다립니다.', '그런데 잠금을 쥔 채로 느린 HAL의 답을 기다리면 뒤에 온 앱도 함께 멈춥니다. 여는 부탁은 <strong>3초</strong>를 기다려도 차례가 오지 않으면 거절됩니다. 아무 잘못이 없는 앱이 오류를 받습니다. HAL은 그림에서 줄였습니다. 이 3초가 <code>DEFAULT_CONNECT_TIMEOUT_NS</code>입니다.'],
      ...TWO, packets: [ask('camapp', 'service', 0, '열기'), ask('phone', 'service', 1.4, '열기'), answer('service', 'phone', 5.6, '거절')], notes: [{ on: 'service', at: 1, until: 5.4, text: 'HAL 기다림' }, { on: 'phone', at: 6.6, text: '못 엶', tone: 'bad' }],
      cards: [{ title: '문 앞의 잠금', cols: ['앱', '상태'], lines: [{ cells: ['카메라 앱', '잠금을 쥠'], at: 1, state: 'checking', note: '느린 HAL' }, { cells: ['통화 앱', '3초 기다림'], at: 2.4, state: 'checking', then: [{ at: 5.4, state: 'bad', cells: ['통화 앱', '차례가 안 옴'], note: '거절' }] }] }],
    },
    {
      kind: '해결', short: '짧은 잠금', title: '기다릴 때는 잠금을 놓습니다',
      body: ['잠금은 <strong>목록을 고치는 짧은 순간</strong>에만 쥡니다. HAL이나 다른 스레드가 끝나기를 기다릴 때는 먼저 놓습니다. 그러면 한 앱이 느려도 다른 앱은 지나갑니다.', '잠금을 쥔 채 서로를 기다리면 영영 풀리지 않는 <strong>교착</strong>에 빠집니다. 그래서 <code>Camera3Device</code>의 코드에는 “이 잠금을 쥐고 부르지 말 것” 같은 주석이 많습니다. 코드를 고치기 전에 어떤 잠금을 언제 쥐는지부터 읽습니다. 카메라를 여는 코드에는 아직 잠금을 오래 쥐는 곳도 있습니다.'],
      ...TWO, packets: [ask('camapp', 'service', 0, '부탁'), ask('phone', 'service', 1.4, '부탁'), answer('service', 'phone', 2.8, '됐음'), answer('service', 'camapp', 4.4, '됐음')], notes: [{ on: 'service', at: 1, until: 4.2, text: '잠금 놓음' }],
      cards: [{ title: '문 앞의 잠금', cols: ['앱', '상태'], lines: [{ cells: ['카메라 앱', '놓고 HAL 기다림'], at: 1, state: 'checking', note: '느린 HAL', then: [{ at: 4.4, state: 'new', note: '끝' }] }, { cells: ['통화 앱', '바로 지나감'], at: 2.4, state: 'new', note: '끝' }] }],
    },
    {
      kind: '개념', short: '새 설정 더하기', title: '표에 한 번 적으면 코드가 생깁니다',
      body: ['새 설정 하나를 만들면 자바의 이름, C++의 번호, HAL의 AIDL, 설명서가 모두 같아야 합니다. 손으로 맞추면 반드시 어긋납니다. 그래서 <strong><code>metadata_definitions.xml</code></strong> 한 곳에만 적습니다.', '생성 도구 <code>metadata-generate</code>를 돌리면 나머지가 만들어집니다. 앱에 공개한 이름은 <strong>나중에 되돌리기 어려우므로</strong>, 처음에는 숨겨 두거나 제조사가 따로 더하는 설정(벤더 태그)으로 시험하기도 합니다. 이 설정을 지원하지 않는 폰에서 어떻게 되는지도 함께 정합니다.'],
      things: { file: [0, 0], fwk: [-290, 0], service: [0, -290], hal: [290, 0] }, links: [['file', 'fwk'], ['file', 'service'], ['file', 'hal']], labels: { file: '설정 정의표' }, legend: { write: '만들어진 코드' },
      packets: [image('file', 'fwk', 0.4, '자바 키'), image('file', 'service', 0.8, 'C++ 번호'), image('file', 'hal', 1.2, 'AIDL')],
      cards: [{ title: '새 설정이 나가기까지', lines: timeline([['정의표에 뜻과 범위를 적는다', 0], ['도구로 코드를 만든다', 1.4], ['HAL이 지원 여부를 적는다', 2.4], ['시험(CTS)을 함께 만든다', 3]]) }],
    },
    {
      kind: '개념', short: '옛 HAL', title: '새 안드로이드가 옛 HAL을 만납니다',
      body: ['폰을 업데이트해도 HAL은 예전 것 그대로일 수 있습니다. 그래서 카메라 서비스는 HAL의 <strong>버전</strong>을 먼저 보고, 옛 HAL에 없는 함수는 부르지 않습니다.', '새 기능이 없으면 세 가지 중 하나를 합니다. 대신 해 주거나, 없다고 능력표에 적거나, 안전한 기본값을 채웁니다. 앱은 <strong>능력표만 보면</strong> 되고 HAL의 버전은 몰라도 됩니다.'],
      things: { service: [0, 0], hal: [-290, 0], halB: [0, -290] }, links: [['service', 'hal'], ['service', 'halB']], zones: [{ label: '내 코드', at: [-88, -88, 88, 88], side: true }],
      packets: [ask('service', 'hal', 0, '버전?'), ask('service', 'halB', 0.4, '버전?'), answer('hal', 'service', 1.4, '옛 버전'), answer('halB', 'service', 1.8, '새 버전')], notes: [{ on: 'hal', at: 2.6, text: '옛 HAL' }, { on: 'halB', at: 3, text: '새 HAL' }],
      cards: [{ title: '앱이 “2배 줌”을 부탁하면', cols: ['HAL', '카메라 서비스가'], lines: timeline([[['옛 HAL', '네모로 바꿔 전함'], 2.6], [['새 HAL', '그대로 전함'], 3]]) }],
    },
    {
      kind: '개념', short: '합성 스트림', title: 'HAL이 못 만드는 형식을 만듭니다',
      body: ['앱이 HEIC(JPEG보다 작게 압축하는 형식) 사진을 부탁했는데 HAL은 이 형식을 모를 수 있습니다. 카메라 서비스가 HAL에서 <strong>압축하지 않은 이미지</strong>를 받아 인코더에 맡기고, 나눠 압축된 조각들을 사진 한 장으로 합쳐 앱에 넘깁니다.', '앱에는 스트림 하나로 보이지만 안에서는 여럿이라 <strong>합성 스트림</strong>이라고 합니다. 심도 사진(거리 정보가 든 사진)은 JPEG와 거리 정보를, 울트라 HDR 사진은 색이 더 풍부한 이미지를 받아 만듭니다. 사진을 못 만들 때만 앱에 <strong>한 번</strong> 알립니다. 이름은 <code>HeicCompositeStream</code>, <code>DepthCompositeStream</code>, <code>JpegRCompositeStream</code>입니다.'],
      legend: handles, things: { camapp: [0, 0], service: [0, -280], hal: [0, -560], codec: [-290, -280] }, links: [['camapp', 'service'], ['service', 'hal'], ['service', 'codec']], zones: LINE.zones,
      packets: [ask('camapp', 'service', 0, 'HEIC로'), ask('service', 'hal', 1.2, '압축 없이'), image('hal', 'service', 2.8, 'YUV'), image('service', 'codec', 4, 'YUV'), image('codec', 'service', 5.8, '조각들'), image('service', 'camapp', 7.2, 'HEIC')], notes: [{ on: 'codec', at: 5, until: 5.7, text: '압축' }, { on: 'service', at: 6.8, until: 7.5, text: '합치기' }],
    },
    {
      kind: '요약', short: '정리', title: '모든 앱과 모든 폰 사이에 섭니다',
      body: ['<dl class="terms"><dt>비용 점수</dt><dd>함께 켤 양을 100점과 견줍니다</dd><dt>잠금</dt><dd>짧게 쥐고, 기다릴 때는 놓습니다</dd><dt>설정 정의표</dt><dd>한 곳에 적고 코드를 만듭니다</dd><dt>합성 스트림</dt><dd>HAL에 없는 형식을 만듭니다</dd></dl>', '이제 약속의 반대편, HAL 개발자의 자리에 앉아 봅니다.'],
      ...LINE, packets: trip(DOWN, 0, '열기', '열림'),
    },
  ],
};
