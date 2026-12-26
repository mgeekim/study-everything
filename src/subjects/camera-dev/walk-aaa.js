import { answer, ask } from '../../story.js';
import { along, inside, legend, marked, mine, still, timeline } from './kit.js';

const FAKE = inside('HAL', ['service', 'controller', 'sensor'], 1, 1, { controller: 'EmulatedRequestState' });
const PAIR = mine(['camapp', 'hal'], 0);
const TORCH = inside('카메라 서비스', ['camapp', 'gateway', 'controller', 'hal'], 1, 2, { gateway: 'CameraService', controller: 'CameraFlashlight' });
const AF = 'AF_STATE';

export const walkAaa = {
  id: 'walk-aaa',
  title: '코드로 따라가기: 3A',
  summary: '예제 HAL의 코드로 보는 노출과 초점의 상태가 바뀌는 규칙',
  legend,
  steps: [
    {
      kind: '개념', short: '3A의 자리', title: '3A는 HAL이 요청마다 계산합니다',
      body: ['기본 주제에서 3A는 노출(AE), 초점(AF), 흰색 맞추기(AWB)를 자동으로 하는 일이라고 했습니다. 진짜 계산법은 제조사의 비밀이지만, AOSP의 예제 HAL에 <strong>앱과 약속한 규칙만</strong> 흉내 낸 코드가 있습니다. <code>EmulatedRequestState.cpp</code>입니다.', '요청이 하나 오면 <code>InitializeSensorSettings</code>가 <strong><code>ProcessAE</code></strong>, <strong><code>ProcessAWB</code></strong>, <strong><code>ProcessAF</code></strong>를 차례로 부릅니다. 여기서 정한 노출 시간과 감도가 센서로 가고, 상태는 결과에 적혀 앱으로 돌아갑니다. 이 레슨은 이 파일을 읽습니다.'],
      ...FAKE, packets: [ask('service', 'controller', 0, '요청'), ask('controller', 'sensor', 2.8, '노출'), answer('controller', 'service', 4.2, '상태')], notes: [{ on: 'controller', at: 1.1, until: 2.7, text: '3A 계산' }],
      cards: [{ title: 'InitializeSensorSettings', cols: ['차례', '함수', '정하는 것'], lines: timeline([[['1', 'ProcessAE', '노출, 플래시'], 1.2], [['2', 'ProcessAWB', '색 상태'], 1.7], [['3', 'ProcessAF', '초점 상태'], 2.2]]) }],
    },
    {
      kind: '개념', short: 'AE의 걸음', title: '목표까지 한 장에 조금씩 갑니다',
      body: ['<code>DoFakeAE</code>는 목표 노출을 정하고, 지금 값과의 <strong>차이의 20%</strong>씩 다가갑니다(<code>kExposureTrackRate</code>). 한 번에 바꾸면 화면이 번쩍이기 때문입니다. 다가가는 동안 상태는 <code>SEARCHING</code>(찾는 중)입니다.', '차이가 목표의 10분의 1보다 작아지면 <strong><code>CONVERGED</code></strong>(맞음)가 됩니다. 폰을 어두운 곳에서 밝은 곳으로 돌렸을 때 몇 장 동안 화면이 하얗게 보이는 것도 이 때문입니다. 실제 HAL은 걸음의 크기를 장면에 맞춰 바꾸지만, <strong>상태가 바뀌는 순서</strong>는 같습니다.'],
      ...FAKE, packets: [ask('controller', 'sensor', 0.2, '12ms'), ask('controller', 'sensor', 1.8, '16.7ms'), ask('controller', 'sensor', 3.4, '18.3ms')],
      cards: [{ title: '목표 20ms, 시작 10ms (예)', cols: ['장', '노출', '상태'], lines: timeline([[['1', '12ms', 'SEARCHING'], 0.2, '', 'checking'], [['5', '16.7ms', 'SEARCHING'], 1.8, '', 'checking'], [['8', '18.3ms', 'CONVERGED'], 3.4]]) }],
    },
    {
      kind: '개념', short: '보정과 잠금', title: '밝기 보정은 배수로 곱합니다',
      body: ['사용자가 앱의 밝기 막대를 올리면 <code>CONTROL_AE_EXPOSURE_COMPENSATION</code>이 바뀝니다. 이 값은 밝기가 아니라 <strong>칸의 수</strong>입니다. <code>CompensateAE</code>는 <code>2^(칸 수 × 한 칸의 크기)</code>를 노출에 곱합니다. 한 칸이 1/3이면 세 칸에 두 배입니다. 한 칸의 크기는 능력표에 있습니다.', '<code>CONTROL_AE_LOCK</code>을 켜면 상태가 <strong><code>LOCKED</code></strong>가 되고, <code>DoFakeAE</code>는 노출을 건드리지 않고 바로 돌아갑니다. 보정은 그 <strong>뒤에</strong> 곱하므로, 잠근 채로도 밝기 막대는 움직입니다. 앱에서 “잠금 뒤 미세 조정”이 되는 까닭입니다.'],
      ...FAKE, packets: [ask('service', 'controller', 0, '3칸'), ask('controller', 'sensor', 2.6, '40ms')], notes: [{ on: 'controller', at: 1.1, until: 2.5, text: '두 배로' }],
      cards: [{ title: '한 칸 1/3, 기준 20ms (예)', cols: ['칸', '배수', '노출'], lines: [...still(['0', '1배', '20ms']), ...timeline([[['3', '2배', '40ms'], 1.6], [['−3', '1/2배', '10ms'], 3.4]])] }],
    },
    {
      kind: '개념', short: '수동 노출', title: '자동을 꺼야 내가 적은 값을 읽습니다',
      body: ['<code>ProcessAE</code>는 먼저 <code>CONTROL_AE_MODE</code>를 봅니다. <strong><code>OFF</code></strong>일 때만 요청의 <code>SENSOR_EXPOSURE_TIME</code>과 <code>SENSOR_SENSITIVITY</code>를 읽습니다. 자동인 채로 이 값을 적으면 오류도 없이 <strong>무시됩니다</strong>. “수동 노출이 안 먹는다”의 가장 흔한 원인입니다.', '값이 능력표의 범위를 벗어나면 이 코드는 로그만 남기고 <strong>앞의 값을 계속</strong> 씁니다. 프레임 시간이 노출보다 짧으면 노출에 맞춰 늘립니다. 정말 적용됐는지는 요청이 아니라 <strong>결과</strong>의 <code>SENSOR_EXPOSURE_TIME</code>으로 확인합니다.'],
      ...FAKE, packets: [ask('service', 'controller', 0, '50ms'), ask('controller', 'sensor', 1.6, '50ms'), answer('controller', 'service', 3, '50ms')],
      cards: [{ title: '노출 50ms, 프레임 33ms일 때 (예)', cols: ['AE_MODE', '쓰는 노출', '프레임 시간'], lines: marked([[['ON', '자동으로 정함', '33ms'], 1.2, '무시', 'passed'], [['OFF', '50ms', '50ms'], 1.6, '적용']]) }],
    },
    {
      kind: '개념', short: 'AF의 상태', title: '초점은 상태와 신호로 움직입니다',
      body: ['<code>ProcessAF</code>는 커다란 <code>switch</code>문입니다. <strong>지금 상태</strong>와 <strong>이번 요청의 신호</strong>(<code>CONTROL_AF_TRIGGER</code>)를 보고 다음 상태를 정합니다. <code>AUTO</code> 모드에서 처음 상태는 <code>INACTIVE</code>(쉬는 중)입니다. <code>START</code>가 오면 <code>ACTIVE_SCAN</code>(찾는 중)이 됩니다.', '다음 장은 신호가 없다는 뜻의 <code>IDLE</code>로 오고, 상태는 <code>FOCUSED_LOCKED</code>(맞음) 또는 <code>NOT_FOCUSED_LOCKED</code>(못 맞춤)가 됩니다. 예제는 셋 중 둘꼴로 성공하게 <strong>주사위를 굴립니다</strong>. 진짜 렌즈라면 여러 장이 걸립니다. 앱은 두 결과를 모두 처리해야 하므로 시험에 좋은 가짜입니다.'],
      ...PAIR, packets: [ask('camapp', 'hal', 0, 'START'), answer('hal', 'camapp', 1.4, '찾는 중'), ask('camapp', 'hal', 2.8, 'IDLE'), answer('hal', 'camapp', 4.2, '맞음')],
      cards: [{ title: 'AUTO 모드', cols: ['장', '신호', AF], lines: [...still(['0', '없음', 'INACTIVE']), ...timeline([[['1', 'START', 'ACTIVE_SCAN'], 1, '', 'checking'], [['2', 'IDLE', 'FOCUSED_LOCKED'], 3.8]])] }],
    },
    {
      kind: '문제', short: '되풀이된 신호', title: 'START를 반복 요청에 넣으면 안 됩니다',
      body: ['<code>START</code>를 <code>setRepeatingRequest</code>의 요청에 넣으면 <strong>매 장마다 다시</strong> 시작하라는 뜻이 됩니다. 코드를 보면 분명합니다. <code>FOCUSED_LOCKED</code>에서도 <code>START</code>가 또 오면 <code>ACTIVE_SCAN</code>으로 돌아갑니다.', '초점이 맞자마자 다시 찾기를 되풀이하므로 화면이 흐려졌다 맑아졌다 합니다. 앱은 <code>FOCUSED_LOCKED</code>를 기다리다가 놓치기 쉽습니다. 이 신호는 스위치가 아니라 <strong>초인종</strong>입니다. 누르고 있는 것이 아니라 한 번 누르는 것입니다.'],
      ...PAIR, packets: [0, 1.5, 3, 4.5].map((t) => ask('camapp', 'hal', t, 'START')),
      cards: [{ title: '매 장마다 START', cols: ['장', AF], lines: timeline([[['1', 'ACTIVE_SCAN'], 1, '', 'checking'], [['2', 'FOCUSED_LOCKED'], 2.5], [['3', 'ACTIVE_SCAN'], 4, '또 찾음', 'lost'], [['4', 'FOCUSED_LOCKED'], 5.5]]) }],
    },
    {
      kind: '해결', short: '한 장에만', title: '신호는 한 장에만 넣습니다',
      body: ['<code>START</code>는 <strong><code>capture</code></strong>로 한 번만 보내고, 반복 요청에는 넣지 않습니다. 그러면 한 장만 신호를 받고, 뒤이은 반복 요청은 상태를 건드리지 않습니다. 다시 풀 때는 <code>CANCEL</code>을 역시 한 번만 보냅니다.', '옛 Camera API에서는 카메라 서비스가 이 일을 해 주었습니다. <code>triggerAutofocus</code>가 신호를 맡겨 두면, <code>insertTriggers</code>가 <strong>다음 요청 하나에만</strong> 끼웠다가 뺍니다. Camera2에서는 요청을 앱이 직접 쓰므로 앱의 책임입니다. CameraX의 <code>startFocusAndMetering</code>은 대신 해 줍니다.'],
      ...PAIR, packets: [ask('camapp', 'hal', 0, 'START'), ...[1.5, 3, 4.5].map((t) => ask('camapp', 'hal', t, 'IDLE'))],
      cards: [{ title: '첫 장에만 START', cols: ['장', AF], lines: timeline([[['1', 'ACTIVE_SCAN'], 1, '', 'checking'], [['2', 'FOCUSED_LOCKED'], 2.5], [['3', 'FOCUSED_LOCKED'], 4, '그대로'], [['4', 'FOCUSED_LOCKED'], 5.5, '그대로']]) }],
    },
    {
      kind: '개념', short: '사전 측광', title: '플래시 전에 노출을 다시 맞춥니다',
      body: ['플래시 사진은 찍기 전에 밝기를 다시 재는데, 이것을 사전 측광이라고 합니다. 앱은 <code>CONTROL_AE_PRECAPTURE_TRIGGER</code>에 <code>START</code>를 보냅니다. <code>DoFakeAE</code>는 상태를 <strong><code>PRECAPTURE</code></strong>로 바꾸고 노출을 다시 맞춥니다. 적어도 <code>kAEPrecaptureMinFrames</code>(10)장을 넘겨야 끝나고, 그 뒤 <code>CONVERGED</code>가 됩니다.', '앱은 <code>PRECAPTURE</code>를 한 번 본 다음 <strong>그것이 아닌 상태</strong>가 되면 사진 요청을 보냅니다. 신호를 보낸 직후의 결과는 아직 옛 상태라서, 바로 <code>CONVERGED</code>를 믿으면 너무 일찍 찍습니다. 이 신호도 초인종이므로 한 장에만 넣습니다.'],
      ...PAIR, packets: [ask('camapp', 'hal', 0, 'START'), answer('hal', 'camapp', 1.4, '측광 중'), answer('hal', 'camapp', 3.6, '맞음'), ask('camapp', 'hal', 5, '사진')],
      cards: [{ title: '앱이 보는 AE_STATE (예)', cols: ['장', 'AE_STATE', '앱이 할 일'], lines: timeline([[['0', 'CONVERGED', '옛 상태'], 0.6, '', 'passed'], [['1~11', 'PRECAPTURE', '기다림'], 2.4, '', 'checking'], [['12', 'CONVERGED', '찍기'], 4.6]]) }],
    },
    {
      kind: '개념', short: '손전등', title: '손전등은 카메라를 열지 않고 켭니다',
      body: ['<code>CameraManager.setTorchMode</code>는 세션도 요청도 없이 <code>CameraService::setTorchMode</code>로 갑니다. <strong><code>CameraFlashlight</code></strong>가 받아 HAL의 <code>setTorchMode</code>를 부릅니다. 그 카메라가 열려 있으면 같은 램프를 두고 다투게 되므로 <code>-EBUSY</code>로 거절하고, 앱은 <code>CAMERA_IN_USE</code>를 받습니다.', '카메라를 쓰는 중에 램프를 켜려면 요청에 <code>FLASH_MODE_TORCH</code>를 넣습니다. 손전등을 켠 앱이 죽으면 <code>handleTorchClientBinderDied</code>가 <strong>램프를 끕니다</strong>. 켜 둔 채로 주인이 사라지는 일을 막으려는 것입니다.'],
      ...TORCH, packets: along(['camapp', 'gateway', 'controller', 'hal'], 0, '켜기'), notes: [{ on: 'hal', at: 3.5, text: '램프 켬' }],
      cards: [{ title: 'setTorchMode의 답', cols: ['카메라가', '답'], lines: timeline([[['닫혀 있음', '켜짐'], 3.5], [['열려 있음', 'CAMERA_IN_USE'], 4.3, '거절', 'lost']]) }],
    },
    {
      kind: '요약', short: '정리', title: '값은 HAL이, 신호는 앱이 정합니다',
      body: ['<dl class="terms"><dt>DoFakeAE</dt><dd>목표 노출로 조금씩 다가갑니다</dd><dt>CompensateAE</dt><dd>밝기 보정을 배수로 곱합니다</dd><dt>ProcessAF</dt><dd>상태와 신호로 다음 상태를 정합니다</dd><dt>PRECAPTURE</dt><dd>찍기 전에 노출을 다시 맞추는 상태</dd></dl>', '밝기와 초점이 맞았으니 찍을 차례입니다. 다음은 <strong>누르기 전의 이미지</strong>로 사진을 만드는 코드와 카메라가 여러 개일 때의 코드를 봅니다.'],
      ...FAKE, packets: [ask('service', 'controller', 0, '요청'), ask('controller', 'sensor', 1.3, '노출'), answer('controller', 'service', 2.6, '상태')],
    },
  ],
};
