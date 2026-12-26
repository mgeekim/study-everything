import { ask } from '../../story.js';
import { fork, image, legend, marked, still, timeline } from './kit.js';

const LENSES = { things: { hal: [0, 0], sensor: [-290, 0], sensorB: [-290, -290], sensorC: [0, -290] }, links: [['hal', 'sensor'], ['hal', 'sensorB'], ['hal', 'sensorC']], labels: { sensor: '초광각', sensorB: '광각', sensorC: '망원' } };

export const multi = {
  id: 'multi',
  title: '여러 개의 카메라',
  summary: '렌즈 여러 개를 하나처럼 쓰고, 함께 쓰는 방법',
  legend,
  steps: [
    {
      kind: '문제', short: '렌즈마다 하나씩', title: '줌을 하면 화면이 끊깁니다',
      body: ['뒷면에 초광각, 광각, 망원 렌즈가 있습니다. 저마다 센서도 따로 있는 <strong>별개의 카메라</strong>입니다.', '앱이 줌을 할 때마다 한 카메라를 닫고 다른 카메라를 열면, 그사이 화면이 끊깁니다. 색과 밝기도 갑자기 달라집니다. 그림에서는 앱과 센서 사이의 층을 뺐습니다.'],
      ...fork('camapp', 'sensorB', 'sensorC'), labels: { sensorB: '광각', sensorC: '망원' }, packets: [ask('camapp', 'sensorB', 0.2, '닫기'), ask('camapp', 'sensorC', 1.8, '열기')], off: { sensorB: 1.2, sensorC: [-9, 3.6] },
      notes: [{ on: 'camapp', at: 1.2, until: 3.6, text: '화면이 끊김', tone: 'bad' }],
      cards: [{ title: '줌을 하는 동안', lines: marked([['광각 닫기', 1.2, '화면 멈춤', 'bad'], ['망원 열기', 2.8, '기다림', 'checking'], ['망원 첫 화면', 3.6, '색이 달라짐', 'checking']]) }],
    },
    {
      kind: '해결', short: '논리 카메라', title: '여럿을 하나로 묶어 보여 줍니다',
      body: ['Android 9부터 같은 방향의 렌즈 여러 개를 <strong>논리 카메라</strong> 하나로 묶을 수 있습니다. 앱은 카메라 하나를 열었다고 생각하고, 어느 렌즈를 쓸지는 HAL이 고릅니다.', '묶인 실제 렌즈 하나하나는 <strong>물리 카메라</strong>라고 합니다. HAL은 바꿀 렌즈를 미리 준비하고 색과 위치를 맞춰, 바뀌는 순간이 덜 보이게 합니다.'],
      ...LENSES, packets: [ask('hal', 'sensorB', 0, '1배'), ask('hal', 'sensorC', 1.6, '3배')],
      cards: [{ title: '논리 카메라 0번에 묶인 렌즈', cols: ['물리 카메라 ID', '렌즈'], lines: still(['2', '초광각'], ['3', '광각'], ['4', '망원']) }],
    },
    {
      kind: '개념', short: '줌 비율', title: '앱은 배율만 말합니다',
      body: ['앱은 <code>CONTROL_ZOOM_RATIO</code>에 0.5배, 3배처럼 <strong>배율만</strong> 적습니다(Android 11부터). HAL이 배율과 밝기, 거리를 보고 렌즈를 고릅니다.', '3배라고 늘 망원을 쓰는 것은 아닙니다. 어두우면 빛을 더 많이 받는 광각 렌즈로 찍고, 그 이미지의 가운데를 잘라 쓰기도 합니다. 지금 쓰는 렌즈는 결과의 <code>ACTIVE_PHYSICAL_ID</code>로 알 수 있습니다.'],
      ...LENSES, packets: [ask('hal', 'sensor', 0.2, '0.5배'), ask('hal', 'sensorB', 1.6, '1배'), ask('hal', 'sensorC', 3, '3배'), ask('hal', 'sensorB', 4.4, '3배, 어두움')],
      code: 'r.set(CONTROL_ZOOM_RATIO, 3.0f)',
      cards: [{ title: 'HAL의 선택 (예)', cols: ['배율', '렌즈'], lines: timeline([[['0.5배', '초광각'], 1.2], [['1배', '광각'], 2.6], [['3배', '망원'], 4], [['3배, 어두움', '광각으로 찍어 자름'], 5.4, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '동시에 두 렌즈', title: '두 렌즈로 거리를 잽니다',
      body: ['두 눈으로 보면 거리를 느끼듯, 떨어진 두 렌즈의 이미지를 비교하면 <strong>깊이</strong>를 짐작할 수 있습니다. 배경을 흐리는 인물 사진에 쓰입니다.', '앱은 이미지를 받을 곳마다 <code>setPhysicalCameraId</code>로 특정 렌즈를 지정할 수 있습니다. 두 센서의 노출 시작이 얼마나 정확히 맞는지는 기기마다 달라, 설명서의 동기화 항목을 확인해야 합니다.'],
      ...fork('hal', 'sensorB', 'sensorC'), labels: { sensorB: '광각', sensorC: '망원' }, packets: [ask('hal', 'sensorB', 0, '함께'), ask('hal', 'sensorC', 0, '함께'), image('sensorB', 'hal', 1.3), image('sensorC', 'hal', 1.3)],
      notes: [{ on: 'hal', at: 2.4, text: '차이로 거리 계산' }],
      cards: [{ title: '센서 동기화', cols: ['값', '뜻'], lines: still(['CALIBRATED', '하드웨어로 맞춤'], ['APPROXIMATE', '대략 비슷함']) }],
    },
    {
      kind: '개념', short: '앞뒤 동시에', title: '앞뒤 카메라를 함께 켭니다',
      body: ['앞뒤를 함께 찍는 것은 방향이 다르니 논리 카메라가 아닙니다. <strong>카메라 두 대를 동시에</strong> 여는 일입니다.', '센서와 ISP의 처리량을 나눠 써야 하므로 지원하는 폰과 조합이 정해져 있습니다. <code>getConcurrentCameraIds()</code>로 함께 열 수 있는 조합을 물어보세요(Android 11부터).'],
      ...fork('hal', 'sensorB', 'sensorC'), labels: { sensorB: '전면', sensorC: '후면' }, packets: [0, 0.8, 1.6].flatMap((t) => [image('sensorB', 'hal', t), image('sensorC', 'hal', t)]),
      code: 'val sets =\n  manager.concurrentCameraIds\n// 예: {{"0", "1"}}',
      cards: [{ title: '함께 열 수 있나요? (예)', cols: ['조합', '답'], lines: timeline([[['후면 0 + 전면 1', '가능'], 1.2], [['후면 0 + 후면 2', '목록에 없음'], 1.8, '', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '여럿이지만 하나처럼',
      body: ['<dl class="terms"><dt>물리 카메라</dt><dd>실제 렌즈와 센서 하나</dd><dt>논리 카메라</dt><dd>같은 방향의 여럿을 묶은 것</dd><dt>줌 비율</dt><dd>앱은 배율만, 렌즈는 HAL이 고릅니다</dd><dt>동시 사용</dt><dd>되는 조합을 먼저 물어봅니다</dd></dl>', '이제 모든 층을 봤습니다. 마지막으로 문제가 생겼을 때 어디를 볼지 정리합니다.'],
      ...LENSES, packets: [ask('hal', 'sensor', 0, '0.5배'), ask('hal', 'sensorB', 1.2, '1배'), ask('hal', 'sensorC', 2.4, '3배')],
    },
  ],
};
