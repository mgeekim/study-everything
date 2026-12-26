import { answer, ask } from '../../story.js';
import { image, legend, marked, process, row, still, timeline } from './kit.js';

const BOOT = [['커널', '장치 트리를 읽음'], ['드라이버', '센서를 확인'], ['init', 'HAL 서비스를 켬'], ['HAL', '자기를 등록'], ['서비스', '목록을 만듦'], ['앱', '카메라를 고름']];
const boot = (at, each) => BOOT.map(([a, b], i) => ({ cells: [`${i + 1}. ${a}`, b], at: at + i * each, state: 'new' }));

export const bringup = {
  id: 'bringup',
  title: '시스템에 등록되기까지',
  summary: '장치 트리에서 앱의 카메라 목록까지, 켜질 때 일어나는 일',
  legend: { ...legend, write: '정보' },
  steps: [
    {
      kind: '개념', short: '켜지는 순서', title: '부품을 단다고 목록에 뜨지는 않습니다',
      body: ['센서를 기판에 달아도 안드로이드는 그것이 무엇인지 모릅니다. 폰이 켜질 때 <strong>아래층부터 하나씩</strong> 바로 위층에 부품을 알려 줘야 합니다.', '커널이 부품을 알고, HAL이 켜져 자기를 등록하고, 서비스가 목록을 만든 뒤에야 앱에 카메라가 보입니다.'],
      things: {}, trays: [{ label: '켜지는 순서', at: [0, 0], lines: BOOT.map((_, i) => ({ cells: [i + 1], at: 0.4 + i * 0.5, state: 'new' })) }],
      cards: [{ title: '전원에서 목록까지', cols: ['차례', '하는 일'], lines: boot(0.4, 0.5) }],
    },
    {
      kind: '개념', short: '장치 트리', title: '어떤 부품이 어디 있는지 적어 둡니다',
      body: ['<strong>장치 트리</strong>(device tree)는 기판의 설계를 글로 적은 파일입니다. 어떤 센서가 어느 선의 몇 번 주소에 있고, 어떤 전원과 신호를 쓰는지 적습니다.', '드라이버 코드에 이런 정보를 넣지 않으므로, 기판이 달라져도 <strong>이 파일만 바꿔</strong> 같은 드라이버를 다시 쓸 수 있습니다.'],
      ...row('file', 'driver'), labels: { file: '장치 트리' }, packets: [image('file', 'driver', 0.3, '부품 정보')],
      code: 'camera@10 {\n  compatible = "vendor,sensor";\n  reg = <0x10>;     /* I2C 주소 */\n  clocks = <&cam_clk>;\n  reset-gpios = <&gpio 21 1>;\n};',
      cards: [{ title: '적혀 있는 것', cols: ['항목', '뜻'], lines: still(['compatible', '어떤 부품인가'], ['reg', '몇 번 주소인가'], ['clocks, gpios', '어떤 신호를 쓰나']) }],
    },
    {
      kind: '개념', short: '드라이버 짝짓기', title: '이름이 맞는 드라이버가 나섭니다',
      body: ['드라이버는 자기가 다룰 수 있는 부품의 이름을 갖고 있습니다. 커널은 장치 트리에 적힌 부품 이름(<code>compatible</code>)과 견주어, <strong>짝이 맞는 드라이버</strong>의 <code>probe</code>를 부릅니다. <code>probe</code>는 부품이 정말 있는지 살펴보고 준비하는 함수입니다.', '드라이버는 전원을 넣고 센서의 번호를 읽어 진짜 그 부품인지 확인합니다. 확인되면 커널에 “쓸 준비가 됐다”고 등록합니다.'],
      ...row('driver', 'sensor'), packets: [ask('driver', 'sensor', 1.4, '번호?'), answer('sensor', 'driver', 2.6, '번호')], notes: [{ on: 'driver', at: 0.4, until: 1.4, text: '이름이 같음' }, { on: 'driver', at: 3.6, text: '등록' }],
      cards: [{ title: 'probe가 하는 일', lines: timeline([['장치 트리의 정보 읽기', 0.4], ['전원과 클럭 켜기', 1.2], ['센서 번호 확인', 3.6, '맞음'], ['커널에 등록', 4]]) }],
    },
    {
      kind: '개념', short: '장치 파일', title: '커널은 부품을 파일로 보여 줍니다',
      body: ['리눅스에서는 부품도 파일처럼 엽니다. V4L2를 쓰는 카메라는 <code>/dev/video0</code>, <code>/dev/v4l-subdev0</code> 같은 <strong>장치 파일</strong>로 나타납니다.', '센서, 센서의 이미지를 받는 회로(수신부), ISP가 어떻게 이어지는지는 그 연결을 적은 지도인 <strong>미디어 그래프</strong>로 알 수 있습니다. HAL은 이 파일들을 열어 설정하고 이미지를 받습니다. 이름과 구성은 칩마다 다릅니다.'],
      ...row('hal', 'file', 'driver'), labels: { file: '/dev/video0' }, packets: [ask('hal', 'file', 0, '열기'), ask('file', 'driver', 1.1, '열기'), ask('hal', 'file', 2.6, '설정'), ask('file', 'driver', 3.7, '설정')],
      cards: [{ title: '장치 파일의 예', cols: ['파일', '가리키는 것'], lines: still(['/dev/media0', '미디어 그래프'], ['/dev/v4l-subdev0', '센서 같은 부품'], ['/dev/video0', '이미지가 나오는 곳']) }],
    },
    {
      kind: '개념', short: 'HAL 켜기', title: 'init이 HAL 서비스를 켭니다',
      body: ['<strong>init</strong>은 안드로이드에서 가장 먼저 실행되는 프로세스입니다. <code>.rc</code> 파일에 적힌 대로, 화면 뒤에서 계속 도는 프로그램들을 켭니다. 이런 프로그램도 서비스라고 부릅니다.', '여기에 실행 파일의 위치와, 어떤 계정과 권한으로 켤지를 적습니다. HAL은 <strong>필요한 권한만</strong> 가진 별도의 프로세스로 시작합니다. 죽으면 init이 다시 켭니다.'],
      ...row('init', 'hal'), packets: [ask('init', 'hal', 0.3, '실행')],
      code: 'service vendor.camera-provider \\\n    /vendor/bin/hw/camera-provider\n  class hal\n  user cameraserver\n  group camera',
      cards: [{ title: '켜진 뒤', lines: timeline([['카메라 HAL 프로세스', 1.3, '실행 중'], ['장치 파일 확인', 1.8], ['카메라 목록 준비', 2.3]]) }],
    },
    {
      kind: '개념', short: 'HAL 등록', title: '무엇을 제공하는지 신고합니다',
      body: ['제조사 쪽은 자기가 제공하는 HAL과 버전을 <strong>매니페스트</strong>에 적습니다. 안드로이드 쪽은 필요한 것을 적어 두고, 둘이 맞는지 견줍니다. 이 틀이 <strong>VINTF</strong>입니다.', '덕분에 안드로이드만 새 버전으로 바꿔도 되는지 미리 알 수 있습니다. 켜진 HAL은 이름으로 서비스를 찾아 주는 <strong>서비스 관리자</strong>에 자기를 등록합니다. 서비스 관리자는 매니페스트에 적힌 이름인지 확인하고 받아 줍니다.'],
      ...row('hal', 'registry', 'file'), labels: { file: '매니페스트' }, packets: [ask('hal', 'registry', 0.3, '이름 등록'), ask('registry', 'file', 1.5, '적힌 이름?'), answer('file', 'registry', 2.7, '있음'), answer('registry', 'hal', 3.9, '등록됨')],
      code: '<hal format="aidl">\n  <name>\n    android.hardware.camera.provider\n  </name>\n  <version>3</version>\n  <fqname>\n    ICameraProvider/internal/0\n  </fqname>\n</hal>',
    },
    {
      kind: '개념', short: 'SELinux', title: '누가 무엇을 열 수 있는지 정합니다',
      body: ['안드로이드는 파일 권한과 별도로 <strong>SELinux</strong> 규칙을 둡니다. 프로세스와 파일마다 이름표를 붙이고, “이 이름표는 저 이름표를 열 수 있다”고 <strong>허락된 것만</strong> 통과시킵니다.', '카메라 HAL은 카메라 장치 파일을 열 수 있지만 일반 앱은 열 수 없습니다. 앱이 서비스를 건너뛰고 센서에 닿지 못하는 이유 중 하나입니다.'],
      things: { hal: [-290, 0], camapp: [0, -290], driver: [-290, -290] }, links: [['hal', 'driver'], ['camapp', 'driver']], packets: [ask('hal', 'driver', 0, '열기'), { ...ask('camapp', 'driver', 1.4, '열기'), stop: 0.5 }],
      notes: [{ on: 'camapp', at: 1.9, text: '거절', tone: 'bad' }],
      cards: [{ title: '장치 파일 열기', cols: ['프로세스', '규칙'], lines: marked([[['카메라 HAL', '허락됨'], 1, '통과'], [['일반 앱', '허락 없음'], 1.9, '거절', 'bad']]) }],
    },
    {
      kind: '개념', short: '목록에 오르기', title: '서비스가 찾아내 목록에 올립니다',
      body: ['카메라 서비스는 등록된 <code>ICameraProvider</code>를 찾아 어떤 카메라가 있는지 묻고, 답으로 온 카메라 ID와 설명서를 기억해 둡니다. 나중에 등록되는 것도 알림을 받아 더합니다.', '이제 앱의 <code>cameraIdList</code>에 새 카메라가 보입니다. USB 카메라처럼 <strong>꽂고 뺄 수 있는</strong> 카메라도 같은 방식으로 나타났다 사라질 수 있습니다.'],
      ...row('camapp', 'service', 'hal'), zones: [process('cameraserver', 1), process('HAL 프로세스', 2)], packets: [ask('service', 'hal', 0, '어떤 카메라가 있나요?'), answer('hal', 'service', 1.2, 'ID, 설명서'), ask('camapp', 'service', 2.6, '어떤 카메라가 있나요?'), answer('service', 'camapp', 3.8, '0번, 1번')],
      cards: [{ title: '카메라 목록', cols: ['ID', '방향'], lines: timeline([[['0', '후면'], 2.2], [['1', '전면'], 2.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '아래에서 위로 이어지는 소개',
      body: ['<dl class="terms"><dt>장치 트리</dt><dd>기판에 어떤 부품이 있는지 적습니다</dd><dt>드라이버</dt><dd>부품을 확인하고 장치 파일로 보여 줍니다</dd><dt>init과 매니페스트</dt><dd>HAL을 켜고, 무엇을 제공하는지 알립니다</dd><dt>SELinux</dt><dd>허락된 프로세스만 장치를 열게 합니다</dd><dt>서비스</dt><dd>HAL을 찾아 앱에 목록으로 보여 줍니다</dd></dl>', '카메라가 준비됐습니다. 그런데 노출과 초점은 누가 정할까요? 다음 레슨의 3A가 답입니다.'],
      ...row('camapp', 'service', 'hal', 'driver'), packets: [answer('driver', 'hal', 1, '장치'), answer('hal', 'service', 2.1, '등록'), answer('service', 'camapp', 3.2, '목록')].map((p) => ({ ...p, kind: 'write' })),
    },
  ],
};
