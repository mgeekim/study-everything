import { answer, ask } from '../../story.js';
import { along, DOWN, inside, legend, marked, mine, still, timeline } from './kit.js';

const LINE = mine(DOWN, 0, 2);
const TEMPLATE = inside('카메라 서비스', ['camapp', 'scheduler', 'hal'], 1, 1, { scheduler: 'Camera3Device' });
const NAME = inside('카메라 앱', ['browser', 'ram'], 0, 1, { browser: 'CaptureRequest.Builder', ram: 'CameraMetadataNative' });

export const walkMetadata = {
  id: 'walk-metadata',
  title: '코드로 따라가기: 설정이 담기는 모양',
  summary: 'set 한 줄이 번호와 바이트가 되어 HAL에 닿을 때까지',
  legend,
  steps: [
    {
      kind: '개념', short: '요청의 속', title: '요청은 설정과 받을 곳을 따로 듭니다',
      body: ['기본 주제에서 요청은 “설정과 받을 곳을 적은 주문서”라고 했습니다. 코드도 그대로입니다. <code>CaptureRequest.Builder</code>의 <code>set</code>은 값을 <strong><code>mLogicalCameraSettings</code></strong>에, <code>addTarget</code>은 Surface를 <strong><code>mSurfaceSet</code></strong>에 넣습니다.', '설정을 담는 상자의 이름은 <code>CameraMetadataNative</code>입니다. 능력표(<code>CameraCharacteristics</code>)와 결과(<code>CaptureResult</code>)도 속에는 <strong>같은 상자</strong>를 씁니다. 그래서 이 상자 하나만 알면 카메라에서 오가는 값을 모두 읽을 수 있습니다.'],
      ...NAME, packets: [ask('browser', 'ram', 0.4, 'AE 모드')], notes: [{ on: 'ram', at: 1.5, text: '담김' }],
      cards: [{ title: 'CaptureRequest의 칸', cols: ['넣는 함수', '담기는 곳'], lines: timeline([[['set', 'mLogicalCameraSettings'], 1.4], [['addTarget', 'mSurfaceSet'], 2.2], [['setTag', 'mUserTag'], 3]]) }],
    },
    {
      kind: '개념', short: '복사해서 만들기', title: 'build는 그때의 모습을 복사합니다',
      body: ['<code>build()</code>의 코드는 한 줄입니다. 지금까지 모은 것을 <strong>통째로 복사</strong>해 새 <code>CaptureRequest</code>를 돌려줍니다. 사진을 찍듯이 그 순간의 모습을 남기는 것입니다.', '그래서 <code>build()</code>를 부른 뒤에 <code>builder.set</code>을 해도, 이미 만든 요청은 <strong>바뀌지 않습니다</strong>. “설정을 바꿨는데 화면이 그대로”라면 새로 <code>build()</code>해서 <code>setRepeatingRequest</code>에 다시 넣었는지부터 봅니다. 반대로 빌더는 몇 번이고 다시 써도 됩니다.'],
      things: {}, trays: [{ label: 'Builder의 플래시', at: [0, 0], lines: [{ cells: ['끔'], then: [{ at: 2.4, cells: ['켬'], state: 'new' }] }] }, { label: '만든 요청의 플래시', at: [0, -280], lines: [{ cells: ['끔'], at: 1.2, state: 'new', then: [{ at: 2.4, state: '', note: '그대로' }] }] }],
      code: 'CaptureRequest build() {\n  // 복사해서 새로 만든다\n  return new CaptureRequest(mRequest);\n}',
    },
    {
      kind: '개념', short: '템플릿', title: '기본값은 HAL이 정하고 서비스가 외웁니다',
      body: ['<code>createCaptureRequest(TEMPLATE_PREVIEW)</code>는 빈 주문서가 아니라 <strong>기본값이 채워진</strong> 주문서를 돌려줍니다. 앱의 부름은 <code>Camera3Device::createDefaultRequest</code>까지 가고, HAL의 <code>constructDefaultRequestSettings</code>가 용도에 맞는 값을 채웁니다.', '한 번 받은 값은 <strong><code>mRequestTemplateCache</code></strong>에 외워 둡니다. 두 번째부터는 HAL에 묻지 않고 바로 돌려줍니다. 외우기 전에 <code>overrideDefaultRequestKeys</code>가 줌 배율처럼 HAL이 빠뜨릴 수 있는 칸을 채웁니다.'],
      ...TEMPLATE, packets: [ask('camapp', 'scheduler', 0, '미리보기'), ask('scheduler', 'hal', 1.2, '기본값'), answer('hal', 'scheduler', 2.5, '설정'), answer('scheduler', 'camapp', 3.8, '설정'), ask('camapp', 'scheduler', 5.4, '미리보기'), answer('scheduler', 'camapp', 6.7, '설정')],
      cards: [{ title: 'mRequestTemplateCache', cols: ['용도', '외운 값'], lines: [{ cells: ['PREVIEW', '없음'], then: [{ at: 3.5, cells: ['PREVIEW', '있음'], state: 'new' }, { at: 6.4, cells: ['PREVIEW', '있음'], state: 'checking', note: '다시 씀' }] }, { cells: ['STILL_CAPTURE', '없음'] }] }],
    },
    {
      kind: '개념', short: '이름이 번호로', title: '설정의 이름은 번호로 바뀝니다',
      body: ['<code>CONTROL_AE_MODE</code>의 진짜 이름은 <code>"android.control.aeMode"</code>라는 글자입니다. 글자는 매번 비교하기 느리므로, <code>CameraMetadataNative.setBase</code>가 처음 한 번만 <code>nativeGetTagFromKeyLocal</code>로 <strong>번호(태그)</strong>를 찾고 <code>cacheTag</code>로 외웁니다.', '다음에는 <strong>마샬러</strong>(<code>Marshaler</code>)가 자바의 값을 바이트로 바꿉니다. 끝으로 <code>writeValues</code>가 C++ 쪽 메모리에 적습니다. 자바에는 값이 남지 않고 <strong>그 메모리의 주소</strong>(<code>mMetadataPtr</code>)만 있습니다.'],
      ...NAME, packets: [ask('browser', 'ram', 0.2, '값 1')],
      cards: [{ title: 'setBase', cols: ['하는 일', '부르는 것'], lines: timeline([[['번호 찾기', 'nativeGetTagFromKeyLocal'], 1.2], [['외우기', 'cacheTag'], 1.8], [['바이트로', 'marshaler.marshal'], 2.4], [['적기', 'writeValues'], 3]]) }],
    },
    {
      kind: '개념', short: '한 덩어리', title: '설정 전체가 이어진 메모리입니다',
      body: ['C++ 쪽의 진짜 모양은 <strong><code>camera_metadata</code></strong>라는 구조체입니다. 맨 앞에 개수를 적은 머리가 있고, 그 뒤에 <strong>목차</strong>와 <strong>값</strong>이 이어집니다. 목차 한 줄은 16바이트이고 번호, 종류, 개수를 적습니다.', '값이 4바이트 이하이면 목차 줄 안에 바로 적고, 더 크면 값 칸에 적은 뒤 <strong>몇 번째 바이트인지</strong>(<code>offset</code>)만 남깁니다. 책의 목차와 쪽 번호 같습니다. 주소가 아니라 거리로 적었으므로, 덩어리째 복사해 다른 프로세스로 보내도 그대로 읽힙니다.'],
      things: {}, trays: [{ label: 'camera_metadata', at: [0, 0], stack: true, lines: ['값', '목차', '머리'].map((n, i) => ({ cells: [n], at: 0.4 + i * 0.7, state: 'new' })) }],
      cards: [{ title: '목차 두 줄 (예)', cols: ['설정', '크기', '적는 곳'], lines: timeline([[['aeMode', '1바이트', '목차 안'], 2.6], [['exposureTime', '8바이트', 'offset 0'], 3.4]]) }],
    },
    {
      kind: '개념', short: '빨리 찾기', title: 'HAL에 주기 전에 줄을 세웁니다',
      body: ['값을 찾는 함수는 <code>find_camera_metadata_entry</code>입니다. 목차가 번호 순서로 정리돼 있으면 가운데부터 반씩 줄여 가며 찾고(<code>bsearch</code>), 아니면 처음부터 하나씩 봅니다. 정리됐는지는 <strong><code>FLAG_SORTED</code></strong>라는 표시로 압니다.', '새 설정을 하나 더하면 맨 뒤에 붙으므로 이 표시가 꺼집니다. 그래서 요청 스레드는 HAL에 보내기 직전에 <strong><code>sort()</code></strong>를 부릅니다. HAL은 한 장마다 설정을 수십 번 찾으므로, 보내는 쪽이 한 번 정리해 두는 편이 이득입니다.'],
      things: {}, trays: [{ label: '목차 (번호는 예)', at: [0, 0], lines: [[['30'], ['10']], [['10'], ['20']], [['20'], ['30']]].map(([a, b]) => ({ cells: a, then: [{ at: 2, cells: b, state: 'new' }] })) }],
      cards: [{ title: '1,000칸에서 찾기 (예)', cols: ['목차', '가장 많이 볼 때'], lines: marked([[['정리 안 됨', '1,000번'], 0.8, '느림', 'lost'], [['FLAG_SORTED', '10번'], 2.6, '빠름']]) }],
    },
    {
      kind: '개념', short: '제조사 설정', title: '번호가 크면 제조사가 더한 설정입니다',
      body: ['번호의 앞 절반은 <code>control</code>이나 <code>sensor</code> 같은 묶음의 번호입니다. 이 묶음 번호가 <strong><code>VENDOR_SECTION</code></strong> 이상이면 안드로이드가 아니라 제조사가 정한 <strong>벤더 태그</strong>입니다. AOSP의 표에는 이름이 없으므로 따로 배워야 합니다.', '그래서 앱은 카메라 서비스에 연결하자마자 <code>setupGlobalVendorTagDescriptor</code>로 이름표를 받아 둡니다. 카메라 서비스는 그 이름표를 HAL의 <code>getVendorTags</code>에서 받았습니다. 폰마다 다르므로 앱은 <code>getAvailableCaptureRequestKeys</code>에 <strong>있는지 먼저</strong> 확인하고 씁니다.'],
      ...LINE, packets: [ask('service', 'hal', 0, '이름표'), answer('hal', 'service', 1.3, '이름표'), ask('camapp', 'service', 2.8, '이름표'), answer('service', 'camapp', 4.1, '이름표')],
      cards: [{ title: '이름을 아는 곳 (예)', cols: ['설정', '이름이 적힌 곳'], lines: [...still(['android.control.aeMode', 'AOSP의 표']), ...timeline([[['com.example.night', '받은 이름표'], 5.1]])] }],
    },
    {
      kind: '개념', short: '경계 넘기', title: '같은 덩어리가 두 번 옮겨집니다',
      body: ['앱에서 카메라 서비스로 갈 때는 <code>nativeWriteToParcel</code>이 덩어리를 바인더의 짐(<strong><code>Parcel</code></strong>)에 넣습니다. 바인더에 실을 수 있는 짐은 한 프로세스에 1MB쯤이라, 설정이 크면 자리를 많이 차지합니다.', '카메라 서비스에서 HAL로 갈 때는 되도록 <strong>FMQ</strong>라는 공유 메모리 줄에 씁니다. HAL은 받은 바이트를 그대로 <code>camera_metadata</code>로 봅니다. 옮기는 방법만 다르고 <strong>내용의 모양은 처음부터 끝까지 같습니다</strong>. 그래서 중간에 번역하는 코드가 없습니다.'],
      ...LINE, packets: along(DOWN, 0, '설정'),
      cards: [{ title: '구간마다 다른 짐칸', cols: ['구간', '옮기는 방법'], lines: timeline([[['앱 안', 'CameraMetadataNative'], 0], [['앱 → 서비스', 'Parcel (바인더)'], 1], [['서비스 → HAL', 'FMQ (공유 메모리)'], 2.2]]) }],
    },
    {
      kind: '개념', short: '없는 값', title: '적지 않은 설정은 null입니다',
      body: ['읽을 때는 <code>getBase</code>가 거꾸로 갑니다. 번호로 바이트를 찾고 마샬러가 자바 값으로 되돌립니다. 목차에 그 번호가 없으면 오류가 아니라 <strong><code>null</code></strong>을 돌려줍니다. “0”이나 “꺼짐”이 아니라 <strong>“HAL이 말하지 않았다”</strong>는 뜻입니다.', '결과가 조각으로 나뉘어 올 때(<code>onCaptureProgressed</code>)는 아직 안 온 칸도 <code>null</code>입니다. 코틀린에서 <code>result.get(...)!!</code>처럼 쓰면 어떤 폰에서만 앱이 죽습니다. 값이 없을 때 할 일을 늘 함께 적습니다.'],
      ...inside('카메라 앱', ['browser', 'ram'], 0, 1, { browser: 'CaptureResult', ram: 'CameraMetadataNative' }), packets: [ask('browser', 'ram', 0, 'AF 상태'), answer('ram', 'browser', 1.3, 'null')],
      code: 'val af = result.get(\n  CaptureResult.CONTROL_AF_STATE)\nif (af == null) {\n  return // 아직 모름\n}',
    },
    {
      kind: '요약', short: '정리', title: '이름은 번호로, 값은 바이트로 갑니다',
      body: ['<dl class="terms"><dt>CameraMetadataNative</dt><dd>설정, 결과, 능력표를 담는 상자</dd><dt>태그</dt><dd>설정의 이름을 대신하는 번호</dd><dt>camera_metadata</dt><dd>목차와 값이 이어진 한 덩어리</dd><dt>벤더 태그</dt><dd>제조사가 더한 설정</dd></dl>', '설정은 복사해서 보내도 되지만 이미지는 너무 큽니다. 다음은 이미지를 복사하지 않고 돌려쓰는 <strong><code>BufferQueue</code></strong>의 코드를 봅니다.'],
      ...LINE, packets: along(DOWN, 0, '설정'),
    },
  ],
};
