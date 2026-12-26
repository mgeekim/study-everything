import { answer, ask } from '../../story.js';
import { along, DOWN, handles, image, legend, marked, mine, timeline, UP } from './kit.js';

const FULL = ['camapp', 'fwk', 'service', 'hal'];
const ALL = mine(FULL, 1, 2);
const LINE = mine(DOWN, 1);
const PAIR = mine(['service', 'hal'], 0);
// 처리 중인 두 장이 있을 때 스트림을 바꾸려 한다
const DRAIN = [image('hal', 'service', 0.6, '1번 장')];

export const flow = {
  id: 'flow',
  title: '프레임워크 개발자: 요청이 흐르는 길',
  summary: '소스 지도, 요청 스레드, 처리 중 목록, 조각 결과, 비우고 바꾸기, 오류',
  legend,
  steps: [
    {
      kind: '개념', short: '소스 지도', title: '어느 폴더가 어느 일을 하나',
      body: ['이제 프레임워크 개발자의 자리입니다. 고치는 코드는 둘로 나뉩니다. <strong>Camera2 API</strong>는 자바로 쓰였고 앱의 프로세스 안에서 돕니다. <strong>카메라 서비스</strong>는 C++로 쓰였고 따로 떨어진 프로세스에서 돕니다.', '카메라 서비스 안에서 앱을 상대하는 코드는 <code>api2</code> 폴더에, HAL을 상대하는 코드는 <code>device3</code> 폴더에 있습니다. 가장 자주 만나는 이름은 HAL과의 대화를 맡은 <strong><code>Camera3Device</code></strong>입니다. 두 폴더 모두 <code>frameworks/av/services/camera/libcameraservice</code> 아래에 있습니다.'],
      ...ALL, packets: along(FULL, 0, '요청'),
      cards: [{ title: '요청이 지나는 코드', cols: ['클래스', '하는 일'], lines: timeline([[['CameraDeviceImpl', '앱의 부탁을 받음'], 1], [['CameraDeviceClient', '카메라를 연 앱을 맡음'], 2.2], [['Camera3Device', 'HAL과 대화'], 2.8]]) }],
    },
    {
      kind: '개념', short: '요청 스레드', title: '한 스레드가 요청을 꺼내 보냅니다',
      body: ['카메라 서비스에는 카메라마다 <strong>요청 스레드</strong>(<code>RequestThread</code>)가 하나 있습니다. 줄에서 요청을 꺼내 버퍼를 붙이고 HAL에 건네는 일만 되풀이합니다.', '줄이 비어 있으면 <strong>반복 요청</strong>을 다시 줄에 넣습니다. 그래서 앱이 한 번만 부탁해도 미리보기가 이어집니다. 사진 요청이 줄에 들어오면 그것을 먼저 보내고, 다시 비면 반복 요청으로 돌아갑니다. 코드에서 꺼내는 줄은 <code>mRequestQueue</code>, 반복 요청을 적어 둔 곳은 <code>mRepeatingRequests</code>입니다.'],
      ...PAIR, packets: [0, 1.2, 2.6, 4].map((t, i) => ask('service', 'hal', t, i === 2 ? '사진' : '미리보기')), notes: [{ on: 'service', at: 1.7, until: 2.6, text: '사진이 옴' }],
      cards: [{ title: '요청 스레드가 고른 것', cols: ['번', '줄', '보낸 것'], lines: timeline([[['1', '비었음', '미리보기'], 0], [['2', '비었음', '미리보기'], 1.2], [['3', '사진 있음', '사진'], 2.6, '먼저', 'checking'], [['4', '비었음', '미리보기'], 4]]) }],
    },
    {
      kind: '개념', short: '처리 중 목록', title: '셋이 다 와야 목록에서 지웁니다',
      body: ['HAL에 보낸 요청은 끝날 때까지 <strong>처리 중 목록</strong>(<code>InFlightRequestMap</code>)에 적어 둡니다. 결과가 여러 조각으로 나눠 오므로, 무엇을 받았고 무엇이 남았는지 기억해야 합니다.', '그림의 7번 장처럼 성공한 한 장은 <strong>셔터 알림, 결과 정보, 모든 버퍼</strong>가 다 와야 목록에서 지웁니다. HAL이 하나라도 빠뜨리면 그 장은 목록에 계속 남습니다. 목록에 쌓인 수는 HAL의 문제를 찾는 좋은 단서입니다. 적는 함수는 <code>registerInFlight</code>, 셋이 다 왔는지 보고 지우는 함수는 <code>removeInFlightRequestIfReadyLocked</code>입니다. 남은 버퍼 수는 <code>numBuffersLeft</code>에 있습니다.'],
      ...PAIR, legend: handles, packets: [ask('service', 'hal', 0, '7번 요청'), answer('hal', 'service', 1.4, '셔터'), answer('hal', 'service', 2.8, '결과 정보'), image('hal', 'service', 4.2, '번호표')],
      cards: [{ title: '7번 장을 기다리는 표', cols: ['받을 것', '상태'], lines: [...marked([[['셔터 알림', ''], 2.4, '받음'], [['결과 정보', ''], 3.8, '받음'], [['버퍼 1개', ''], 5.2, '받음']]), { cells: ['7번 장', ''], then: [{ at: 0, state: 'checking', note: '처리 중' }, { at: 5.4, state: 'passed', note: '목록에서 지움' }] }] }],
    },
    {
      kind: '개념', short: '셔터 먼저', title: '일찍 온 결과는 잠시 붙잡아 둡니다',
      body: ['앱에는 “찍기 시작했다”는 <strong>셔터 알림</strong>이 가장 먼저 가야 합니다. 그런데 HAL은 결과 정보를 더 일찍 줄 수도 있습니다.', '이때 카메라 서비스는 결과 정보를 <strong>붙잡아 두었다가</strong> 셔터 알림이 온 뒤에 이어서 보냅니다. 버퍼도 셔터가 올 때까지 앱에 넘기지 않습니다. HAL의 셔터 알림이 늦으면 다른 것이 다 준비돼도 화면이 늦어지는 까닭입니다. 붙잡아 두는 자리는 <code>pendingMetadata</code>와 <code>pendingOutputBuffers</code>이고, <code>notifyShutter</code>가 불리면 풀립니다.'],
      ...LINE, packets: [...along(DOWN, 0, '요청'), answer('hal', 'service', 2.4, '결과 정보'), answer('hal', 'service', 4.4, '셔터'), answer('service', 'camapp', 5.5, '셔터'), answer('service', 'camapp', 6.1, '결과 정보')], notes: [{ on: 'service', at: 3.4, until: 4.9, text: '붙잡아 둠' }],
      cards: [{ title: '온 순서와 보낸 순서', cols: ['차례', 'HAL에서 옴', '앱으로 보냄'], lines: [{ cells: ['1', '결과 정보', ''], at: 3.4, state: 'checking', then: [{ at: 5.5, state: 'new', cells: ['1', '결과 정보', '셔터'] }] }, { cells: ['2', '셔터', ''], at: 5.4, state: 'checking', then: [{ at: 6.1, state: 'new', cells: ['2', '셔터', '결과 정보'] }] }] }],
    },
    {
      kind: '개념', short: '조각 결과', title: '먼저 안 것은 먼저 알려 줍니다',
      body: ['초점이 맞았는지는 처리 중간에 알 수 있지만, 모든 값은 마지막에야 정해집니다. 끝까지 기다리면 앱의 반응이 늦습니다. 그래서 HAL은 결과 정보를 <strong>여러 조각</strong>으로 나눠 보낼 수 있습니다.', '몇 조각인지는 능력표의 <code>REQUEST_PARTIAL_RESULT_COUNT</code>에 적습니다. 앱은 조각을 <code>onCaptureProgressed</code>로 받습니다. 카메라 서비스는 조각을 모두 모아 <strong>완성된 결과</strong>를 마지막에 한 번 더 보내고, 앱은 이것을 <code>onCaptureCompleted</code>로 받습니다. 모으는 자리는 <code>collectedPartialResult</code>입니다.'],
      ...LINE, packets: [...along(DOWN, 0, '요청'), ...along(UP, 2.5, '초점 맞음', 'answer'), ...along(UP, 5, '전체 결과', 'answer')],
      cards: [{ title: '앱이 받는 결과 (예)', cols: ['조각', '들어 있는 것', '콜백'], lines: timeline([[['1/2', '초점 상태', 'Progressed'], 4.7], [['2/2', '모든 값', 'Completed'], 7.2]]) }],
    },
    {
      kind: '문제', short: '오지 않는 장', title: '한 장을 잃으면 모두 멈춥니다',
      body: ['앱이 동영상 모드로 바꿔 받을 곳이 달라졌습니다. 카메라 서비스는 <strong>처리 중 목록이 빌 때까지</strong> 기다렸다가 HAL에 새 스트림을 알려야 합니다. 그런데 HAL이 2번 장의 버퍼를 돌려주지 않습니다.', '카메라 서비스는 적어도 5초를 기다립니다. 그래도 목록이 비지 않으면 카메라를 <strong>고장으로 처리</strong>합니다. 앱에는 HAL의 작은 실수가 “카메라 장치 오류”로 보입니다. 이때 로그에 <code>Can\'t idle device</code>가 남습니다. “카메라를 쉬게 하지 못했다”는 뜻입니다.'],
      ...PAIR, legend: handles, packets: [...DRAIN, { ...image('hal', 'service', 2, '2번 장'), stop: 0.4 }], notes: [{ on: 'service', at: 3, text: '계속 기다림', tone: 'bad' }],
      cards: [{ title: '처리 중 목록', cols: ['장', '상태'], lines: [{ cells: ['1번', '처리 중'], then: [{ at: 1.6, state: 'new', note: '돌아옴' }] }, { cells: ['2번', '처리 중'], then: [{ at: 2.6, state: 'bad', note: '안 돌아옴' }] }, { cells: ['새 스트림', '기다림'], then: [{ at: 4.6, state: 'bad', note: '못 바꿈' }] }] }],
    },
    {
      kind: '해결', short: '비우고 바꾸기', title: '모두 돌아온 뒤에 길을 바꿉니다',
      body: ['HAL이 실패한 장의 버퍼도 <strong>“실패”라고 적어 돌려주면</strong> 목록이 비고, 다음으로 넘어갈 수 있습니다. 돌려주기만 하면 한 장의 실패로 끝납니다.', '순서는 요청 스레드 멈추기, 목록이 비기를 기다리기, <code>configureStreams</code> 부르기, 다시 시작하기입니다. 카메라 서비스의 상태 추적기(<code>StatusTracker</code>)가 스레드와 스트림이 <strong>모두 쉬는지</strong> 지켜보다 알려 줍니다. 앞의 두 일은 <code>internalPauseAndWaitLocked</code>가, 다시 시작하는 일은 <code>internalResumeLocked</code>가 합니다.'],
      ...PAIR, legend: handles, packets: [...DRAIN, image('hal', 'service', 2, '2번 실패'), ask('service', 'hal', 3.4, '새 스트림'), answer('hal', 'service', 5.4, '준비됨')], notes: [{ on: 'service', at: 3, until: 4.2, text: '모두 비었음' }, { on: 'hal', at: 4.4, until: 5.3, text: '길 다시 닦기' }],
      cards: [{ title: '처리 중 목록', cols: ['장', '상태'], lines: [{ cells: ['1번', '처리 중'], then: [{ at: 1.6, state: 'new', note: '돌아옴' }] }, { cells: ['2번', '처리 중'], then: [{ at: 3, state: 'new', note: '실패로 돌아옴' }] }, { cells: ['새 스트림', '기다림'], then: [{ at: 6.4, state: 'new', note: '바꿈' }] }] }],
    },
    {
      kind: '개념', short: '네 가지 오류', title: '얼마나 잃었는지로 나눕니다',
      body: ['HAL이 알리는 오류는 네 가지입니다. 버퍼 하나, 결과 정보, 한 장 전체, 카메라 전체입니다. 앞의 셋은 <strong>그 장만 잃고 계속</strong> 찍습니다. 마지막 하나만 카메라를 닫고 다시 열어야 합니다.', '카메라 서비스는 이것을 앱의 콜백으로 바꿔 전합니다. 작은 실패를 큰 오류로 올리면 앱이 쓸데없이 꺼지고, 큰 오류를 숨기면 앱이 <strong>오지 않을 답</strong>을 기다립니다. 번역하는 함수는 <code>notifyError</code>이고, 앱 프로세스에서는 <code>onDeviceError</code>가 받습니다. 카드의 BufferLost와 Failed는 앱의 콜백 <code>onCaptureBufferLost</code>와 <code>onCaptureFailed</code>를 줄여 쓴 것입니다.'],
      ...LINE, packets: [...along(DOWN, 0, '요청'), ...along(UP, 2.6, '한 장 실패', 'answer')],
      cards: [{ title: 'HAL의 오류와 앱의 콜백', cols: ['ERROR_', '잃은 것', '앱의 콜백'], lines: timeline([[['BUFFER', '이미지 하나', 'BufferLost'], 4.9], [['RESULT', '결과 정보', 'Failed'], 5.2], [['REQUEST', '한 장 전체', 'Failed'], 5.5], [['DEVICE', '카메라 전체', 'onError'], 5.8, '', 'bad']]) }],
    },
    {
      kind: '개념', short: '고쳐서 전하기', title: '다른 말을 쓰는 HAL에 맞춰 줍니다',
      body: ['줌을 말하는 방법은 둘입니다. 옛 방법은 “센서의 이 네모만 써”이고, 새 방법은 “2배로”입니다. 앱은 새 방법을 쓰는데 HAL이 옛 방법만 알 수도 있습니다.', '카메라 서비스는 가운데에서 요청을 HAL이 아는 말로 고치고, 결과는 앱이 쓴 말로 되돌립니다. 이런 일을 하는 부분을 <strong>매퍼</strong>라고 합니다. 사용자가 카메라 차단 스위치를 켜면 HAL에 <strong>검은 이미지</strong>를 부탁하는데, 그 설정도 같은 자리에서 요청에 끼워 넣습니다. 줌은 <code>ZoomRatioMapper</code>, 렌즈 휘어짐은 <code>DistortionMapper</code>, 검은 이미지는 <code>overrideTestPattern</code>이 맡습니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0, '2배'), ask('service', 'hal', 2, '가운데 네모'), answer('hal', 'service', 3.6, '가운데 네모'), answer('service', 'camapp', 5.2, '2배')], notes: [{ on: 'service', at: 1, until: 1.9, text: '고치기' }, { on: 'service', at: 4.6, until: 5.3, text: '되돌리기' }],
      cards: [{ title: '2배 줌 (센서 4000×3000, 예)', cols: ['누구의 말', '값'], lines: timeline([[['앱', '줌 2.0'], 0], [['HAL', '2000×1500 네모'], 2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '보낸 만큼 돌아와야 끝납니다',
      body: ['<dl class="terms"><dt>요청 스레드</dt><dd>줄에서 꺼내 HAL에 건넵니다</dd><dt>처리 중 목록</dt><dd>덜 돌아온 요청을 적어 둡니다</dd><dt>비우고 바꾸기</dt><dd>모두 돌아온 뒤 스트림을 바꿉니다</dd><dt>매퍼</dt><dd>앱과 HAL의 다른 말을 바꿔 줍니다</dd></dl>', '이 길에 들어오기 전에는 문이 있습니다. 다음 레슨에서 문지기를 봅니다.'],
      ...ALL, packets: along(FULL, 0, '요청'),
    },
  ],
};
