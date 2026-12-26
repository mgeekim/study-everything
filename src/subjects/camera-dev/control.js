import { answer, ask } from '../../story.js';
import { along, DOWN, legend, marked, mine, reveal, still, timeline, trip, UP } from './kit.js';

const LINE = mine(DOWN, 0);
const PAIR = mine(['camapp', 'service'], 0);
const TRY = [...along(DOWN, 0, '10ms로'), ...along(UP, 3.6, '실제 값', 'answer')];
// 화소 4개마다 빈칸 2개가 붙은 버퍼. reads는 앱이 한 줄로 여긴 칸들이다
const ROWS = ['가', '나', '다'];
const buffer = (reads) => ROWS.map((r, y) => ({ label: y === 2 ? '이미지 버퍼 (예)' : '', at: [0, y * 92], lines: [1, 2, 3, 4, 0, 0].map((n, x) => ({ cells: [n ? r + n : '빈칸'], ...reads(y * 6 + x) })) }));
const paint = (i, bad) => ({ then: [{ at: 0.6 + i * 0.35, state: bad ? 'bad' : 'new' }] });

export const control = {
  id: 'control',
  title: '앱 개발자: 원하는 값으로 찍기',
  summary: '능력 확인, 수동 노출, 프레임 시간, 느린 형식, 좌표, 줄 간격, 촬영 시각',
  legend,
  steps: [
    {
      kind: '개념', short: '능력 묻기', title: '할 수 있는지 먼저 묻습니다',
      body: ['노출을 직접 정하거나 가공 전 이미지를 받는 일은 모든 카메라가 하지는 못합니다. 앱은 카메라를 열기 전에 <strong>능력표</strong>(<code>CameraCharacteristics</code>)를 읽어 할 수 있는 일을 확인합니다. 기본 주제에서 카메라의 “설명서”라고 부른 것입니다.', '폰 이름으로 짐작하면 안 됩니다. 같은 폰에서도 뒤 카메라는 되고 앞 카메라는 안 될 수 있습니다. 능력이 없으면 그 기능의 <strong>버튼을 숨기는 것</strong>이 좋습니다.'],
      ...PAIR, packets: [ask('camapp', 'service', 0, '능력표?'), answer('service', 'camapp', 1.4, '능력표')],
      cards: [{ title: '능력과 하는 일', cols: ['이름', '할 수 있는 일'], lines: timeline([[['MANUAL_SENSOR', '노출 직접 조절'], 2.4], [['RAW', '가공 전 이미지'], 2.8], [['BURST_CAPTURE', '빠른 연속 촬영'], 3.2]]) }],
    },
    {
      kind: '문제', short: '무시된 값', title: '노출을 적었는데 그대로입니다',
      body: ['움직이는 아이를 또렷하게 찍으려고 노출 시간을 10ms로 적었습니다. 오류도 없이 찍혔는데 사진은 여전히 흐립니다. 결과를 보니 33ms로 찍혔습니다.', '<strong>자동 노출</strong>이 켜져 있었기 때문입니다. 자동일 때는 카메라가 밝기를 보고 값을 정하므로, 앱이 적은 값은 <strong>조용히 무시됩니다</strong>. 오류가 나지 않아 알아채기 어렵습니다. 이름으로 말하면 <code>CONTROL_AE_MODE</code>가 켜져 있는 동안 <code>SENSOR_EXPOSURE_TIME</code>은 쓰이지 않습니다.'],
      ...LINE, packets: TRY, notes: [{ on: 'hal', at: 2.3, text: '자동이 정함', tone: 'bad' }],
      cards: [{ title: '노출 시간 (예)', cols: ['', '자동 노출', '노출 시간'], lines: timeline([[['앱이 적은 것', '켬', '10ms'], 0, '', ''], [['실제로 찍은 것', '켬', '33ms'], 5.8, '무시됨', 'bad']]) }],
    },
    {
      kind: '해결', short: '자동 끄기', title: '자동을 끄고 셋을 함께 적습니다',
      body: ['먼저 자동 노출을 끕니다. 그러면 <strong>노출 시간, 감도, 프레임 시간</strong>(한 장과 다음 장 사이의 간격)을 앱이 모두 정해야 합니다. 노출 시간만 줄이면 사진이 어두워지므로, 줄인 만큼 감도를 올립니다.', '값은 능력표에 적힌 범위 안이어야 합니다. 그래도 부품이 만들 수 있는 가장 가까운 값으로 바뀔 수 있으니, 정말 쓰인 값은 <strong>결과 정보</strong>에서 확인합니다. 코드의 시간은 나노초라서 10ms를 10000000으로 적습니다.'],
      ...LINE, packets: TRY, notes: [{ on: 'hal', at: 2.3, text: '적힌 대로' }],
      code: 'r.set(CONTROL_AE_MODE,\n  CONTROL_AE_MODE_OFF)\nr.set(SENSOR_EXPOSURE_TIME, 10000000L)\nr.set(SENSOR_SENSITIVITY, 800)\nr.set(SENSOR_FRAME_DURATION, 33333333L)',
      cards: [{ title: '노출 시간 (예)', cols: ['', '자동 노출', '노출 시간'], lines: timeline([[['앱이 적은 것', '끔', '10ms'], 0, '', ''], [['실제로 찍은 것', '끔', '10ms'], 5.8, '그대로']]) }],
    },
    {
      kind: '개념', short: '프레임 시간', title: '노출보다 짧을 수 없습니다',
      body: ['<strong>프레임 시간</strong>은 한 장을 읽기 시작해서 다음 장을 읽기 시작할 때까지의 간격입니다. 33ms면 1초에 30장입니다. 노출이 끝나야 읽을 수 있으므로, 노출을 100ms로 늘리면 1초에 10장도 안 나옵니다.', '받을 이미지가 커도 느려집니다. 능력표는 크기와 형식마다 <strong>가장 짧은 프레임 시간</strong>을 알려 줍니다. 스트림이 여럿이면 그중 가장 긴 것이 전체 속도를 정합니다. 앱에서는 <code>getOutputMinFrameDuration</code>으로 묻습니다.'],
      things: {}, trays: [{ label: '1초에 나오는 장 수 (예)', at: [0, 0], lines: [30, 30, 10].map((n, i) => ({ cells: [`${n}장`], at: 0.6 + i * 1.2, state: i === 2 ? 'bad' : 'new' })) }],
      cards: [{ title: '프레임 시간을 33ms로 적으면 (예)', cols: ['노출', '실제 간격', '1초에'], lines: timeline([[['10ms', '33ms', '30장'], 0.6], [['30ms', '33ms', '30장'], 1.8], [['100ms', '100ms 넘게', '10장 아래'], 3, '느려짐', 'bad']]) }],
    },
    {
      kind: '개념', short: '느린 형식', title: 'JPEG는 한 번에 한 장만 만듭니다',
      body: ['JPEG로 압축하는 일은 미리보기와 나란히 진행됩니다. 하지만 한 번에 <strong>한 장만</strong> 할 수 있습니다. 앞의 사진이 끝나기 전에 또 부탁하면 그만큼 기다립니다.', '가끔 한 장씩 찍으면 미리보기는 그대로 매끄럽습니다. 하지만 미리보기의 모든 장을 JPEG로도 만들어 달라고 <strong>반복 요청</strong>을 보내면, JPEG를 기다리느라 1초에 나오는 장 수가 줄어듭니다. 형식마다 더 걸리는 시간은 <code>getOutputStallDuration</code>으로 알 수 있습니다.'],
      things: {}, trays: [{ label: '미리보기', at: [0, 0], lines: reveal([1, 2, 3, 4, 5], 0.4, 0.5) }, { label: 'JPEG 만드는 곳', at: [0, 210], lines: [{ cells: ['2번'], at: 0.9, state: 'checking', then: [{ at: 3.4, state: 'new' }] }] }],
      cards: [{ title: 'JPEG를 넣는 방법', cols: ['방법', '미리보기'], lines: timeline([[['가끔 한 장', '그대로'], 3.4, '매끄러움'], [['매 장마다', '느려짐'], 3.9, '밀림', 'bad']]) }],
    },
    {
      kind: '개념', short: '누른 곳', title: '화면의 점을 센서의 점으로 바꿉니다',
      body: ['화면을 눌러 초점을 맞추려면 그 자리를 HAL에 알려야 합니다. HAL은 화면의 크기를 모르므로, 앱이 <strong>센서의 좌표</strong>로 바꿔서 보냅니다. 센서에서 이미지를 만드는 칸 전체를 활성 배열이라고 부릅니다. 크기는 <code>SENSOR_INFO_ACTIVE_ARRAY_SIZE</code>에 있고, 바꾼 자리는 <code>CONTROL_AF_REGIONS</code>에 적습니다.', '순서는 비율로 바꾸기, 회전 되돌리기, 센서 크기 곱하기입니다. 앞 카메라는 좌우도 뒤집습니다. 미리보기가 잘려 보인다면 <strong>잘린 만큼도</strong> 되돌려야 엉뚱한 곳에 초점이 맞지 않습니다.'],
      ...LINE, packets: along(DOWN, 2.6, '초점 자리'), notes: [{ on: 'camapp', at: 0.2, until: 2.4, text: '좌표 바꾸기' }],
      cards: [{ title: '누른 점이 바뀌는 차례 (뒤 카메라, 예)', cols: ['단계', '누른 점'], lines: timeline([[['화면 1080×1440', '(270, 360)'], 0.2], [['비율로', '(0.25, 0.25)'], 0.8], [['90도 되돌리기', '(0.25, 0.75)'], 1.4], [['센서 4000×3000', '(1000, 2250)'], 2]]) }],
    },
    {
      kind: '문제', short: '밀리는 줄', title: '받은 이미지가 비스듬히 깨집니다',
      body: ['분석하려고 이미지를 직접 읽었더니 줄마다 조금씩 밀려 비스듬한 무늬가 됩니다. 어떤 폰에서는 멀쩡해서 더 헷갈립니다.', '버퍼의 한 줄이 이미지의 폭보다 길기 때문입니다. 하드웨어가 빨리 다루려고 줄 끝에 <strong>빈칸을 덧붙입니다</strong>. 폭이 4칸이라고 4칸씩 이어 읽으면, 둘째 줄부터 빈칸을 화소로 읽습니다.'],
      things: {}, trays: buffer((i) => (i < 12 ? paint(i, i > 3) : {})),
      cards: [{ title: '4칸씩 이어 읽은 결과', cols: ['줄', '읽은 칸'], lines: timeline([[['첫째', '가1 가2 가3 가4'], 1.7, '맞음'], [['둘째', '빈칸 빈칸 나1 나2'], 3.1, '밀림', 'bad'], [['셋째', '나3 나4 빈칸 빈칸'], 4.5, '더 밀림', 'bad']]) }],
    },
    {
      kind: '해결', short: '줄 간격', title: '줄 간격만큼 건너뛰며 읽습니다',
      body: ['버퍼는 한 줄의 시작에서 다음 줄의 시작까지 몇 바이트인지 알려 줍니다. 이것이 <strong>줄 간격</strong>(<code>rowStride</code>)입니다. 한 줄을 읽은 뒤에는 폭이 아니라 줄 간격만큼 건너뜁니다.', 'YUV 이미지에서 색을 담은 U와 V는 옆 화소까지의 간격(<code>pixelStride</code>)도 1바이트가 아닐 수 있습니다. 두 값은 폰과 크기마다 다르므로 <strong>숫자로 적어 두지 말고</strong> 이미지에 물어봅니다.'],
      things: {}, trays: buffer((i) => (i % 6 < 4 ? paint(Math.floor(i / 6) * 4 + (i % 6)) : { state: 'passed' })),
      code: 'val y = image.planes[0]\nfor (row in 0 until image.height) {\n  y.buffer.position(row * y.rowStride)\n  y.buffer.get(line, 0, image.width)\n}',
      cards: [{ title: '줄 간격만큼 건너뛴 결과', cols: ['줄', '읽은 칸'], lines: timeline([[['첫째', '가1 가2 가3 가4'], 1.7, '맞음'], [['둘째', '나1 나2 나3 나4'], 3.1, '맞음'], [['셋째', '다1 다2 다3 다4'], 4.5, '맞음']]) }],
    },
    {
      kind: '개념', short: '촬영 시각', title: '어느 시계로 잰 시각인지 봅니다',
      body: ['이미지마다 촬영 시각이 적혀 있습니다. 그런데 폰에는 시계가 둘 있습니다. 하나는 폰이 잠들면 멈추고, 하나는 <strong>잠들어도 계속 갑니다</strong>. 카메라가 어느 시계를 쓰는지는 능력표의 <code>SENSOR_INFO_TIMESTAMP_SOURCE</code>에 있습니다.', '<code>REALTIME</code>은 잠들어도 계속 가는 시계입니다. 자이로 같은 움직임 센서도 이 시계를 쓰므로 시각을 바로 견줄 수 있습니다. <code>UNKNOWN</code>은 대개 잠들면 멈추는 시계와 비슷하지만 정확하다는 보장이 없습니다. 받은 이미지를 직접 인코더에 넣는 앱은 촬영 시각을 <strong>소리의 시계에 맞춰</strong> 고쳐야 소리와 그림이 어긋나지 않습니다.'],
      things: {}, trays: [{ label: '계속 가는 시계 (예)', at: [0, 0], lines: still(100, 200, 300, 400).map((l, i) => ({ ...l, at: 0.5 + i * 0.6, state: 'new' })) }, { label: '잠들면 멈추는 시계 (예)', at: [0, 210], lines: [100, 200, 200, 300].map((n, i) => ({ cells: [n], at: 0.5 + i * 0.6, state: i === 2 ? 'passed' : 'new' })) }],
      cards: [{ title: '촬영 시각을 다른 시각과 견주기', cols: ['시계', '움직임 센서와', '소리와'], lines: marked([[['REALTIME', '바로 비교', '맞춰야 함'], 2.8, '', ''], [['UNKNOWN', '비교 어려움', '대체로 맞음'], 3.2, '', '']]) }],
    },
    {
      kind: '요약', short: '정리', title: '적은 값이 아니라 쓰인 값을 봅니다',
      body: ['<dl class="terms"><dt>능력표</dt><dd>그 카메라가 할 수 있는 일</dd><dt>수동 노출</dt><dd>자동을 끄고 세 값을 함께 적습니다</dd><dt>프레임 시간</dt><dd>노출과 이미지 크기가 정합니다</dd><dt>줄 간격</dt><dd>줄 끝의 빈칸까지 센 길이</dd></dl>', '앱이 보낸 요청은 카메라 서비스 안에서 어떻게 움직일까요? 자리를 옮겨 봅니다.'],
      ...LINE, packets: trip(DOWN, 0, '요청', '실제 값'),
    },
  ],
};
