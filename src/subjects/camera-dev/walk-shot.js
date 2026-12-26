import { answer, ask } from '../../story.js';
import { along, handles, image, inside, legend, marked, mine, still, timeline } from './kit.js';

const BUFFERS = { ...handles, ask: '요청' };
const CHAIN = { ...inside('HAL', ['service', 'controller', 'sensor'], 1, 1, { controller: 'RealtimeZslRequestProcessor' }), legend: BUFFERS };
const SNAP = { ...inside('HAL', ['service', 'controller', 'ram'], 1, 2, { controller: 'SnapshotRequestProcessor', ram: 'ZslBufferManager' }), legend: BUFFERS };
const PAIR = mine(['service', 'hal'], 0, 1);

export const walkShot = {
  id: 'walk-shot',
  title: '코드로 따라가기: 사진과 여러 카메라',
  summary: '누르기 전의 이미지를 꺼내는 코드와 카메라를 고르는 코드',
  legend,
  steps: [
    {
      kind: '개념', short: '두 갈래 길', title: '요청을 보고 어느 길로 갈지 고릅니다',
      body: ['기본 주제에서 “찍기 전의 이미지를 꺼내 쓴다”고 한 <strong>ZSL</strong>을 구글 HAL의 코드로 봅니다. 맡는 클래스는 <code>ZslSnapshotCaptureSession</code>입니다. 능력표에 소프트웨어 잡음 제거를 켠 폰에서만 쓰는 길이고, HAL마다 방법은 다릅니다.', '요청이 오면 <strong><code>IsSwDenoiseSnapshotCompatible</code></strong>이 설정을 봅니다. 용도가 <code>STILL_CAPTURE</code>(사진)이고 잡음 제거와 윤곽이 <code>HIGH_QUALITY</code>인 것처럼 조건이 모두 맞으면 저장해 둔 이미지를 쓰는 길로, 아니면 센서에서 새로 받는 길로 보냅니다.'],
      ...mine(['service', 'hal'], 1), packets: [ask('service', 'hal', 0, '미리보기'), ask('service', 'hal', 2, '사진')],
      cards: [{ title: 'ZslSnapshotCaptureSession', cols: ['요청', '가는 곳'], lines: timeline([[['미리보기', 'RealtimeZslRequestProcessor'], 1], [['사진', 'SnapshotRequestProcessor'], 3]]) }],
    },
    {
      kind: '개념', short: '몰래 한 장 더', title: '미리보기마다 큰 이미지도 받아 둡니다',
      body: ['<strong><code>RealtimeZslRequestProcessor</code></strong>는 미리보기 요청에 받을 곳을 <strong>하나 더</strong> 붙입니다. 앱이 부탁하지 않은, HAL 안에서만 쓰는 YUV 버퍼입니다. <code>GetStreamBuffer</code>로 빈 버퍼를 얻어 <code>output_buffers</code> 끝에 넣습니다.', '센서는 한 번만 읽으므로 앱의 미리보기가 느려지지는 않습니다. 대신 <strong>메모리와 전력</strong>을 더 씁니다. 큰 이미지를 매 장 저장하기 때문입니다. 이 버퍼를 돌려쓰는 것이 <code>ZslBufferManager</code>이고, 이름표는 <code>InternalStreamManager</code>가 관리합니다.'],
      ...CHAIN, packets: [ask('service', 'controller', 0, '요청'), ask('controller', 'sensor', 2.8, '요청')], notes: [{ on: 'controller', at: 1.2, until: 2.7, text: '하나 더함' }],
      cards: [{ title: '요청의 output_buffers', cols: ['받을 곳', '누가 넣었나'], lines: [...still(['미리보기', '앱']), ...timeline([[['YUV (큰 이미지)', 'HAL'], 2.4]])] }],
    },
    {
      kind: '개념', short: '짝 맞추기', title: '이미지와 정보가 다 와야 완성입니다',
      body: ['결과가 돌아오면 <code>RealtimeZslResultProcessor</code>가 몰래 넣은 버퍼를 <strong>빼내어</strong> 보관합니다. 앱에 보낼 결과에는 남기지 않습니다. 이미지는 <code>ReturnFilledBuffer</code>로, 촬영 정보는 <code>ReturnMetadata</code>로 따로 들어옵니다.', '둘은 오는 때가 다르므로, 먼저 온 것은 <code>partially_filled_zsl_buffers_</code>에 장 번호로 적어 둡니다. 짝이 맞으면 <strong><code>filled_zsl_buffers_</code></strong>로 옮깁니다. 나중에 사진을 만들 때 그 장의 노출과 색 정보가 꼭 필요하므로, <strong>이미지만으로는 쓸 수 없습니다</strong>.'],
      things: {}, trays: [{ label: '120번 장', at: [0, 0], lines: [{ cells: ['이미지'], at: 0.8, state: 'checking', then: [{ at: 2.8, state: 'new' }] }, { cells: ['정보'], at: 2.4, state: 'checking', then: [{ at: 2.8, state: 'new' }] }] }],
      cards: [{ title: '120번 장이 있는 곳', cols: ['때', '목록'], lines: timeline([[['이미지 옴', 'partially_filled'], 0.8, '짝 없음', 'checking'], [['정보 옴', 'filled'], 2.8, '완성']]) }],
    },
    {
      kind: '개념', short: '골라서 꺼내기', title: '가장 최근의 완성된 세 장을 꺼냅니다',
      body: ['사진 요청은 <strong><code>SnapshotRequestProcessor</code></strong>로 옵니다. <code>GetMostRecentStreamBuffer</code>로 완성된 것 중 가장 최근의 것을 <code>kZslBufferSize</code>(3)장까지 꺼내, 요청의 <strong>입력</strong>(<code>input_buffers</code>)에 넣습니다. 센서를 새로 찍지 않으므로 누른 순간보다 앞선 이미지입니다.', '아무거나 꺼내지는 않습니다. <strong>1초보다 오래된 것</strong>은 버립니다(<code>kMaxBufferTimestampDiff</code>). 또 자동 플래시 모드인데 보관한 장 가운데 플래시가 터진 것이 있으면 한 장도 주지 않습니다. 밝기가 섞인 이미지들로 사진을 만들 수 없기 때문입니다.'],
      ...SNAP, packets: [ask('service', 'controller', 0, '사진'), ask('controller', 'ram', 1.3, '세 장'), image('ram', 'controller', 3, '세 장')],
      cards: [{ title: 'filled_zsl_buffers_ (예)', cols: ['장', '찍은 때'], lines: marked([[['80번', '1.4초 전'], 2.5, '오래됨', 'passed'], [['118번', '0.10초 전'], 2.7, '꺼냄'], [['119번', '0.07초 전'], 2.7, '꺼냄'], [['120번', '0.03초 전'], 2.7, '꺼냄']]) }],
    },
    {
      kind: '개념', short: '없으면 새로', title: '못 꺼내면 새로 찍습니다',
      body: ['꺼낼 것이 없으면 <code>SnapshotRequestProcessor</code>는 오류를 돌려줍니다. 그러면 <code>ZslSnapshotCaptureSession::ProcessRequest</code>가 같은 요청을 <strong><code>RealtimeZslRequestProcessor</code></strong>로 다시 보냅니다. 앱에는 실패로 보이지 않고, 조금 늦은 평범한 사진이 됩니다.', '앱은 <code>CONTROL_ENABLE_ZSL</code>로 “앞선 이미지를 써도 된다”고 <strong>허락</strong>할 뿐입니다. 정말 썼는지는 HAL이 정합니다. 결과의 <code>SENSOR_TIMESTAMP</code>가 누른 시각보다 앞서면 저장해 둔 것을 쓴 것입니다.'],
      ...mine(['service', 'hal', 'sensor'], 1), packets: [ask('service', 'hal', 0, '사진'), ask('hal', 'sensor', 2.6, '새로'), answer('hal', 'service', 5, '사진')], notes: [{ on: 'hal', at: 1.1, until: 2.5, text: '꺼낼 것 없음' }],
      cards: [{ title: '사진 한 장이 가는 길', cols: ['차례', '클래스', '답'], lines: timeline([[['1', 'SnapshotRequest…', '없음'], 1.4, '', 'lost'], [['2', 'RealtimeZsl…', '찍음'], 2.6]]) }],
    },
    {
      kind: '개념', short: '묶인 카메라', title: '묶음인지는 능력표의 두 칸으로 압니다',
      body: ['이제 카메라가 여러 개일 때입니다. <code>queryPhysicalCameraIds</code>는 능력표에 <code>LOGICAL_MULTI_CAMERA</code>가 있는지 보고, 있으면 <code>LOGICAL_MULTI_CAMERA_PHYSICAL_IDS</code>에서 <strong>속에 든 카메라들의 번호</strong>를 읽습니다. 앱의 <code>getPhysicalCameraIds</code>가 돌려주는 값입니다.', '속에 든 카메라가 <code>getCameraIdList</code>에 없을 수도 있습니다. 이런 것을 <strong>숨은 물리 카메라</strong>라고 하고, <code>isHiddenPhysicalCamera</code>가 가려냅니다. 능력표는 볼 수 있지만 <strong>혼자서는 열 수 없고</strong>, 묶음을 연 뒤에만 쓸 수 있습니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '능력표'), answer('hal', 'service', 1.4, '능력표')],
      cards: [{ title: '뒤 카메라 0번 (예)', cols: ['번호', '무엇', '혼자 열기'], lines: timeline([[['0', '묶음'], 2.6, '됨'], [['2', '광각'], 3.2, '안 됨', 'passed'], [['3', '망원'], 3.8, '안 됨', 'passed']]).map((l) => ({ ...l, cells: [...l.cells, l.note], note: '' })) }],
    },
    {
      kind: '개념', short: '줌이 고른다', title: '줌 배율로 어느 카메라인지 정합니다',
      body: ['묶음을 쓰는 앱은 줌만 바꿉니다. 카메라를 고르는 것은 HAL입니다. 예제 HAL의 <strong><code>UpdateRequestForDynamicStreams</code></strong>는 요청의 <code>CONTROL_ZOOM_RATIO</code>를 읽고, 배율의 범위를 적은 표에서 맞는 카메라를 찾아 <code>current_physical_camera_</code>에 적습니다.', '이 장을 어느 카메라가 찍었는지는 결과의 <strong><code>ACTIVE_PHYSICAL_ID</code></strong>로 알립니다. 진짜 HAL은 배율만 보지 않습니다. 어둡거나 너무 가까우면 3배에서도 밝은 기본 카메라를 확대해 씁니다. 그래서 앱은 배율로 짐작하지 말고 <strong>결과를 봅니다</strong>.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '1배'), answer('hal', 'service', 1.4, '2번'), ask('service', 'hal', 3, '3배'), answer('hal', 'service', 4.4, '3번')],
      cards: [{ title: '배율의 범위 (예)', cols: ['배율', '카메라'], lines: marked([[['0.5~2.9', '2번 광각'], 1, '1배', 'new'], [['3.0~10', '3번 망원'], 4, '3배', 'new']]) }],
    },
    {
      kind: '개념', short: '따로 받기', title: '두 카메라에 다른 설정을 줍니다',
      body: ['앱이 <code>OutputConfiguration.setPhysicalCameraId</code>로 받을 곳마다 카메라를 정하면, 두 카메라의 이미지를 <strong>나란히</strong> 받습니다. 설정도 다르게 줄 수 있습니다. <code>setPhysicalCameraKey</code>는 값을 <code>mPhysicalCameraSettings</code>에 카메라 번호별로 넣습니다.', '요청 하나에 설정 상자가 여러 개 들어가는 셈입니다. HAL은 이것을 <code>physical_camera_settings</code>로 받습니다. 예제 HAL의 <strong><code>InitializeLogicalSettings</code></strong>는 이 장에서 이미지를 받을 카메라에만 센서 설정을 만들어 줍니다. 필요 없는 센서까지 돌리지 않으려는 것입니다.'],
      ...PAIR, legend: BUFFERS, packets: [ask('service', 'hal', 0, '요청'), image('hal', 'service', 2.4, '광각'), image('hal', 'service', 3.8, '망원')],
      cards: [{ title: '요청 하나의 설정 상자 (예)', cols: ['상자', '노출'], lines: [...still(['함께 쓰는 설정', '20ms']), ...timeline([[['2번 광각', '20ms'], 1], [['3번 망원', '10ms'], 1.4]])] }],
    },
    {
      kind: '개념', short: '앞뒤를 함께', title: '함께 열 수 있는 짝을 물어봅니다',
      body: ['앞과 뒤 카메라를 동시에 여는 것은 묶음과 다른 이야기입니다. 카메라를 <strong>따로 두 개</strong> 엽니다. ISP와 메모리를 나눠 써야 하므로 되는 짝이 정해져 있습니다. HAL이 알려 준 짝을 앱은 <code>getConcurrentCameraIds</code>로 받습니다.', '크기도 줄여야 할 수 있으므로, 열기 전에 <strong><code>isConcurrentSessionConfigurationSupported</code></strong>에 두 카메라의 세션을 함께 넣어 물어봅니다. 카메라 서비스는 이 질문을 <code>CameraProviderManager</code>를 거쳐 HAL에 전합니다. 짝에 없는 카메라를 열면 먼저 연 쪽이 끊길 수 있습니다.'],
      ...mine(['camapp', 'service', 'hal'], 0, 1), packets: [...along(['camapp', 'service', 'hal'], 0, '될까요'), answer('hal', 'service', 2.6, '됨'), answer('service', 'camapp', 3.8, '됨')],
      cards: [{ title: '함께 여는 짝 (예)', cols: ['짝', '답'], lines: marked([[['뒤 0번 + 앞 1번', '있음'], 4.8, '됨'], [['뒤 0번 + 뒤 4번', '없음'], 4.8, '안 됨', 'lost']]) }],
    },
    {
      kind: '요약', short: '정리', title: '고르는 일은 HAL이, 확인은 앱이 합니다',
      body: ['<dl class="terms"><dt>ZslBufferManager</dt><dd>찍기 전의 이미지를 보관합니다</dd><dt>SnapshotRequestProcessor</dt><dd>보관한 이미지로 사진을 만듭니다</dd><dt>ACTIVE_PHYSICAL_ID</dt><dd>이 장을 찍은 카메라의 번호</dd><dt>getConcurrentCameraIds</dt><dd>함께 열 수 있는 카메라의 짝</dd></dl>', '이제 가장 아래만 남았습니다. 마지막 레슨에서는 센서를 켜고 값을 쓰는 <strong>리눅스 드라이버</strong>를 읽습니다.'],
      ...mine(['camapp', 'service', 'hal'], 1, 2), packets: along(['camapp', 'service', 'hal'], 0, '사진'),
    },
  ],
};
