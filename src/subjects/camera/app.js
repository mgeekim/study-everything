import { answer, ask } from '../../story.js';
import { fork, frames, legend, marked, press, PREVIEW, row, still, timeline } from './kit.js';

const TOP = row('camapp', 'fwk', 'service');

export const app = {
  id: 'app',
  title: '앱에서 카메라 쓰기',
  summary: 'CameraX와 Camera2, 권한, 열기, 세션, 반복 요청',
  legend,
  steps: [
    {
      kind: '개념', short: '두 가지 API', title: 'CameraX로 시작하고, 필요하면 Camera2로',
      body: ['<strong>Camera2</strong>는 프레임워크가 주는 기본 API입니다. 세밀하게 조절할 수 있지만 직접 챙길 것이 많습니다.', '<strong>CameraX</strong>는 Camera2 위에 만든 라이브러리입니다. 열고 닫기와 기기별 차이를 맡아 주므로 새 앱에는 CameraX가 권장됩니다. 한 장 한 장 노출을 바꾸는 것처럼 세밀하게 다뤄야 하면 Camera2를 고릅니다.', '이 주제는 속을 보는 것이 목적이라, 이 레슨에서는 Camera2로 설명합니다. CameraX를 쓰는 법은 다음 레슨에서 봅니다.'],
      ...row('camapp', 'registry', 'fwk'), labels: { registry: 'CameraX' }, packets: [ask('camapp', 'registry', 0, '미리보기 켜기'), ask('registry', 'fwk', 1.2, '세부 설정')],
      cards: [{ title: '비교', cols: ['', 'CameraX', 'Camera2'], lines: still(['열고 닫기', '맡아 줌', '직접'], ['기기별 차이', '많이 줄여 줌', '직접'], ['세부 조절', '일부', '모두']) }],
    },
    {
      kind: '개념', short: '권한', title: '먼저 사용자에게 허락을 받습니다',
      body: ['카메라는 민감한 권한입니다. 앱의 설정 파일(<code>AndroidManifest.xml</code>)에 적는 것만으로는 부족하고, 실행 중에 <strong>사용자가 허용</strong>해야 합니다.', '허락 없이 열면 <strong>카메라 서비스</strong>가 거절하고, 앱에는 예외(오류)가 돌아옵니다. 사용자가 거절해도 나머지 기능은 쓸 수 있게 만드는 것이 좋습니다.'],
      ...TOP, packets: [ask('camapp', 'fwk', 0, '열기'), ask('fwk', 'service', 1.1, '열기'), answer('service', 'fwk', 2.3, '권한 없음'), answer('fwk', 'camapp', 3.4, '예외')],
      notes: [{ on: 'service', at: 2.2, text: '거절', tone: 'bad' }],
      code: '<uses-permission android:name=\n  "android.permission.CAMERA" />',
      cards: [{ title: '두 번의 확인', lines: [{ text: '설정 파일에 적기', state: 'new', note: '했음' }, { text: '사용자의 허용', then: [{ at: 2.2, state: 'bad', note: '아직' }] }] }],
    },
    {
      kind: '개념', short: '고르기', title: '카메라 목록에서 하나를 고릅니다',
      body: ['<code>CameraManager</code>가 카메라 ID 목록을 줍니다. ID마다 <code>CameraCharacteristics</code>라는 <strong>설명서</strong>가 있습니다. 방향, 지원 크기, 플래시 여부가 적혀 있습니다.', '“0번은 후면”이라고 가정하지 말고 설명서를 읽어 고르세요. 폰마다 가진 것이 다릅니다.'],
      ...TOP, packets: [ask('camapp', 'fwk', 0, '어떤 카메라가 있나요?'), ask('fwk', 'service', 1.1, '어떤 카메라가 있나요?'), answer('service', 'fwk', 2.3, '0번, 1번'), answer('fwk', 'camapp', 3.4, '0번, 1번')],
      code: 'for (id in manager.cameraIdList) {\n  val info = manager\n    .getCameraCharacteristics(id)\n  val facing = info[LENS_FACING]\n}',
      cards: [{ title: '어떤 폰의 예', cols: ['ID', '방향', '플래시'], lines: timeline([[['0', '후면', '있음'], 4.4, '선택'], [['1', '전면', '없음'], 4.6, '', '']]) }],
    },
    {
      kind: '개념', short: '열기', title: '여는 데는 시간이 걸립니다',
      body: ['<code>openCamera</code>는 카메라가 열리기를 기다리지 않고 바로 끝나고, 준비가 되면 <code>onOpened</code>로 알려 줍니다. 이런 방식을 <strong>비동기</strong>라고 합니다.', '기다리는 동안 화면이 멈추지 않습니다. 대신 카메라가 필요한 일은 <strong>알림을 받은 뒤</strong>에 시작해야 합니다.', '이 레슨의 그림에서는 카메라 서비스가 다시 HAL에 부탁하는 과정을 뺐습니다. 뒤의 레슨에서 이어 봅니다.'],
      ...TOP, packets: [ask('camapp', 'fwk', 0, 'openCamera'), ask('fwk', 'service', 1.1, '열기'), answer('service', 'fwk', 3.6, '준비됨'), answer('fwk', 'camapp', 4.7, 'onOpened')],
      notes: [{ on: 'service', at: 2.1, until: 3.6, text: '카메라 준비 중' }],
      code: 'manager.openCamera(id, executor,\n  object : StateCallback() {\n    override fun onOpened(c: …)\n    override fun onDisconnected(c: …)\n    override fun onError(c: …, e: Int)\n  })',
    },
    {
      kind: '개념', short: '세션', title: '이미지를 받을 곳을 미리 정합니다',
      body: ['이미지가 도착할 곳을 <code>Surface</code>라고 합니다. 화면에 보여 줄 Surface, 앱이 사진을 꺼내 볼 Surface(<code>ImageReader</code>)처럼 쓰임마다 하나씩 준비합니다.', '받을 곳의 목록을 알려 주고 카메라가 준비를 마친 상태가 <strong>캡처 세션</strong>입니다. 준비가 끝나면 <code>onConfigured</code>로 알려 줍니다. 만든 뒤에는 목록을 마음대로 늘리거나 줄일 수 없어, 바꾸려면 보통 세션을 새로 만듭니다. 시간이 드는 일이니 <strong>쓸 것을 처음에 모두</strong> 넣습니다.'],
      ...TOP, packets: [ask('camapp', 'fwk', 0, 'Surface 2개'), ask('fwk', 'service', 1.1, 'Surface 2개'), answer('service', 'fwk', 3, '준비됨'), answer('fwk', 'camapp', 4.1, 'onConfigured')],
      code: 'device.createCaptureSession(\n  SessionConfiguration(\n    SESSION_REGULAR,\n    listOf(previewOut, jpegOut),\n    executor, callback))',
      cards: [{ title: '세션에 넣은 받을 곳', cols: ['쓰임', '받는 곳'], lines: marked([[['미리보기', 'SurfaceView'], 3, '준비됨'], [['사진', 'ImageReader'], 3.2, '준비됨']]) }],
    },
    {
      kind: '개념', short: '반복 요청', title: '미리보기는 요청의 반복입니다',
      body: ['<code>setRepeatingRequest</code>는 같은 요청을 <strong>계속 되풀이</strong>하라는 뜻입니다. 앱은 한 번만 부탁하고, <strong>카메라 서비스</strong>가 한 장 찍을 때마다 HAL에 다시 보냅니다. 이렇게 찍힌 이미지가 이어지면 움직이는 미리보기가 됩니다.', '사진을 찍을 때는 <code>capture</code>로 요청을 <strong>한 번만</strong> 끼워 넣습니다. 미리보기 반복을 멈출 필요가 없습니다.'],
      ...row('camapp', 'service', 'hal'), packets: [ask('camapp', 'service', 0, '반복'), ...[1.1, 1.9, 2.7, 4.3, 5.1].map((t) => ask('service', 'hal', t, '반복')), ask('camapp', 'service', 2.4, '사진 1장'), ask('service', 'hal', 3.5, '사진')],
      code: 'session.setRepeatingRequest(\n  previewRequest, callback, handler)\n\n// 셔터를 눌렀을 때\nsession.capture(\n  photoRequest, callback, handler)',
    },
    {
      kind: '문제', short: '닫지 않으면', title: '화면을 떠나면 카메라를 돌려줍니다',
      body: ['카메라는 여러 앱이 나눠 쓰는 <strong>하나뿐인 자원</strong>입니다. 앱이 닫지 않으면 배터리를 쓰고, 다른 앱이 쓰는 데 방해가 됩니다.', '반대로 더 중요한 앱(그림에서는 통화 앱)이 카메라를 가져가면, 쓰고 있던 앱에 <code>onDisconnected</code>가 옵니다. 이때도 <code>close()</code>를 부르고, 화면으로 돌아오면 다시 엽니다. CameraX는 이 일을 대신해 줍니다.'],
      ...fork('service', 'camapp', 'phone'), packets: [ask('phone', 'service', 0.6, '열기'), answer('service', 'camapp', 1.9, 'onDisconnected'), answer('service', 'phone', 3, 'onOpened')], off: { camapp: 2.9 },
      code: 'override fun onDisconnected(\n  camera: CameraDevice\n) {\n  camera.close()\n}',
      cards: [{ title: '0번 카메라의 주인', cols: ['앱', '상태'], lines: [{ cells: ['카메라 앱', '사용 중'], then: [{ at: 1.9, state: 'bad', note: '끊김', cells: ['카메라 앱', '닫음'] }] }, { cells: ['통화 앱', '기다림'], then: [{ at: 4, state: 'new', note: '열림', cells: ['통화 앱', '사용 중'] }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '앱이 밟는 순서',
      body: ['<dl class="terms"><dt>고르기</dt><dd>권한을 받고, 설명서를 읽어 카메라를 고릅니다</dd><dt>열기</dt><dd>onOpened를 기다립니다</dd><dt>세션</dt><dd>이미지를 받을 Surface를 모두 정합니다</dd><dt>요청</dt><dd>미리보기는 반복하고, 사진은 한 번 보냅니다</dd><dt>닫기</dt><dd>화면을 떠나면 돌려줍니다</dd></dl>', '다음에는 이미지를 화면에 바르게 보여 줍니다.'],
      ...PREVIEW,
      packets: [...press(0, '반복 요청'), ...frames(2.3, 4, 0.6, '번호표')],
    },
  ],
};
