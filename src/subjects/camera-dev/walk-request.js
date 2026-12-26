import { answer, ask } from '../../story.js';
import { along, DOWN, inside, legend, marked, mine, still, timeline } from './kit.js';

const LINE = mine(DOWN, 0, 2);
const TWO = mine(['camapp', 'service'], 0, 1);
const SERVICE = inside('카메라 서비스', ['camapp', 'controller', 'scheduler'], 1, 2, { controller: 'CameraDeviceClient', scheduler: 'Camera3Device' });
const DEVICE = inside('카메라 서비스', ['controller', 'scheduler', 'hal'], 0, 1, { controller: 'CameraDeviceClient', scheduler: 'Camera3Device' });
const THREAD = inside('카메라 서비스', ['scheduler', 'gateway', 'hal'], 0, 1, { scheduler: 'RequestThread', gateway: 'AidlHalInterface' });

export const walkRequest = {
  id: 'walk-request',
  title: '코드로 따라가기: 세션과 요청',
  summary: 'createCaptureSession과 setRepeatingRequest가 HAL에 닿을 때까지',
  legend,
  steps: [
    {
      kind: '개념', short: '세션 시작', title: '세션을 만드는 함수는 하나로 모입니다',
      body: ['앱이 부르는 <code>createCaptureSession</code>은 여러 모양이 있지만 모두 <code>CameraDeviceImpl.createCaptureSessionInternal</code>로 모입니다. 여기서 옛 세션에 <code>replaceSessionClose</code>를 불러 <strong>자리를 비우게</strong> 하고, <code>configureStreamsChecked</code>로 카메라 서비스에 받을 곳을 알립니다.', '그 결과를 들고 <strong><code>CameraCaptureSessionImpl</code></strong>을 만듭니다. 성공했으면 <code>onConfigured</code>, 아니면 <code>onConfigureFailed</code>가 옵니다. 세션 객체는 앱 쪽에만 있습니다. 카메라 서비스가 기억하는 것은 세션이 아니라 <strong>스트림의 목록</strong>입니다.'],
      ...TWO, packets: [ask('camapp', 'service', 0.6, '받을 곳'), answer('service', 'camapp', 2.4, '됨')], notes: [{ on: 'camapp', at: 3.5, text: '세션 만듦' }],
      cards: [{ title: 'createCaptureSessionInternal', cols: ['차례', '부르는 것'], lines: timeline([[['1', 'replaceSessionClose'], 0], [['2', 'configureStreamsChecked'], 0.6], [['3', 'new CameraCaptureSessionImpl'], 3.5]]) }],
    },
    {
      kind: '개념', short: '묶어서 바꾸기', title: '시작과 끝을 알리고 그 사이에 바꿉니다',
      body: ['<code>configureStreamsChecked</code>는 먼저 <code>stopRepeating</code>과 <code>waitUntilIdle</code>로 길을 비웁니다. 그리고 <strong><code>beginConfigure</code></strong>를 부르고, 안 쓰는 것은 <code>deleteStream</code>, 새것은 <code>createStream</code>, 마지막에 <strong><code>endConfigure</code></strong>를 부릅니다.', '이사할 때 짐을 다 싼 뒤에 트럭을 한 번만 부르는 것과 같습니다. HAL의 준비는 오래 걸리므로 <code>endConfigure</code>에서 <strong>한 번만</strong> 합니다. 앞 세션에도 있던 똑같은 <code>OutputConfiguration</code>은 지우지도 만들지도 않고 그대로 씁니다.'],
      ...TWO, packets: [ask('camapp', 'service', 0, 'begin'), ask('camapp', 'service', 1.3, 'delete'), ask('camapp', 'service', 2.6, 'create'), ask('camapp', 'service', 3.9, 'end')],
      cards: [{ title: '사진 모드 → 동영상 모드 (예)', cols: ['받을 곳', '하는 일'], lines: marked([[['미리보기', '그대로'], 2.3, '다시 씀', 'passed'], [['사진', 'deleteStream'], 2.3, '지움', 'lost'], [['녹화', 'createStream'], 3.6, '만듦'], [['HAL 준비', 'endConfigure'], 4.9, '한 번만']]) }],
    },
    {
      kind: '개념', short: '스트림 객체', title: 'Surface 하나가 스트림 하나가 됩니다',
      body: ['담당자의 <code>createStream</code>은 크기와 형식을 검사한 뒤 <code>Camera3Device::createStream</code>을 부릅니다. 여기서 <strong><code>Camera3OutputStream</code></strong>이 생기고 번호를 받습니다. 이 객체가 Surface를 쥐고, 빈 버퍼를 얻고 채운 버퍼를 넣는 일을 끝까지 맡습니다.', '담당자는 “어느 Surface가 몇 번 스트림인지”를 <code>mStreamMap</code>에, 기기는 “몇 번이 어느 객체인지”를 <code>mOutputStreams</code>에 적습니다. 이때까지 <strong>HAL은 아무것도 모릅니다</strong>. 이름이 같은 함수가 둘이니 어느 클래스의 것인지 꼭 확인합니다.'],
      ...SERVICE, packets: along(['camapp', 'controller', 'scheduler'], 0, '만들기'), notes: [{ on: 'scheduler', at: 2.3, text: '2번 스트림' }],
      cards: [{ title: '적어 두는 두 목록', cols: ['목록', '무엇을 무엇으로'], lines: timeline([[['mOutputStreams', '번호 → 객체'], 2.3], [['mStreamMap', 'Surface → 번호'], 2.8]]) }],
    },
    {
      kind: '개념', short: 'HAL에 알리기', title: 'configureStreamsLocked가 확정합니다',
      body: ['<code>endConfigure</code>는 <strong><code>Camera3Device::configureStreamsLocked</code></strong>까지 내려갑니다. 스트림마다 <code>startConfiguration</code>을 불러 목록을 만들고, HAL의 <code>configureStreams</code>를 부릅니다.', 'HAL이 스트림마다 <code>maxBuffers</code>를 답하면 <code>finishConfiguration</code>이 그 수에 맞춰 <strong>버퍼 큐를 준비</strong>합니다. HAL이 못 한다고 하면 <code>cancelStreamsConfigurationLocked</code>로 되돌리고, 앱은 <code>onConfigureFailed</code>를 받습니다. 이 거절은 카메라 고장이 아닙니다.'],
      ...DEVICE, packets: [ask('controller', 'scheduler', 0, '확정'), ask('scheduler', 'hal', 1.4, '스트림'), answer('hal', 'scheduler', 3.4, '버퍼 수')], notes: [{ on: 'hal', at: 2.4, until: 3.3, text: '길 준비' }],
      cards: [{ title: 'configureStreamsLocked', cols: ['차례', '부르는 것'], lines: timeline([[['1', 'startConfiguration'], 1], [['2', 'HAL의 configureStreams'], 1.4], [['3', 'finishConfiguration'], 4.4]]) }],
    },
    {
      kind: '개념', short: '요청 보내기', title: 'Surface를 번호로 바꿔 보냅니다',
      body: ['<code>setRepeatingRequest</code>와 <code>capture</code>는 모두 <code>CameraDeviceImpl.submitCaptureRequest</code>로 모입니다. <strong>반복인지 아닌지</strong>만 다릅니다. 요청에 든 Surface는 <code>convertSurfaceToStreamId</code>로 스트림 번호로 바꿉니다. 이미 아는 것을 매번 통째로 보내지 않으려는 것입니다.', '카메라 서비스가 <strong>요청 번호</strong>(<code>requestId</code>)를 돌려주면, 앱 쪽은 <code>mCaptureCallbackMap</code>에 “이 번호의 결과는 이 콜백에게”라고 적습니다. 콜백 함수 자체는 카메라 서비스로 가지 않습니다. 나중에 이 표로 주인을 찾습니다.'],
      ...TWO, packets: [ask('camapp', 'service', 0.8, '요청'), answer('service', 'camapp', 2.4, '번호 7')], notes: [{ on: 'camapp', at: 3.5, text: '표에 적음' }],
      cards: [{ title: 'mCaptureCallbackMap (예)', cols: ['요청 번호', '콜백'], lines: [...still(['6', '사진 콜백']), ...timeline([[['7', '미리보기 콜백'], 3.5]])] }],
    },
    {
      kind: '개념', short: '두 개의 줄', title: '한 번짜리와 반복은 다른 곳에 둡니다',
      body: ['담당자의 <code>submitRequestList</code>는 권한과 스트림 번호를 확인합니다. 그리고 반복이면 <code>setStreamingRequestList</code>를, 한 번이면 <code>captureList</code>를 부릅니다. AOSP 코드에서 <strong>streaming</strong>은 인터넷 방송이 아니라 “되풀이”라는 뜻입니다.', '<code>Camera3Device</code>는 한 번짜리를 <strong><code>mRequestQueue</code></strong>에, 반복을 <strong><code>mRepeatingRequests</code></strong>에 넣습니다. 앞의 것은 꺼내면 사라지는 줄이고, 뒤의 것은 바꿀 때까지 남는 메모입니다. 여기까지 하면 앱의 호출은 끝나고, 나머지는 요청 스레드의 몫입니다.'],
      ...SERVICE, packets: [...along(['camapp', 'controller', 'scheduler'], 0, '반복'), ...along(['camapp', 'controller', 'scheduler'], 3, '사진')],
      cards: [{ title: 'RequestThread가 보는 두 곳', cols: ['이름', '들어 있는 것'], lines: [{ cells: ['mRepeatingRequests', '비었음'], then: [{ at: 2.2, cells: ['mRepeatingRequests', '미리보기'], state: 'new', note: '남음' }] }, { cells: ['mRequestQueue', '비었음'], then: [{ at: 5.2, cells: ['mRequestQueue', '사진'], state: 'checking', note: '한 번' }] }] }],
    },
    {
      kind: '개념', short: '스레드 한 바퀴', title: 'threadLoop를 한 바퀴 돕니다',
      body: ['<strong><code>RequestThread::threadLoop</code></strong>는 카메라가 켜져 있는 동안 되풀이됩니다. 멈추라고 했으면 <code>waitIfPaused</code>에서 쉽니다. <code>waitForNextRequestBatch</code>가 <code>mRequestQueue</code>에서 꺼내고, 비었으면 <code>mRepeatingRequests</code>를 다시 넣습니다.', '세션 설정이 바뀌었으면 <code>updateSessionParameters</code>가 알아채고 <code>reconfigureCamera</code>로 길을 새로 닦습니다. 그다음 요청을 꾸미고(<code>prepareHalRequests</code>) 보냅니다(<code>sendRequestsBatch</code>). 요청이 느리다면 이 <strong>다섯 곳 중 어디서</strong> 기다리는지부터 봅니다.'],
      ...THREAD, packets: [ask('scheduler', 'gateway', 3.6, '요청'), ask('gateway', 'hal', 4.8, '요청')],
      cards: [{ title: 'threadLoop', cols: ['차례', '부르는 것'], lines: timeline([[['쉬기', 'waitIfPaused'], 0.2], [['꺼내기', 'waitForNextRequestBatch'], 0.9], [['설정 보기', 'updateSessionParameters'], 1.7], [['꾸미기', 'prepareHalRequests'], 2.5], [['보내기', 'sendRequestsBatch'], 3.6]]) }],
    },
    {
      kind: '개념', short: '요청 꾸미기', title: 'HAL이 읽을 수 있게 고칩니다',
      body: ['<code>prepareHalRequests</code>는 먼저 <code>insertTriggers</code>로 초점 시작 같은 신호를 끼웁니다. 설정이 새것이면 <code>ZoomRatioMapper</code> 같은 매퍼로 고치고, <code>removeFwkOnlyKeys</code>로 HAL이 몰라도 되는 칸을 지웁니다. 앞 요청과 같으면 설정을 비운 채 둡니다. HAL이 받는 <strong>“빈 설정”</strong>이 여기서 나옵니다.', '그다음 스트림마다 <code>getBuffer</code>로 <strong>빈 버퍼</strong>를 얻습니다. 안에서는 버퍼 큐의 <code>dequeueBuffer</code>를 부릅니다. 화면이 버퍼를 안 돌려주면 여기서 멈춥니다. 마지막으로 <code>registerInFlight</code>가 처리 중 목록에 적습니다. 보내기 <strong>전에</strong> 적어야 빨리 온 결과를 놓치지 않습니다.'],
      things: {}, trays: [{ label: '요청 하나가 채워지는 차례', at: [0, 0], stack: true, lines: ['설정', '빈 버퍼', '목록에 적기'].map((n, i) => ({ cells: [n], at: 0.6 + i * 1.1, state: 'new' })) }],
      cards: [{ title: 'prepareHalRequests', cols: ['하는 일', '부르는 것'], lines: timeline([[['신호 끼우기', 'insertTriggers'], 0.3], [['줌 고치기', 'updateCaptureRequest'], 0.6], [['칸 지우기', 'removeFwkOnlyKeys'], 0.9], [['빈 버퍼 얻기', 'getBuffer'], 1.7], [['목록에 적기', 'registerInFlight'], 2.8]]) }],
    },
    {
      kind: '개념', short: '경계 넘기', title: 'HAL의 말로 옮겨 건넵니다',
      body: ['<code>sendRequestsBatch</code>는 <code>AidlHalInterface::processBatchCaptureRequests</code>를 부릅니다. 여기서 <code>wrapAsAidlRequest</code>가 C++ 요청을 AIDL의 <code>CaptureRequest</code>로 옮겨 담습니다. <code>getBufferId</code>는 버퍼에 번호를 붙여, <strong>처음 보내는 버퍼일 때만</strong> 진짜 번호표를 함께 넣습니다.', '설정은 덩치가 커서 되도록 <strong>FMQ</strong>라는 공유 메모리 줄에 써 두고, 바인더로는 크기(<code>fmqSettingsSize</code>)만 보냅니다. 줄이 꽉 차면 바인더로 직접 보냅니다. 끝으로 <code>processCaptureRequest</code>를 불러 프로세스를 건넙니다.'],
      ...THREAD, packets: [ask('scheduler', 'gateway', 0, '요청'), ask('gateway', 'hal', 2.4, '요청')], notes: [{ on: 'gateway', at: 1, until: 2.3, text: '옮겨 담기' }],
      cards: [{ title: 'AIDL CaptureRequest (예)', cols: ['칸', '값'], lines: timeline([[['frameNumber', '120'], 1.1], [['fmqSettingsSize', '2,480바이트'], 1.4], [['bufferId', '5'], 1.7], [['buffer', '처음일 때만'], 2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '번호로 바꾸고, 적고, 보냅니다',
      body: ['<dl class="terms"><dt>Camera3OutputStream</dt><dd>Surface를 쥔 스트림 객체</dd><dt>mRepeatingRequests</dt><dd>비면 다시 넣을 반복 요청</dd><dt>prepareHalRequests</dt><dd>설정을 고치고 버퍼를 얻습니다</dd><dt>registerInFlight</dt><dd>보내기 전에 목록에 적습니다</dd></dl>', '요청이 HAL에 닿았습니다. 이제 결과가 거꾸로 올라오는 길을 따라갑니다.'],
      ...LINE, packets: along(DOWN, 0, '요청'),
    },
  ],
};
