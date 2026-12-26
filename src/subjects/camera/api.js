import { answer, ask } from '../../story.js';
import { legend, process, row, still, timeline } from './kit.js';

const LINE = { ...row('camapp', 'fwk', 'service'), zones: [process('앱 프로세스', 0, 1), process('cameraserver', 2)] };
const FRAMES = [1, 2, 3, 4, 5, 6];
// 여섯 장이 차례로 나온다. 장마다 상태를 states에 적는다
const shots = (states) => [{ label: '찍힌 순서', at: [0, 0], lines: FRAMES.map((n, i) => ({ cells: [n], at: 0.4 + i * 0.5, state: states[i] })) }];
const OBJECTS = [['CameraManager', '찾고 열기'], ['CameraCharacteristics', '설명서'], ['CameraDevice', '열린 카메라'], ['CameraCaptureSession', '받을 곳의 묶음'], ['CaptureRequest', '한 장의 요청'], ['CaptureResult', '실제로 쓰인 설정']];

export const api = {
  id: 'api',
  title: 'Camera2 API란 무엇인가',
  summary: '앱이 부르는 함수의 모음, 옛 API와 다른 점, 여섯 객체, 콜백',
  legend,
  steps: [
    {
      kind: '개념', short: '함수의 모음', title: '앱이 카메라에 말을 거는 창구입니다',
      body: ['<strong>API</strong>는 다른 프로그램의 기능을 쓰라고 내놓은 함수와 약속입니다. <strong>Camera2 API</strong>는 안드로이드가 카메라를 쓰라고 앱에 내놓은 것입니다.', '코드는 앱 프로세스 안에서 돕니다. 앱이 함수를 부르면 Camera2 API가 <strong>카메라 서비스</strong>에 부탁을 전하고, 답을 받아 돌려줍니다.'],
      ...LINE, packets: [ask('camapp', 'fwk', 0, '함수 호출'), ask('fwk', 'service', 1.2, '부탁 전달'), answer('service', 'fwk', 2.6, '답'), answer('fwk', 'camapp', 3.8, '답')],
      cards: [{ title: 'Camera2 API', cols: ['항목', '내용'], lines: still(['패키지', 'android.hardware.camera2'], ['나온 때', 'Android 5.0 (API 21)'], ['쓰는 언어', 'Kotlin, Java'], ['도는 곳', '앱 프로세스 안']) }],
    },
    {
      kind: '문제', short: '옛 Camera', title: '이름에 2가 붙은 까닭이 있습니다',
      body: ['먼저 나온 <code>Camera</code>는 카메라에 <strong>하나뿐인 설정표를 고쳐 가며</strong> 쓰는 방식이었습니다. 밝기를 바꾸면 그 뒤에 찍히는 사진 중 어느 것부터인가 적용됩니다.', '몇 번째 사진부터 바뀌었는지 정확히 알기 어렵습니다. 한 장 한 장 다른 밝기로 이어 찍기도 까다롭습니다. Android 5.0부터는 Camera2가 이를 대신합니다.'],
      things: {}, trays: shots(['', '', 'checking', 'checking', 'new', 'new']),
      code: 'val p = camera.parameters\np.exposureCompensation = 2\ncamera.parameters = p',
      cards: [{ title: '2번 사진 뒤에 밝게 바꿨다면', cols: ['사진', '밝기'], lines: timeline([[['1, 2', '보통'], 0.9, '', ''], [['3, 4', '?'], 1.9, '알 수 없음', 'checking'], [['5, 6', '밝게'], 2.9, '바뀜']]) }],
    },
    {
      kind: '해결', short: '사진마다 요청', title: '요청마다 설정을 적습니다',
      body: ['Camera2에는 고쳐 쓰는 설정이 없습니다. 앱은 “이 설정으로 한 장 찍어 줘”라는 <strong>요청</strong>을 보내고, 촬영은 카메라가 합니다. 요청 하나에 결과 하나가 돌아옵니다.', '그래서 몇 번째 장이 밝아질지 정확히 정할 수 있고, 여러 요청을 <strong>미리 줄 세워</strong> 끊김 없이 찍을 수 있습니다.'],
      things: {}, trays: shots(['', '', 'new', 'new', 'new', 'new']),
      code: 'r.set(\n  CONTROL_AE_EXPOSURE_COMPENSATION, 2)\nsession.capture(r.build(), cb, handler)',
      cards: [{ title: '3번 요청부터 밝게 적었다면', cols: ['사진', '밝기'], lines: timeline([[['1, 2', '보통'], 0.9, '', ''], [['3, 4', '밝게'], 1.9, '적은 대로'], [['5, 6', '밝게'], 2.9, '적은 대로']]) }],
    },
    {
      kind: '개념', short: '여섯 객체', title: '여섯 객체를 차례로 만납니다',
      body: ['Camera2의 함수는 하는 일에 따라 몇 묶음으로 나뉘어 있고, 묶음 하나하나를 <strong>객체</strong>라고 합니다. 카메라를 찾고, 설명서를 읽고, 열고, 받을 곳을 정하고, 요청하고, 결과를 받는 순서입니다.', '앞의 객체가 있어야 뒤의 것을 얻습니다. 이 순서만 알면 긴 카메라 코드도 어디쯤인지 보입니다.'],
      things: {}, trays: [{ label: '만나는 순서', at: [0, 0], lines: OBJECTS.map((_, i) => ({ cells: [i + 1], at: 0.4 + i * 0.5, state: 'new' })) }],
      cards: [{ title: '여섯 객체', cols: ['이름', '무엇'], lines: timeline(OBJECTS.map((cells, i) => [cells, 0.4 + i * 0.5])) }],
    },
    {
      kind: '개념', short: '콜백', title: '답은 나중에, 여러 번에 나눠 옵니다',
      body: ['카메라의 일은 시간이 걸립니다. 그래서 앱이 부른 함수는 대개 일이 끝나기를 기다리지 않고 바로 끝납니다. 대신 앱이 미리 맡겨 둔 다른 함수를 Camera2 API가 나중에 불러 알려 줍니다. 이것이 <strong>콜백</strong>입니다.', '한 장을 찍어도 노출을 시작할 때와 결과가 다 모였을 때 따로 알려 줍니다. 각각 <code>onCaptureStarted</code>와 <code>onCaptureCompleted</code>가 불립니다. 이미지는 콜백이 아니라 <code>Surface</code>로 갑니다.'],
      ...LINE, packets: [ask('camapp', 'fwk', 0, 'capture'), ask('fwk', 'service', 1.1, '촬영 요청'), answer('service', 'fwk', 2.7, '노출 시작'), answer('fwk', 'camapp', 3.8, 'Started'), answer('service', 'fwk', 4.6, '결과'), answer('fwk', 'camapp', 5.7, 'Completed')],
      cards: [{ title: '한 장의 콜백', cols: ['onCapture…', '불리는 때'], lines: timeline([[['Started', '노출을 시작할 때'], 4.8], [['Completed', '결과가 다 모였을 때'], 6.7]]) }],
    },
    {
      kind: '개념', short: '하는 일', title: '직접 하는 일과 넘기는 일',
      body: ['Camera2 API는 값을 <strong>앱이 쓰기 쉬운 모양</strong>으로 바꾸고, 결과를 요청과 짝지어 앱이 정한 스레드에 전합니다.', '권한 검사나 여러 앱 사이의 순서는 맡지 않습니다. 앱 프로세스 안에 있어 앱이 건너뛸 수 있기 때문입니다. 이런 일은 <strong>카메라 서비스</strong>가, 화질을 만드는 일은 HAL이 합니다.'],
      ...LINE, packets: [ask('camapp', 'fwk', 0, '요청'), ask('fwk', 'service', 1.6, '요청'), answer('service', 'fwk', 3.2, '결과'), answer('fwk', 'camapp', 4.8, '결과')],
      cards: [{ title: '누가 하나', cols: ['일', '맡은 곳'], lines: timeline([[['요청을 묶어 보내기', 'Camera2 API'], 1], [['권한 검사', '카메라 서비스'], 2.6, '', 'checking'], [['되풀이해 보내기', '카메라 서비스'], 2.9, '', 'checking'], [['요청과 결과 짝짓기', 'Camera2 API'], 4.2], [['앱의 스레드로 전하기', 'Camera2 API'], 5.8]]) }],
    },
    {
      kind: '요약', short: '정리', title: '요청을 보내고 결과를 받는 창구',
      body: ['<dl class="terms"><dt>Camera2 API</dt><dd>앱이 카메라를 쓰려고 부르는 함수의 모음</dd><dt>요청과 결과</dt><dd>설정을 적은 요청을 보내고, 짝이 되는 결과를 받습니다</dd><dt>여섯 객체</dt><dd>찾기, 설명서 읽기, 열기, 받을 곳 정하기, 요청하기, 결과 받기</dd><dt>콜백</dt><dd>일이 진행되면 앱이 맡겨 둔 함수를 불러 알립니다</dd></dl>', '이제 이 API로 앱에서 카메라를 열어 봅니다.'],
      ...LINE, packets: [ask('camapp', 'fwk', 0, '요청'), ask('fwk', 'service', 1.2, '요청'), answer('service', 'fwk', 2.6, '결과'), answer('fwk', 'camapp', 3.8, '결과')],
    },
  ],
};
