import { answer, ask } from '../../story.js';
import { frames as flow, handles, image, legend, PREVIEW, row, still, timeline } from './kit.js';

// SurfaceView는 바로, TextureView는 앱이 한 번 더 그려서 화면에 닿는다
const VIEWS = { things: { camapp: [0, 0], service: [0, -290], screen: [-290, -290] }, links: [['camapp', 'service'], ['service', 'screen'], ['screen', 'camapp']] };
const frames = [1, 2, 3, 4, 5, 6];
// 도착한 이미지 가운데 세 장마다 한 장만 분석한다
const third = (i) => ({ at: 0.4 + i * 0.5, then: [i % 3 === 0 ? { at: 0.6 + i * 0.5, state: 'new', note: '분석' } : { at: 0.9 + i * 0.5, state: 'passed', note: '건너뜀' }] });

export const preview = {
  id: 'preview',
  title: '화면에 맞추기',
  summary: 'CameraX의 쓰임새, 회전과 비율, 이미지 분석, 손떨림 보정',
  legend,
  steps: [
    {
      kind: '개념', short: '네 가지 쓰임새', title: 'CameraX에는 쓰임새만 알려 줍니다',
      body: ['Camera2에서는 앱이 Surface와 요청을 하나하나 준비합니다. CameraX에는 무엇에 쓸지, 곧 <strong>쓰임새</strong>(use case)만 알려 줍니다. 쓰임새는 보여 주기, 찍기, 분석하기, 녹화하기 네 가지입니다.', '필요한 것을 골라 묶으면 CameraX가 알맞은 크기와 스트림을 정하고, 앞 레슨의 열기와 세션 만들기를 대신합니다.'],
      ...row('camapp', 'registry', 'fwk'), labels: { registry: 'CameraX' }, packets: [ask('camapp', 'registry', 0, '쓰임새'), ask('registry', 'fwk', 1.2, '열기, 세션'), answer('fwk', 'registry', 2.6, '준비됨'), answer('registry', 'camapp', 3.8, '준비됨')],
      code: 'provider.bindToLifecycle(\n  owner, cameraSelector,\n  preview, imageCapture, imageAnalysis\n)',
      cards: [{ title: 'CameraX의 쓰임새', cols: ['이름', '하는 일'], lines: timeline([[['Preview', '화면에 보여 주기'], 0.4], [['ImageCapture', '사진 찍기'], 0.8], [['ImageAnalysis', '이미지를 코드로 읽기'], 1.2], [['VideoCapture', '녹화하기'], 1.6]]) }],
    },
    {
      kind: '개념', short: '생명주기', title: '화면이 살아 있는 동안만 켭니다',
      body: ['<code>bindToLifecycle</code>은 카메라를 화면의 <strong>생명주기</strong>에 묶습니다. 화면이 보이면 열고, 가려지면 닫습니다.', 'Camera2로 만든다면 이 일을 직접 해야 합니다. 어느 쪽이든 원칙은 같습니다. <strong>보이지 않으면 쓰지 않습니다</strong>.'],
      ...row('camapp', 'service'), packets: [ask('camapp', 'service', 0.4, '열기'), ask('camapp', 'service', 2.6, '닫기'), ask('camapp', 'service', 4.6, '열기')],
      cards: [{ title: '화면과 카메라', cols: ['화면', '카메라'], lines: timeline([[['보임', '켜짐'], 1.4], [['다른 앱으로 이동', '꺼짐'], 3.6, '', 'passed'], [['다시 보임', '켜짐'], 5.6]]) }],
    },
    {
      kind: '개념', short: '누운 센서', title: '센서는 옆으로 누워 있습니다',
      body: ['센서는 가로로 긴 모양입니다. 폰에서는 센서의 긴 쪽을 폰의 긴 쪽에 맞추려고 <strong>90도 돌려</strong> 답니다.', '그래서 센서가 내보낸 이미지를 그대로 그리면 옆으로 누워 보입니다. 몇 도 돌아가 있는지는 설명서의 <code>SENSOR_ORIENTATION</code>에 적혀 있습니다. 그림에서는 센서와 화면 사이의 층을 뺐습니다.'],
      ...row('sensor', 'screen'), packets: [0.2, 1, 1.8, 2.6].map((t) => image('sensor', 'screen', t, t < 0.5 ? '누운 이미지' : '')),
      notes: [{ on: 'screen', at: 1.2, until: 2.3, text: '옆으로 누움', tone: 'bad' }, { on: 'screen', at: 2.4, text: '90도 돌려서 그림' }],
      cards: [{ title: 'SENSOR_ORIENTATION', cols: ['기기', '흔한 값'], lines: still(['폰의 후면', '90도'], ['폰의 전면', '270도'], ['노트북', '0도 또는 180도']) }],
    },
    {
      kind: '개념', short: '회전 계산', title: '센서의 각도에서 화면의 각도를 뺍니다',
      body: ['폰을 돌리면 화면의 방향도 달라집니다. 이미지를 얼마나 돌릴지는 <strong>센서가 달린 각도</strong>와 <strong>지금 화면의 각도</strong>로 정해집니다. 후면 카메라라면 앞의 각도에서 뒤의 각도를 뺀 만큼 돌립니다. 센서가 90도이고 화면이 0도라면 90도입니다.', '전면 카메라는 마주 보고 있어 도는 방향이 반대입니다. 미리보기는 거울처럼 좌우도 뒤집어 보여 줍니다. CameraX에는 화면의 각도만 알려 주면 됩니다.'],
      ...row('sensor', 'screen'), packets: [0.2, 1.4, 2.6].map((t) => image('sensor', 'screen', t)),
      code: '// 후면 카메라\nval rotation =\n  (sensor - display + 360) % 360',
      cards: [{ title: '센서가 90도인 후면 카메라', cols: ['화면', '돌릴 각도'], lines: timeline([[['0도 (세로)', '90도'], 1.2], [['90도 (가로)', '0도'], 2.4], [['270도 (반대 가로)', '180도'], 3.6]]) }],
    },
    {
      kind: '개념', short: '비율', title: '센서와 화면은 비율이 다릅니다',
      body: ['센서는 4:3이 많고, 폰 화면은 20:9처럼 훨씬 깁니다. 억지로 늘리면 얼굴이 길쭉해집니다.', '비율은 지키면서 <strong>남는 곳을 비우거나</strong>(FIT), <strong>넘치는 곳을 자릅니다</strong>(FILL). 잘라서 보여 준다면 화면에 보이는 것보다 넓게 찍힐 수 있습니다. 보이는 만큼만 저장하려면 자를 영역도 함께 정합니다.'],
      ...PREVIEW, packets: flow(0, 3, 0.7, '4:3'),
      cards: [{ title: '화면에 맞추는 방법', cols: ['방법', '얻는 것', '잃는 것'], lines: timeline([[['늘리기', '꽉 참', '모양이 일그러짐'], 2.2, '', 'bad'], [['FIT', '전체가 보임', '빈 띠'], 2.8], [['FILL', '꽉 참', '가장자리 잘림'], 3.4]]) }],
    },
    {
      kind: '개념', short: '보여 주는 통로', title: '화면에 그리는 통로는 두 가지입니다',
      body: ['<strong>SurfaceView</strong>는 앱의 화면과 따로 있는 전용 판에 이미지를 받습니다. 시스템이 이미지를 바로 겹쳐 보여 줘 빠르고 전기를 덜 씁니다.', '<strong>TextureView</strong>는 앱의 화면 안에 그림처럼 그려집니다. 투명하게 하거나 자유롭게 움직이기 쉽지만 한 번 더 그려야 합니다. CameraX의 <code>PreviewView</code>는 상황에 맞게 골라 줍니다.'],
      ...VIEWS, legend: handles, packets: [...[0, 0.8, 1.6, 2.4].map((t) => image('service', 'screen', t, t ? '' : '바로')), ...[0.4, 2].flatMap((t) => [image('service', 'camapp', t, t < 1 ? '앱을 거쳐' : ''), image('camapp', 'screen', t + 1.2, t < 1 ? '다시 그림' : '')])],
      cards: [{ title: '비교', cols: ['', 'SurfaceView', 'TextureView'], lines: still(['그리는 곳', '따로 있는 판', '앱의 화면 안'], ['전기', '적게', '더 많이'], ['효과 주기', '제한적', '자유로움']) }],
    },
    {
      kind: '개념', short: '이미지 분석', title: '분석은 최신 한 장만 봅니다',
      body: ['QR 코드를 읽거나 얼굴을 찾으려면 이미지를 코드로 받아 분석합니다. 한 장을 분석하는 동안에도 새 이미지는 계속 옵니다.', '모두 줄 세우면 점점 옛날 장면을 보게 됩니다. 그래서 CameraX는 기본으로 <strong>가장 새 것 하나만</strong> 남기고 나머지는 건너뜁니다(<code>KEEP_ONLY_LATEST</code>).'],
      things: {}, trays: [{ label: '도착한 이미지', at: [0, 0], lines: frames.map((n, i) => ({ cells: [n], ...third(i) })) }],
      cards: [{ title: '한 장 분석하는 동안 세 장이 올 때', lines: frames.map((n, i) => ({ text: `${n}번 이미지`, ...third(i) })) }],
    },
    {
      kind: '개념', short: '손떨림 보정', title: '렌즈로 막거나, 이미지로 맞춥니다',
      body: ['<strong>광학식</strong>(OIS)은 손이 떨리는 반대쪽으로 렌즈나 센서를 움직입니다. 빛을 받는 동안 막아 주어 어두운 사진에 좋습니다.', '<strong>전자식</strong>(EIS)은 움직임 센서로 흔들림을 재고, 이미지의 가장자리를 잘라 내면서 자르는 위치를 흔들린 만큼 옮깁니다. 잘라 낸 만큼 <strong>화면이 조금 좁아지고</strong>, 주로 동영상에 씁니다. 폰은 둘을 함께 쓰기도 합니다.'],
      things: { hal: [0, 0], sensor: [0, -290], isp: [-290, 0] }, links: [['hal', 'sensor'], ['hal', 'isp']], packets: [ask('hal', 'sensor', 0, '렌즈 이동'), ask('hal', 'isp', 1.6, '자를 위치')],
      cards: [{ title: '두 가지 보정', cols: ['', 'OIS', 'EIS'], lines: still(['움직이는 것', '렌즈, 센서', '자르는 위치'], ['좋은 곳', '어두운 사진', '동영상'], ['대가', '부품이 필요', '화각이 좁아짐']) }],
    },
    {
      kind: '요약', short: '정리', title: '바르게, 부드럽게 보여 주기',
      body: ['<dl class="terms"><dt>CameraX</dt><dd>생명주기까지 맡아 줍니다</dd><dt>회전</dt><dd>센서의 각도와 화면의 각도로 정합니다</dd><dt>비율</dt><dd>늘리지 말고 비우거나 자릅니다</dd><dt>분석</dt><dd>밀리지 않게 최신 한 장만 봅니다</dd><dt>손떨림 보정</dt><dd>렌즈로 막거나 이미지로 맞춥니다</dd></dl>', '다음에는 카메라 서비스로 내려갑니다.'],
      ...PREVIEW, packets: [...flow(0, 4, 0.6, '화면용'), ...flow(0.9, 2, 1.2, '분석용', 'camapp')],
    },
  ],
};
