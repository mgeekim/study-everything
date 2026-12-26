import { answer, ask } from '../../story.js';
import { DOWN, handles, image, inside, legend, mine, still, timeline, trip } from './kit.js';

const LINE = mine(DOWN, 0, 2);
const DEVICE = inside('카메라 서비스', ['camapp', 'controller', 'scheduler', 'hal'], 1, 2, { controller: 'CameraDeviceClient', scheduler: 'Camera3Device' });
const FRAMES = inside('카메라 서비스', ['camapp', 'controller', 'scheduler'], 1, 2, { controller: 'CameraDeviceClient', scheduler: 'mResultQueue' });
const CALLBACK = inside('카메라 앱', ['browser', 'controller', 'service'], 0, 1, { browser: '앱의 콜백', controller: 'CameraDeviceImpl' });
const QUEUE = { ...inside('카메라 서비스', ['screen', 'stage', 'scheduler', 'hal'], 1, 2, { stage: 'Camera3OutputStream', scheduler: 'Camera3Device' }), legend: handles };
const PAIR = mine(['service', 'hal'], 0, 0);
// 결과를 이야기하려면 먼저 요청이 가 있어야 한다
const sent = ask('scheduler', 'hal', 0, '7번 요청');

export const walkResult = {
  id: 'walk-result',
  title: '코드로 따라가기: 결과와 버퍼',
  summary: 'HAL의 답이 onCaptureCompleted와 화면에 닿을 때까지',
  legend,
  steps: [
    {
      kind: '개념', short: '두 입구', title: 'HAL은 두 함수로 답합니다',
      body: ['HAL이 카메라 서비스를 부를 때 쓰는 함수는 주로 둘입니다. <strong><code>notify</code></strong>는 셔터와 오류처럼 짧은 알림을, <strong><code>processCaptureResult</code></strong>는 결과 정보와 채운 버퍼를 전합니다. 열 때 넘겨준 <code>AidlCameraDeviceCallbacks</code>가 받아 <code>AidlCamera3Device</code>로 보냅니다.', '진짜 일은 <strong><code>Camera3OutputUtils.cpp</code></strong>에 있습니다. AIDL HAL과 HIDL HAL이 함께 쓰는 코드라 따로 떼어 놓았습니다. “결과가 이상하다”는 문제는 대개 이 파일을 열어 보는 것으로 시작합니다.'],
      ...DEVICE, packets: [sent, answer('hal', 'scheduler', 1.4, 'notify'), answer('hal', 'scheduler', 3, '결과')],
      cards: [{ title: 'ICameraDeviceCallback', cols: ['함수', '담긴 것'], lines: timeline([[['notify', '셔터, 오류'], 2.4], [['processCaptureResult', '결과 정보, 버퍼'], 4]]) }],
    },
    {
      kind: '개념', short: '셔터의 길', title: '셔터는 줄을 서지 않고 바로 갑니다',
      body: ['셔터 알림은 <code>notifyShutter</code>가 받습니다. 처리 중 목록에서 같은 <strong>프레임 번호</strong>(몇 번째 요청인지)를 찾아 <code>shutterTimestamp</code>에 시각을 적습니다. 번호가 차례대로 오지 않으면 HAL의 잘못으로 보고 오류를 냅니다.', '그리고 바로 <code>CameraDeviceClient::notifyShutter</code>를 거쳐 앱의 <code>onCaptureStarted</code>를 부릅니다. 이어서 <strong>먼저 와서 기다리던</strong> 결과 정보와 버퍼도 내보냅니다. “셔터 먼저”라는 약속을 지키는 코드가 이 함수입니다.'],
      ...DEVICE, packets: [sent, answer('hal', 'scheduler', 1.4, '셔터'), answer('scheduler', 'controller', 3.2, '셔터'), answer('controller', 'camapp', 4.4, '셔터')], notes: [{ on: 'scheduler', at: 2.4, until: 3.1, text: '시각 적기' }],
      cards: [{ title: '7번 장의 InFlightRequest', cols: ['칸', '값'], lines: [{ cells: ['shutterTimestamp', '0'], at: 1, then: [{ at: 2.4, state: 'new', cells: ['shutterTimestamp', '촬영 시각'] }] }, { cells: ['haveResultMetadata', 'false'], at: 1 }, { cells: ['numBuffersLeft', '1'], at: 1 }] }],
    },
    {
      kind: '개념', short: '번호 맞추기', title: '결과의 주인을 목록에서 찾습니다',
      body: ['<code>processCaptureResult</code>는 결과의 프레임 번호로 <code>inflightMap</code>을 뒤집니다. 없는 번호면 “Unknown frame number”라고 남기고 카메라를 고장으로 처리합니다. HAL이 <strong>이미 끝난 장</strong>을 한 번 더 보내면 이렇게 됩니다.', '조각 결과면 <code>collectedPartialResult</code>에 모으고 <code>sendPartialCaptureResult</code>로 먼저 알려 줍니다. 마지막 결과인데 셔터가 아직이면 <strong><code>pendingMetadata</code></strong>에 넣어 둡니다. 버퍼는 <code>numBuffersLeft</code>를 하나씩 줄이고 <code>pendingOutputBuffers</code>에 모읍니다.'],
      ...DEVICE, packets: [sent, answer('hal', 'scheduler', 1.4, '조각 1'), answer('hal', 'scheduler', 3, '조각 2')],
      cards: [{ title: '셔터 전에 받은 것을 넣는 칸', cols: ['받은 것', '넣는 칸'], lines: timeline([[['조각 결과', 'collectedPartialResult'], 2.4], [['마지막 결과', 'pendingMetadata'], 4, '', 'checking'], [['버퍼', 'pendingOutputBuffers'], 4.4, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '결과 고치기', title: '앱의 말로 되돌려 줄에 넣습니다',
      body: ['셔터까지 오면 <code>sendCaptureResult</code>가 결과를 완성합니다. 모아 둔 조각을 붙이고, 요청 때와 <strong>거꾸로</strong> 고칩니다. <code>DistortionMapper</code>는 렌즈 휘어짐을 고친 좌표로, <code>ZoomRatioMapper</code>는 줌 배율로 되돌립니다.', '마지막으로 <code>insertResultLocked</code>가 <strong><code>mResultQueue</code></strong>에 넣고 <code>mResultSignal</code>로 기다리는 스레드를 깨웁니다. HAL의 답을 받은 스레드는 여기서 일을 마치고, 앱이 결과를 가져갈 때까지 기다리지 않습니다. 앱이 느려도 HAL의 답을 계속 받기 위해서입니다.'],
      ...DEVICE, packets: [sent, answer('hal', 'scheduler', 1.4, '결과 정보')], notes: [{ on: 'scheduler', at: 2.4, until: 4.3, text: '되돌리기' }, { on: 'scheduler', at: 4.6, text: '줄에 넣음' }],
      cards: [{ title: 'sendCaptureResult', cols: ['하는 일', '쓰는 것'], lines: timeline([[['조각 붙이기', 'append'], 2.4], [['휘어짐 되돌리기', 'correctCaptureResult'], 3], [['줌 되돌리기', 'updateCaptureResult'], 3.6], [['줄에 넣기', 'insertResultLocked'], 4.6]]) }],
    },
    {
      kind: '개념', short: '결과 스레드', title: '다른 스레드가 꺼내 앱에 전합니다',
      body: ['<code>CDU-0-FrameProc</code> 스레드의 코드는 <strong><code>FrameProcessorBase::threadLoop</code></strong>입니다. <code>waitForNextFrame</code>에서 자다가 깨면 <code>getNextResult</code>로 줄이 빌 때까지 꺼냅니다.', '<code>processListeners</code>가 요청 번호로 받을 쪽을 골라 <code>CameraDeviceClient::onResultAvailable</code>을 부르고, 담당자는 <code>ICameraDeviceCallbacks.onResultReceived</code>로 프로세스를 건넙니다. 앱이 느려도 HAL 쪽 스레드는 막히지 않습니다. 대신 <strong>결과가 줄에 쌓입니다</strong>.'],
      ...FRAMES, packets: [ask('controller', 'scheduler', 0, '꺼내기'), answer('scheduler', 'controller', 1.4, '결과 정보'), answer('controller', 'camapp', 3, '결과')],
      cards: [{ title: 'FrameProcessorBase', cols: ['차례', '부르는 것'], lines: timeline([[['자다 깨기', 'waitForNextFrame'], 0], [['꺼내기', 'getNextResult'], 0.4], [['고르기', 'processListeners'], 2.4], [['전하기', 'onResultAvailable'], 3]]) }],
    },
    {
      kind: '개념', short: '콜백 찾기', title: '요청 번호로 내 콜백을 찾습니다',
      body: ['앱 프로세스의 <code>CameraDeviceImpl</code>이 <code>onResultReceived</code>를 받습니다. 요청할 때 적어 둔 <strong><code>mCaptureCallbackMap</code></strong>에서 요청 번호로 <code>CaptureCallbackHolder</code>를 꺼냅니다.', '조각이면 <code>onCaptureProgressed</code>, 마지막이면 조각을 모두 붙인 <code>TotalCaptureResult</code>를 만들어 <strong><code>onCaptureCompleted</code></strong>를 부르도록 앱의 스레드에 맡깁니다. <code>FrameNumberTracker</code>는 몇 번까지 끝났는지 세어 <code>onCaptureSequenceCompleted</code>를 부를 때를 정합니다.'],
      ...CALLBACK, packets: [ask('controller', 'service', 0, '7번 요청'), answer('service', 'controller', 1.6, '결과'), answer('controller', 'browser', 4, '완료')], notes: [{ on: 'controller', at: 2.6, until: 3.9, text: '콜백 찾기' }],
      cards: [{ title: 'mCaptureCallbackMap (예)', cols: ['요청 번호', '콜백'], lines: [...still(['6', '사진 콜백']), { cells: ['7', '미리보기 콜백'], then: [{ at: 3, state: 'new', note: '찾음' }] }] }],
    },
    {
      kind: '개념', short: '버퍼의 길', title: '버퍼는 앱의 콜백을 지나지 않습니다',
      body: ['채운 버퍼는 결과 정보와 다른 길로 갑니다. <code>finishReturningOutputBuffers</code>가 스트림마다 <code>returnBuffer</code>를 부르고, <strong><code>Camera3OutputStream::returnBufferCheckedLocked</code></strong>가 촬영 시각을 적어 <code>queueBufferToConsumer</code>로 버퍼 큐에 넣습니다.', '큐의 반대편에는 화면이나 <code>ImageReader</code>가 있습니다. 그래서 <code>onImageAvailable</code>과 <code>onCaptureCompleted</code>는 <strong>어느 것이 먼저 올지 정해져 있지 않습니다</strong>. 둘을 짝지으려면 촬영 시각(<code>SENSOR_TIMESTAMP</code>)을 견줍니다.'],
      ...QUEUE, packets: [sent, image('hal', 'scheduler', 1.4, '번호표'), image('scheduler', 'stage', 3, '번호표'), image('stage', 'screen', 4.6, '번호표')],
      cards: [{ title: '같은 장의 두 길', cols: ['무엇', '마지막 함수'], lines: timeline([[['버퍼', 'queueBufferToConsumer'], 4.6], [['결과 정보', 'onResultReceived'], 5, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '버린 버퍼', title: '실패한 버퍼는 화면에 보이지 않습니다',
      body: ['HAL이 버퍼에 <code>CAMERA_BUFFER_STATUS_ERROR</code>라고 적었거나 촬영 시각이 없으면, 앞 단계에서 본 <code>returnBufferCheckedLocked</code>가 <code>queueBuffer</code> 대신 <strong><code>cancelBuffer</code></strong>를 부릅니다. “쓰지 않았으니 빈 것으로 돌려놓는다”는 뜻입니다. 화면은 깨진 그림 대신 앞 장을 계속 보여 줍니다.', '어느 쪽이든 버퍼는 큐로 돌아가므로 다음 요청의 <code>getBuffer</code>가 다시 쓸 수 있습니다. 앱은 <code>notifyError</code>로 시작한 알림을 <code>onCaptureBufferLost</code>로 받습니다. 그래서 HAL이 <strong>실패라고 적어 돌려주는 것</strong>이 안 돌려주는 것보다 훨씬 낫습니다.'],
      ...QUEUE, packets: [sent, image('hal', 'scheduler', 1.4, '실패'), image('scheduler', 'stage', 3, '번호표')], notes: [{ on: 'stage', at: 4.1, text: '빈 것으로' }],
      cards: [{ title: 'returnBufferCheckedLocked', cols: ['버퍼 상태', '부르는 것'], lines: [{ cells: ['정상', 'queueBuffer'] }, { cells: ['실패', 'cancelBuffer'], then: [{ at: 4.1, state: 'checking', note: '이 경우' }] }, { cells: ['시각이 0', 'cancelBuffer'] }] }],
    },
    {
      kind: '개념', short: 'SET_ERR', title: '이것이 불리면 카메라가 멈춥니다',
      body: ['소스에는 <code>SET_ERR</code>와 <code>CLOGE</code>가 자주 나옵니다. <code>CLOGE</code>는 로그만 남깁니다. <strong><code>SET_ERR</code></strong>는 <code>setErrorStateLockedV</code>를 불러 요청 스레드를 멈추고 상태를 <code>STATUS_ERROR</code>로 바꿉니다. 다시 쓰려면 카메라를 닫고 새로 여는 수밖에 없습니다. 그림에서는 HAL이 이미 끝난 3번 장의 결과를 또 보내 이렇게 됩니다.', '앱에는 <code>ERROR_CAMERA_DEVICE</code>로 전해져 <code>onError</code>가 불립니다. 로그에는 원인이 글로 남습니다. 여러 오류가 이어지면 <strong>가장 먼저 나온 것</strong>이 원인입니다. 뒤의 것은 이미 고장 난 탓에 따라 나온 오류입니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '7번 요청'), answer('hal', 'service', 1.4, '3번 결과')], notes: [{ on: 'service', at: 2.5, text: 'SET_ERR', tone: 'bad' }],
      cards: [{ title: 'setErrorStateLockedV', cols: ['차례', '하는 일'], lines: timeline([[['1', 'mErrorCause 적기'], 2.5, '', 'bad'], [['2', 'RequestThread 멈춤'], 2.9, '', 'bad'], [['3', 'STATUS_ERROR'], 3.3, '', 'bad'], [['4', 'notifyError'], 3.7, '앱의 onError', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '정보와 버퍼는 다른 길로 옵니다',
      body: ['<dl class="terms"><dt>Camera3OutputUtils</dt><dd>HAL의 답을 처리하는 코드가 모인 곳</dd><dt>mResultQueue</dt><dd>앱에 전할 결과가 기다리는 줄</dd><dt>FrameProcessorBase</dt><dd>줄에서 꺼내 앱에 전하는 스레드</dd><dt>SET_ERR</dt><dd>카메라를 고장 상태로 바꿉니다</dd></dl>', '남은 것은 카메라 서비스의 부름을 받는 HAL 쪽 코드입니다. AOSP에는 누구나 읽을 수 있는 예제 HAL이 있습니다.'],
      ...LINE, packets: trip(DOWN, 0, '요청', '결과'),
    },
  ],
};
