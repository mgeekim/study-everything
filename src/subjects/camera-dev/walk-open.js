import { answer, ask } from '../../story.js';
import { along, DOWN, inside, legend, marked, mine, reveal, stack, still, timeline, trip } from './kit.js';

const LINE = mine(DOWN, 0, 2);
const APP = inside('카메라 앱', ['browser', 'controller', 'service'], 0, 1, { browser: 'CameraManager', controller: 'CameraDeviceImpl' });
const DOOR = inside('카메라 서비스', ['camapp', 'gateway', 'controller'], 1, 2, { gateway: 'CameraService', controller: 'CameraDeviceClient' });
const CLIENT = inside('카메라 서비스', ['controller', 'scheduler', 'hal'], 0, 1, { controller: 'CameraDeviceClient', scheduler: 'AidlCamera3Device' });

export const walkOpen = {
  id: 'walk-open',
  title: '코드로 따라가기: 카메라 열기',
  summary: 'openCamera 한 줄이 HAL의 open에 닿고 onOpened로 돌아올 때까지',
  legend,
  steps: [
    {
      kind: '개념', short: '이름 읽기', title: '이름만 봐도 자리를 압니다',
      body: ['<strong>AOSP</strong>는 공개된 안드로이드 소스 코드입니다. 지금부터 네 레슨은 앞에서 본 흐름을 진짜 함수 이름으로 다시 따라갑니다. <code>CameraService::connectHelper</code>는 “<code>CameraService</code> 클래스 안의 <code>connectHelper</code> 함수”라는 뜻이고, 대개 같은 이름의 파일에 있습니다. 클래스는 함께 쓰는 함수와 값을 묶어 둔 것입니다.', '이름 끝의 <strong><code>Locked</code></strong>는 “잠금을 이미 쥔 채로 부르는 함수”라는 표시입니다. <code>m</code>으로 시작하면 그 객체가 기억하는 값입니다. 여기 나오는 이름은 안드로이드 16의 것이라 다른 버전에서는 조금 다를 수 있습니다.'],
      ...LINE, packets: trip(DOWN, 0, '열기', '열림'),
      cards: [{ title: '이 레슨에서 지나는 파일', cols: ['파일', '도는 곳'], lines: timeline([[['CameraManager.java', '앱'], 0], [['CameraDeviceImpl.java', '앱'], 0.4], [['CameraService.cpp', '카메라 서비스'], 1], [['CameraDeviceClient.cpp', '카메라 서비스'], 1.4], [['AidlCamera3Device.cpp', '카메라 서비스'], 1.8]]) }],
    },
    {
      kind: '개념', short: '앱에서 출발', title: '열기 전에 받을 객체부터 만듭니다',
      body: ['앱이 <code>CameraManager.openCamera</code>를 부르면 안쪽의 <code>openCameraDeviceUserAsync</code>가 일을 합니다. 가장 먼저 <strong><code>CameraDeviceImpl</code></strong>을 만듭니다. 나중에 <code>onOpened</code>로 받는 <code>CameraDevice</code>의 진짜 모습입니다. 이때는 아직 카메라 서비스와 이어지지 않은 빈 껍데기입니다.', '그다음 이 객체의 콜백(<code>getCallbacks</code>)을 들고 카메라 서비스의 <code>connectDevice</code>를 부릅니다. 순서가 이런 까닭은, 문을 두드릴 때 <strong>“답은 여기로 주세요”</strong>라는 주소를 함께 내야 하기 때문입니다.'],
      ...APP, packets: [ask('browser', 'controller', 0, '만들기'), ask('controller', 'service', 2, '열기')], notes: [{ on: 'controller', at: 1, until: 1.9, text: '빈 껍데기' }],
      cards: [{ title: 'openCameraDeviceUserAsync', cols: ['차례', '부르는 것'], lines: timeline([[['1', 'new CameraDeviceImpl'], 0], [['2', 'getCallbacks'], 1.2], [['3', 'connectDevice'], 2]]) }],
    },
    {
      kind: '개념', short: '문 앞의 순서', title: 'connectHelper가 다섯 일을 합니다',
      body: ['<code>connectDevice</code>는 프로세스를 건너 <code>CameraService::connectDevice</code>에 닿습니다. 진짜 일은 <strong><code>connectHelper</code></strong>가 합니다. 먼저 <code>AutoConditionLock::waitAndAcquire</code>로 한 번에 한 앱만 들어오게 하는 잠금을 쥡니다. 3초 안에 못 쥐면 여기서 거절합니다.', '<code>validateConnectLocked</code>가 권한과 차단을 보고, <code>handleEvictionsLocked</code>가 부딪치는 앱 가운데 새로 온 앱보다 더 급하지 않은 앱을 내보냅니다. 통과하면 <code>makeClient</code>로 담당 객체를 만들고 <code>initialize</code>로 HAL까지 엽니다. 앞 레슨의 <strong>검사, 양보, 잠금</strong>이 모두 이 함수 하나에 있습니다.'],
      ...DOOR, packets: [ask('camapp', 'gateway', 0, '열기'), ask('gateway', 'controller', 3.6, '만들기')], notes: [{ on: 'gateway', at: 1.2, until: 3.5, text: '검사 중' }],
      cards: [{ title: 'connectHelper', cols: ['차례', '부르는 것'], lines: timeline([[['잠그기', 'waitAndAcquire'], 1.2], [['검사', 'validateConnectLocked'], 2], [['양보', 'handleEvictionsLocked'], 2.8], [['담당 만들기', 'makeClient'], 3.6], [['열기', 'initialize'], 4.6]]) }],
    },
    {
      kind: '개념', short: '담당자', title: '연 앱마다 담당 객체가 하나 생깁니다',
      body: ['<code>makeClient</code>가 만든 <strong><code>CameraDeviceClient</code></strong>는 이 앱이 연 이 카메라만 맡는 담당자입니다. 앱이 카메라 두 대를 열면 담당자도 둘입니다. 이름은 Client지만 앱 안에 있는 것이 아니라 카메라 서비스 안에 있습니다.', '앱은 이 객체를 직접 만지지 못합니다. 대신 <strong><code>ICameraDeviceUser</code></strong>라는 손잡이를 받습니다. 손잡이의 함수를 부르면 바인더(Binder, 프로세스 사이의 통로)가 담당자의 같은 이름 함수로 전해 줍니다. 반대로 담당자는 <code>ICameraDeviceCallbacks</code>로 앱을 부릅니다.'],
      ...DOOR, packets: [ask('camapp', 'gateway', 0, '열기'), ask('gateway', 'controller', 1.2, '만들기'), answer('controller', 'gateway', 2.6, '손잡이'), answer('gateway', 'camapp', 3.8, '손잡이')],
      cards: [{ title: '양쪽을 잇는 두 약속', cols: ['AIDL', '부르는 쪽'], lines: timeline([[['ICameraDeviceUser', '앱 → 서비스'], 4.8], [['ICameraDeviceCallbacks', '서비스 → 앱'], 5.2]]) }],
    },
    {
      kind: '개념', short: '기기 고르기', title: '옛 HAL과 새 HAL에 맞춰 고릅니다',
      body: ['담당자는 앱만 상대합니다. HAL과의 대화는 <code>mDevice</code>에 넣어 둔 다른 객체에 맡깁니다. <code>Camera2ClientBase::initializeImpl</code>이 이 카메라의 HAL이 어떤 방식으로 대화하는지 <code>getCameraIdIPCTransport</code>로 물어보고, AIDL이면 <strong><code>AidlCamera3Device</code></strong>를, 옛 방식인 HIDL이면 <code>HidlCamera3Device</code>를 만듭니다.', '둘은 모두 <strong><code>Camera3Device</code></strong>를 물려받습니다. 요청 줄과 처리 중 목록 같은 큰일은 부모인 <code>Camera3Device</code>에 한 번만 적고, HAL의 방식에 맞춰 요청을 옮겨 적는 부분만 자식이 따로 가집니다. 그래서 소스를 찾을 때는 부모와 자식 파일을 함께 봅니다.'],
      ...CLIENT, packets: [ask('controller', 'scheduler', 1.6, '열기')], notes: [{ on: 'controller', at: 0.2, until: 1.5, text: '방식 확인' }],
      cards: [{ title: 'getCameraIdIPCTransport의 답', cols: ['답', '만드는 것'], lines: marked([[['AIDL', 'AidlCamera3Device'], 1.6, '이 폰'], [['HIDL', 'HidlCamera3Device'], 1.6, '', '']]) }],
    },
    {
      kind: '개념', short: 'HAL 열기', title: '드디어 HAL의 open을 부릅니다',
      body: ['<code>AidlCamera3Device::initialize</code>는 <strong><code>CameraProviderManager</code></strong>에 부탁합니다. 폰에 있는 HAL들을 알고 있는 관리자입니다. <code>openAidlSession</code>이 이 카메라를 가진 HAL을 찾아 <code>ICameraDevice.open</code>을 부릅니다. 관리자는 그림에서 줄였습니다.', 'HAL은 <strong><code>ICameraDeviceSession</code></strong>을 돌려줍니다. 앞으로 <code>configureStreams</code>, <code>processCaptureRequest</code>, <code>flush</code>는 모두 이것에 대고 부릅니다. 앱이 만드는 <code>CameraCaptureSession</code>과는 이름만 비슷합니다. 이쪽은 카메라를 닫을 때까지 하나뿐입니다.'],
      ...CLIENT, packets: [ask('controller', 'scheduler', 0, '열기'), ask('scheduler', 'hal', 1.4, 'open'), answer('hal', 'scheduler', 3.6, '세션')], notes: [{ on: 'hal', at: 2.4, until: 3.5, text: '전원 켜기' }],
      cards: [{ title: '이름이 비슷한 두 세션', cols: ['이름', '언제 생기나'], lines: timeline([[['ICameraDeviceSession', '카메라를 열 때'], 4.6], [['CameraCaptureSession', '받을 곳을 정할 때'], 5]]) }],
    },
    {
      kind: '개념', short: '스레드 이름', title: '열리면 스레드들이 깨어납니다',
      body: ['HAL이 열리면 <code>Camera3Device::initializeCommonLocked</code>가 이 카메라만의 스레드를 띄웁니다. 0번 카메라라면 요청을 보내는 스레드는 <code>C3Dev-0-ReqQueue</code>, 쉬는지 지켜보는 스레드는 <code>C3Dev-0-Status</code>입니다.', '담당자도 결과를 앱에 전할 스레드 <code>CDU-0-FrameProc</code>를 띄웁니다. 성능 기록이나 멈춤 기록을 열면 <strong>이 이름이 그대로</strong> 보입니다. 이름을 알면 “요청을 못 보내는지, 결과를 못 전하는지”를 바로 가를 수 있습니다. 리눅스는 긴 이름의 뒤를 잘라 보여 주기도 합니다.'],
      things: {}, trays: [stack('카메라 서비스의 스레드', [0, 0], reveal(['Status', 'ReqQueue', 'FrameProc'], 0.5, 0.8))],
      cards: [{ title: '0번 카메라를 열었을 때', cols: ['스레드', '하는 일'], lines: timeline([[['C3Dev-0-Status', '모두 쉬는지 봄'], 0.5], [['C3Dev-0-ReqQueue', '요청 보내기'], 1.3], [['CDU-0-FrameProc', '결과 전하기'], 2.1]]) }],
    },
    {
      kind: '개념', short: '열렸다는 답', title: '껍데기에 손잡이를 끼웁니다',
      body: ['<code>connectDevice</code>가 손잡이를 돌려주면 <code>CameraDeviceImpl.setRemoteDevice</code>가 그것을 <strong><code>mRemoteDevice</code></strong>에 넣습니다. 빈 껍데기가 이제 진짜 카메라와 이어졌습니다.', '바로 이어 <code>linkToDeath</code>로 “카메라 서비스가 죽으면 알려 달라”고 등록하고, <code>mCallOnOpened</code>를 콜백 스레드에 맡깁니다. 이것이 앱의 <strong><code>onOpened</code></strong>를 부릅니다. 앞에서 본 “부탁과 답 사이의 틈”은 여기까지 걸린 시간입니다.'],
      ...APP, packets: [ask('browser', 'controller', 0, '만들기'), ask('controller', 'service', 1.2, '열기'), answer('service', 'controller', 3.4, '손잡이'), answer('controller', 'browser', 5.4, 'onOpened')], notes: [{ on: 'controller', at: 4.4, until: 5.3, text: '끼워 넣기' }],
      cards: [{ title: 'setRemoteDevice', cols: ['차례', '하는 일'], lines: timeline([[['1', 'mRemoteDevice 채우기'], 4.4], [['2', 'linkToDeath'], 4.8], [['3', 'mCallOnOpened 맡기기'], 5.2]]) }],
    },
    {
      kind: '개념', short: '거절의 길', title: '거절에도 이름이 있습니다',
      body: ['중간에 막히면 카메라 서비스는 <code>STATUS_ERROR</code>로 <strong>이유 번호와 설명</strong>을 돌려줍니다. 앱 쪽에서는 <code>setRemoteDevice</code> 대신 <strong><code>setRemoteFailure</code></strong>가 불립니다. 번호를 앱이 아는 오류로 바꿔 <code>onError</code>나 <code>onDisconnected</code>로 전합니다.', '권한이 없을 때는 콜백이 오지 않고 <code>openCamera</code>가 바로 예외를 던집니다. 어떤 거절은 콜백과 예외가 <strong>둘 다</strong> 옵니다. 그래서 앱은 두 곳을 모두 챙겨야 합니다. 이유는 로그에서 “CameraService”로 찾으면 글로 나옵니다.'],
      ...APP, packets: [ask('controller', 'service', 0, '열기'), answer('service', 'controller', 2, '거절'), answer('controller', 'browser', 3.8, 'onError')], notes: [{ on: 'controller', at: 3, until: 3.7, text: '번호 바꿈' }],
      cards: [{ title: 'ICameraService.ERROR_ 뒤의 이름', cols: ['이름', '앱이 받는 것'], lines: timeline([[['CAMERA_IN_USE', 'onError와 예외'], 3], [['MAX_CAMERAS_IN_USE', 'onError'], 3.3], [['DISABLED', 'onError와 예외'], 3.6], [['PERMISSION_DENIED', '예외만'], 3.9]]) }],
    },
    {
      kind: '요약', short: '정리', title: '손잡이 하나를 받아 오는 길입니다',
      body: ['<dl class="terms"><dt>CameraDeviceImpl</dt><dd>앱이 받는 CameraDevice의 진짜 모습</dd><dt>connectHelper</dt><dd>검사, 양보, 만들기, 열기를 차례로</dd><dt>CameraDeviceClient</dt><dd>서비스 안에서 앱을 맡은 담당자</dd><dt>Camera3Device</dt><dd>HAL과 대화하는 객체의 부모</dd></dl>', '열린 카메라에 세션을 만들고 첫 요청을 보내 봅니다. 요청은 어떤 함수를 지날까요?'],
      ...LINE, packets: along(DOWN, 0, '열기'),
      cards: [{ title: '손잡이를 둔 자리', cols: ['누가', '어디에'], lines: still(['CameraDeviceImpl', 'mRemoteDevice'], ['CameraDeviceClient', 'mDevice'], ['Camera3Device', 'mInterface']) }],
    },
  ],
};
