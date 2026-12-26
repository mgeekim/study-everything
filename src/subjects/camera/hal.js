import { answer, ask } from '../../story.js';
import { fork, handles, image, legend, marked, process, row, still, timeline, tower } from './kit.js';

const LOW = { ...row('service', 'hal'), zones: [process('cameraserver', 0), process('HAL 프로세스', 1)] };

export const hal = {
  id: 'hal',
  title: 'HAL: 제조사의 몫',
  summary: '공통 약속을 지키며 저마다의 하드웨어를 움직입니다',
  legend,
  steps: [
    {
      kind: '개념', short: '공통 약속', title: '안은 달라도 겉은 같습니다',
      body: ['<strong>HAL</strong>(하드웨어 추상화 계층)은 안드로이드가 정한 함수 목록을 제조사가 자기 하드웨어에 맞게 채운 것입니다.', '카메라 서비스는 어느 회사의 폰이든 <strong>같은 함수</strong>를 부릅니다. 그 안에서 어떤 센서를 어떻게 움직일지는 HAL만 압니다.'],
      ...fork('service', 'hal', 'halB'), packets: [ask('service', 'hal', 0.2, '한 장'), ask('service', 'halB', 0.2, '한 장'), answer('hal', 'service', 1.8, '결과'), answer('halB', 'service', 2.1, '결과')],
      notes: [{ on: 'hal', at: 1.2, text: 'A사의 방법' }, { on: 'halB', at: 1.2, text: 'B사의 방법' }],
      cards: [{ title: '같은 것과 다른 것', cols: ['', '제조사마다'], lines: still(['부르는 함수', '같음'], ['안쪽 구현', '다름'], ['화질 처리', '다름']) }],
    },
    {
      kind: '개념', short: '세 인터페이스', title: '찾고, 열고, 찍는 창구',
      body: ['카메라 서비스는 이 폰에 어떤 카메라가 있는지 처음에는 모릅니다. 그래서 HAL에 묻고, 받은 <strong>카메라 목록</strong>을 기억해 둡니다.', 'HAL은 세 단계의 창구를 줍니다. <code>Provider</code>는 어떤 카메라가 있는지 답하고, <code>Device</code>는 카메라 한 대를, <code>Session</code>은 열려 있는 카메라를 나타냅니다. 카메라를 열면 HAL이 Session을 돌려주고, 촬영은 그 Session에 부탁합니다.', '결과는 반대 방향의 <code>ICameraDeviceCallback</code>으로 돌아옵니다. AOSP의 <code>hardware/interfaces/camera</code>에 정의되어 있습니다.'],
      ...LOW, packets: [ask('service', 'hal', 0, '어떤 카메라가 있나요?'), answer('hal', 'service', 1.2, '0번, 1번'), ask('service', 'hal', 2.6, '0번 열기'), answer('hal', 'service', 3.8, '0번 세션'), ask('service', 'hal', 5.2, '촬영 요청'), answer('hal', 'service', 6.4, '결과')],
      cards: [{ title: 'HAL 인터페이스', cols: ['이름', '하는 일'], lines: timeline([[['ICameraProvider', '목록 답하기'], 1], [['ICameraDevice', '열기'], 3.6], [['ICameraDeviceSession', '설정, 촬영'], 4.8], [['ICameraDeviceCallback', '결과 알림'], 7.4]]) }],
    },
    {
      kind: '개념', short: '스트림 설정', title: 'configureStreams로 스트림을 준비합니다',
      body: ['세션을 만들면 카메라 서비스가 <code>configureStreams</code> 함수로 스트림 목록을 HAL에 넘깁니다. HAL은 센서를 어떤 크기와 속도로 읽을지(센서 모드)와 이미지를 다듬을 단계(처리 파이프라인)를 정하고, <strong>버퍼가 몇 개 필요한지</strong> 답합니다.', '스트림 설정은 센서와 처리 단계를 모두 다시 준비하는 무거운 일입니다. 약속에는 500ms 안에 끝내는 것이 좋고, 1초는 넘기지 말라고 적혀 있습니다. 모드를 바꿀 때 화면이 잠깐 멈추는 이유입니다.'],
      ...LOW, packets: [ask('service', 'hal', 0, '화면용, 사진용'), answer('hal', 'service', 3, '버퍼 수')],
      notes: [{ on: 'hal', at: 1, until: 3, text: '다시 설정하는 중' }],
      cards: [{ title: '스트림별 답의 예', cols: ['스트림', '최대 버퍼'], lines: marked([[['화면용 1920×1080', '4'], 4, '정해짐'], [['사진용 4000×3000', '2'], 4.2, '정해짐']]) }],
    },
    {
      kind: '개념', short: '요청 받기', title: '받기만 하고 결과는 나중에 보냅니다',
      body: ['<code>processCaptureRequest</code>는 사진이 다 될 때까지 기다리지 않습니다. 다음 요청을 받을 준비가 되면 바로 끝나고, 결과는 HAL이 나중에 따로 보냅니다.', '그림의 번호는 요청을 보낸 순서이고, 요청 하나로 한 장면을 찍습니다. 미리보기 중에는 이런 요청이 1초에 30번쯤 이어집니다. 셔터를 누르면 3번처럼 <strong>사진과 화면</strong>을 함께 부탁하는 요청이 끼어듭니다.', '이 함수가 늦게 끝나면 다음 요청도 늦어져 화면이 끊깁니다. 한 프레임 간격 안에 끝내는 것이 권장됩니다. 30fps라면 <strong>약 33ms</strong>입니다.'],
      ...LOW, packets: [0, 0.8, 1.6, 2.4].map((t, i) => ask('service', 'hal', t, `${i + 1}번 ${i === 2 ? '사진+화면' : '화면'}`)).concat([answer('hal', 'service', 3.2, '1번 화면'), answer('hal', 'service', 4, '2번 화면')]),
      cards: [{ title: 'HAL 안의 요청', cols: ['번호', '받을 곳'], lines: ['화면', '화면', '사진+화면', '화면'].map((to, i) => ({ cells: [`${i + 1}번`, to], at: 1 + i * 0.8, state: 'checking', note: '처리 중', then: i < 2 ? [{ at: 3.2 + i * 0.8, state: 'new', note: '결과 보냄' }] : [] })) }],
    },
    {
      kind: '개념', short: '결과 보내기', title: '준비된 것부터 나눠서 돌려줍니다',
      body: ['HAL은 요청 하나의 결과를 한꺼번에 보내지 않습니다. 빛을 모으기 시작하면 먼저 “지금 찍기 시작했습니다”라고 <strong>셔터 시각</strong>을 알립니다(<code>notify</code>). 그다음 촬영 정보와 이미지의 번호표를 <strong>준비되는 대로</strong> 보냅니다(<code>processCaptureResult</code>).', '촬영에 실패해도 번호표는 꼭 돌려줍니다. 그래야 그 버퍼를 다음 장에 다시 쓸 수 있습니다. 촬영 정보와 번호표 중 무엇이 먼저 올지는 정해져 있지 않습니다. 그림은 한 가지 예입니다.'],
      ...LOW, legend: handles, packets: [ask('service', 'hal', 0, '5번 요청'), answer('hal', 'service', 1.6, '셔터 시각'), answer('hal', 'service', 3, '촬영 정보'), image('hal', 'service', 4.4, '번호표')],
      cards: [{ title: '5번 요청의 결과', cols: ['온 것', '보낸 함수'], lines: timeline([[['셔터 시각', 'notify'], 2.6], [['촬영 정보', 'processCaptureResult'], 4], [['이미지의 번호표', 'processCaptureResult'], 5.4]]) }],
    },
    {
      kind: '개념', short: '스트림 차례', title: '같은 스트림에서만 차례를 지킵니다',
      body: ['앱이 5번 요청은 화면과 사진 두 스트림에, 6번 요청은 화면 스트림에만 보내 달라고 했습니다. 여러 요청의 알림과 이미지는 서로 섞여서 옵니다.', '마트의 계산대 두 줄과 비슷합니다. <strong>같은 줄에서는 차례를 지킵니다.</strong> 화면 스트림에서는 5번 다음에 6번이 갑니다. 하지만 <strong>옆 줄은 기다리지 않습니다.</strong> 큰 사진은 만드는 데 오래 걸리므로, 6번 화면이 5번 사진보다 먼저 가도 됩니다.', '그림에서는 요청이 다 가면 그 길을 지우고 받는 길 셋(알림, 화면, 사진)만 남깁니다. 촬영 정보가 오는 것은 뺐습니다.'],
      // 요청이 간 길이 사라지면 받는 길 셋(알림, 화면, 사진)이 나타난다. 알림과 이미지는 서로 섞여서 온다.
      ...LOW, legend: handles, links: [['service', 'hal', 0, [-1, 2.4]], ...[-40, 0, 40].map((lane, i) => ['service', 'hal', lane, [2.6 + i * 0.2]])],
      packets: [
        { ...ask('service', 'hal', 0, '5번 사진+화면'), lane: 0 }, { ...ask('service', 'hal', 1, '6번 화면'), lane: 0 },
        { ...answer('hal', 'service', 3.5, '5번 셔터'), lane: -40 }, { ...image('hal', 'service', 4.6, '5번 화면'), lane: 0 },
        { ...answer('hal', 'service', 5.7, '6번 셔터'), lane: -40 }, { ...image('hal', 'service', 6.8, '6번 화면'), lane: 0 },
        { ...image('hal', 'service', 8.3, '5번 사진'), lane: 40 },
      ],
      cards: [{ title: '스트림마다 도착한 것', cols: ['요청', '화면', '사진'], lines: [
        { cells: ['5번', '-', '-'], at: 1, then: [{ at: 5.6, cells: ['5번', '도착', '-'], state: 'checking', note: '사진 기다림' }, { at: 9.3, cells: ['5번', '도착', '도착'], state: 'new', note: '다 받음' }] },
        { cells: ['6번', '-', '안 씀'], at: 2, then: [{ at: 7.8, cells: ['6번', '도착', '안 씀'], state: 'new', note: '다 받음' }] },
      ] }],
    },
    {
      kind: '문제', short: '믿지 않기', title: '위에서 온 값도 의심합니다',
      body: ['HAL은 카메라 서비스가 만지지 못하는 하드웨어와 드라이버에 닿을 수 있습니다. 그래서 둘 사이는 상대가 보낸 값을 그대로 믿으면 안 되는 <strong>보안 경계</strong>입니다.', '서비스가 공격당했을 수도 있으니, HAL은 받은 버퍼 크기와 값이 범위 안에 있는지 확인한 뒤에 써야 합니다. 확인 없이 드라이버에 넘기면 폰 전체가 위험해질 수 있습니다.'],
      ...row('service', 'hal', 'driver'), packets: [ask('service', 'hal', 0.2, '이상한 길이'), answer('hal', 'service', 2.4, '오류')],
      notes: [{ on: 'hal', at: 1.4, text: '범위를 벗어남', tone: 'bad' }],
      cards: [{ title: 'HAL의 확인', cols: ['받은 값', '허용 범위'], lines: marked([[['버퍼 길이 -1', '0 이상'], 1.4, '거절', 'bad']]) }],
    },
    {
      kind: '개념', short: '바뀌어 온 길', title: '업데이트하기 쉽게 약속을 바꿔 왔습니다',
      body: ['예전에는 안드로이드와 HAL이 한 덩어리에 가까워, 새 버전을 올리려면 HAL도 함께 고쳐야 했습니다.', 'Android 8.0의 <strong>Treble</strong>이 둘을 나누고 안정된 약속을 HIDL이라는 언어로 적었습니다. Android 13부터는 <strong>AIDL</strong>로 새 기능을 추가합니다. 코드에서 HIDL과 AIDL이 함께 보이는 이유입니다.'],
      things: {}, trays: tower('HAL'),
      cards: [{ title: '카메라 HAL의 약속', cols: ['버전', '방식'], lines: timeline([[['7.0 이하', '한 프로세스에서 직접 부름'], 0.5, '', ''], [['8.0부터', 'HIDL, 프로세스 분리'], 1.2, '', 'checking'], [['13부터', 'AIDL'], 1.9, '지금']]) }],
    },
    {
      kind: '개념', short: '기기 등급', title: '할 수 있는 만큼 등급을 밝힙니다',
      body: ['HAL은 자기가 어디까지 지원하는지 <strong>하드웨어 등급</strong>으로 알립니다. 등급이 높을수록 노출, 초점 등을 더 세밀하게 다룰 수 있습니다. 가장 높은 LEVEL_3의 재처리는 찍어 둔 이미지를 HAL에 다시 넣어 다듬는 일입니다.', '등급이 낮아도 어떤 기능은 따로 지원할 수 있습니다. 앱은 등급만 보지 말고 필요한 <strong>기능이 있는지</strong> 확인하는 것이 좋습니다.'],
      ...row('camapp', 'service', 'hal'), packets: [ask('service', 'hal', 0, '설명서?'), answer('hal', 'service', 1.1, 'FULL'), ask('camapp', 'service', 2.5, '등급?'), answer('service', 'camapp', 3.6, 'FULL')],
      cards: [{ title: '하드웨어 등급', cols: ['등급', '뜻'], lines: timeline([[['LEGACY', '옛 기기 호환'], 0.4, '', ''], [['LIMITED', '기본 + 일부 기능'], 0.7, '', ''], [['FULL', '한 장씩 수동 조절'], 1, '', ''], [['LEVEL_3', 'FULL + RAW, 재처리'], 1.3, '', '']]).map((l, i) => (i === 2 ? { ...l, then: [{ at: 4.6, state: 'new', note: '이 폰' }] } : l)) }],
    },
    {
      kind: '요약', short: '정리', title: '약속을 지키는 통역사',
      body: ['<dl class="terms"><dt>Provider, Device, Session</dt><dd>찾고, 열고, 찍는 세 창구</dd><dt>configureStreams</dt><dd>스트림 목록에 맞춰 센서와 처리 단계를 준비하는 무거운 일</dd><dt>processCaptureRequest</dt><dd>빨리 받고, 결과는 나중에 보냅니다</dd><dt>processCaptureResult</dt><dd>스트림마다 순서를 지켜 돌려줍니다</dd></dl>', '다음에는 Camera2 API와 HAL의 안쪽을 한 번 더 들여다봅니다.'],
      ...row('service', 'hal', 'driver'), packets: [ask('service', 'hal', 0, '촬영 요청'), ask('hal', 'driver', 1.1, '설정'), answer('driver', 'hal', 2.3, '완료'), answer('hal', 'service', 3.4, '결과')],
    },
  ],
};
