import { answer, ask } from '../../story.js';
import { along, DOWN, inside, legend, mine, timeline, UP } from './kit.js';

const START = inside('카메라 서비스', ['registry', 'gateway'], 1, 1, { gateway: 'CameraService' });
const FIND = inside('카메라 서비스', ['controller', 'registry'], 0, 0, { controller: 'CameraProviderManager' });
const HELLO = inside('카메라 서비스', ['gateway', 'scheduler', 'hal'], 0, 1, { gateway: 'CameraProviderManager', scheduler: 'AidlProviderInfo' });
const TELL = inside('카메라 서비스', ['camapp', 'gateway', 'controller'], 1, 2, { gateway: 'CameraService', controller: 'CameraProviderManager' });
const PAIR = mine(['camapp', 'service'], 0, 1);

export const walkBoot = {
  id: 'walk-boot',
  title: '코드로 따라가기: 등록과 복구',
  summary: 'cameraserver가 켜지고 HAL을 찾고, 죽었다가 살아날 때까지',
  legend,
  steps: [
    {
      kind: '개념', short: '프로세스 시작', title: 'main이 하는 일은 이름 올리기입니다',
      body: ['기본 주제의 “부품이 등록되기까지”를 코드로 다시 봅니다. 폰이 켜지면 init이 <code>cameraserver.rc</code>를 읽고 <code>/system/bin/cameraserver</code>를 실행합니다. <code>user cameraserver</code> 줄은 이 프로세스가 관리자(root)가 아니라 <strong>전용 사용자</strong>로 돈다는 뜻입니다.', '<code>main</code>에서 가장 중요한 줄은 <strong><code>CameraService::instantiate()</code></strong>입니다. 카메라 서비스 객체를 만들고, 서비스 관리자에 <code>media.camera</code>라는 이름으로 올립니다. 그다음에는 스레드를 준비하고 부탁이 오기를 기다립니다.'],
      ...START, packets: [ask('gateway', 'registry', 1, '등록')], notes: [{ on: 'gateway', at: 0.1, until: 0.9, text: '객체 만듦' }, { on: 'gateway', at: 2.3, text: '기다림' }],
      code: 'int main(int argc, char** argv) {\n  CameraService::instantiate();\n  ProcessState::self()\n    ->startThreadPool();\n  IPCThreadState::self()\n    ->joinThreadPool();',
    },
    {
      kind: '개념', short: 'HAL 찾기', title: '있어야 할 HAL의 명단부터 봅니다',
      body: ['객체가 만들어지면 <code>CameraService::onFirstRef</code>가 저절로 불리고, <strong><code>enumerateProviders</code></strong>로 이어집니다. 여기서 생긴 <code>CameraProviderManager</code>가 서비스 관리자에 <code>getDeclaredInstances</code>로 “이 폰에 있다고 <strong>적혀 있는</strong> 카메라 HAL”을 묻습니다.', '아직 안 켜진 HAL도 있으므로 이름마다 <code>registerForNotifications</code>로 알림을 맡겨 둡니다. 늦게 켜진 HAL은 <strong><code>onServiceRegistration</code></strong>으로 알게 되고, <code>enumerateProviders</code>를 다시 돌립니다.'],
      ...FIND, packets: [ask('controller', 'registry', 0, '명단'), answer('registry', 'controller', 1.3, '이름'), ask('controller', 'registry', 2.6, '알림 부탁'), answer('registry', 'controller', 5, '올라옴')],
      cards: [{ title: 'HAL을 만나는 차례', cols: ['하는 일', '함수'], lines: timeline([[['명단 묻기', 'getDeclaredInstances'], 0], [['알림 맡기기', 'registerForNotifications'], 2.6], [['늦은 등록', 'onServiceRegistration'], 6]]) }],
    },
    {
      kind: '개념', short: '첫 인사', title: 'HAL과 네 가지를 주고받습니다',
      body: ['HAL 하나마다 <strong><code>AidlProviderInfo</code></strong> 객체가 하나 생깁니다. <code>initializeAidlProvider</code>는 먼저 <code>setCallback</code>으로 HAL이 소식을 알릴 곳을 건넵니다. 다음에는 <code>AIBinder_linkToDeath</code>로 <strong>HAL이 죽으면 알려 달라고</strong> 바인더에 맡깁니다.', '이어서 <code>getVendorTags</code>로 제조사가 더한 설정의 이름표를, <code>getCameraIdList</code>로 카메라 목록을 받습니다. 순서에 이유가 있습니다. 카메라의 능력표에 제조사 설정이 들어 있을 수 있어서, 그 <strong>이름표를 먼저</strong> 알아야 합니다.'],
      ...HELLO, packets: [ask('gateway', 'scheduler', 0, '새 HAL'), ask('scheduler', 'hal', 1.3, '알릴 곳'), ask('scheduler', 'hal', 2.7, '목록'), answer('hal', 'scheduler', 4.1, '카메라')],
      cards: [{ title: 'initializeAidlProvider', cols: ['차례', '부르는 것'], lines: timeline([[['1', 'setCallback'], 1.3], [['2', 'AIBinder_linkToDeath'], 1.9], [['3', 'getVendorTags'], 2.5], [['4', 'getCameraIdList'], 2.7]]) }],
    },
    {
      kind: '개념', short: '능력표 보관', title: '능력표는 한 번 받아 보관합니다',
      body: ['카메라마다 <strong><code>AidlDeviceInfo3</code></strong> 객체가 생기고, 만들어질 때 HAL의 <code>getCameraCharacteristics</code>를 부릅니다. 받은 능력표는 모양이 맞는지 검사해 <code>mCameraCharacteristics</code>에 둡니다. 이 덕분에 앱이 능력표를 물을 때마다 HAL까지 갈 필요가 없습니다.', '그대로 두지는 않습니다. HAL이 적지 않은 칸을 <strong>카메라 서비스가 채웁니다</strong>. <code>deriveHeicTags</code>는 HEIC 사진의 크기를, <code>overrideZoomRatioTags</code>는 줌 범위를 적습니다. 앱이 보는 능력표가 HAL이 준 것과 다를 때는 <code>AidlDeviceInfo3</code>의 생성자(객체를 만들 때 불리는 함수)부터 읽습니다.'],
      ...HELLO, packets: [ask('scheduler', 'hal', 0, '능력표'), answer('hal', 'scheduler', 1.4, '능력표')], notes: [{ on: 'scheduler', at: 2.5, text: '칸 채우기' }],
      cards: [{ title: 'AidlDeviceInfo3 생성자', cols: ['하는 일', '부르는 것'], lines: timeline([[['받기', 'getCameraCharacteristics'], 0], [['HEIC 크기', 'deriveHeicTags'], 2.7], [['줌 범위', 'overrideZoomRatioTags'], 3.4], [['묶인 카메라', 'queryPhysicalCameraIds'], 4.1]]) }],
    },
    {
      kind: '개념', short: '앱에게 알리기', title: '상태를 적고 듣는 앱에 알립니다',
      body: ['카메라 목록이 나오면 카메라마다 <strong><code>CameraService::onDeviceStatusChanged</code></strong>에 <code>PRESENT</code>(있음)를 넣어 부릅니다. 처음 보는 카메라면 <code>addStates</code>로 상태를 적을 칸을 만들고, <code>updateStatus</code>가 듣고 있는 앱들에 알립니다.', '앱 안에서 듣는 것은 <code>CameraManager</code> 속의 <strong><code>CameraManagerGlobal</code></strong>입니다. 앱 프로세스에 하나만 있고, <code>addListener</code>를 부를 때 지금 상태를 한꺼번에 받습니다. 그 뒤에는 바뀔 때마다 소식을 받아 <code>onCameraAvailable</code>을 불러 줍니다.'],
      ...TELL, packets: [ask('camapp', 'gateway', 0, '듣기'), answer('gateway', 'camapp', 1.3, '지금 상태'), ask('controller', 'gateway', 3.7, '있음'), ask('gateway', 'camapp', 5, '있음')],
      cards: [{ title: '앱이 아는 카메라 (예)', cols: ['카메라', '상태'], lines: timeline([[['0번', 'PRESENT'], 2.3], [['1번', 'PRESENT'], 6]]) }],
    },
    {
      kind: '문제', short: 'HAL이 죽음', title: 'HAL이 죽으면 카메라가 사라집니다',
      body: ['HAL 프로세스가 갑자기 끝나면, 아까 맡겨 둔 대로 <strong><code>AidlProviderInfo::binderDied</code></strong>가 불립니다. 곧바로 <code>CameraProviderManager::removeProvider</code>가 그 HAL을 목록에서 빼고, 거기 있던 카메라마다 <code>NOT_PRESENT</code>(없음)를 알립니다.', '<code>CameraService</code>는 그 카메라를 쓰던 앱을 <code>removeClientsLocked</code>로 찾고, <code>disconnectClients</code>로 끊습니다. 앱에는 <code>ERROR_CAMERA_DISCONNECTED</code>가 가고, 앱 코드에서는 <strong><code>onDisconnected</code></strong>가 불립니다.'],
      ...inside('카메라 서비스', ['camapp', 'gateway', 'hal'], 1, 1, { gateway: 'CameraService' }), off: { hal: 0.8 }, packets: [ask('gateway', 'camapp', 2.4, '끊김')], notes: [{ on: 'hal', at: 0.8, text: '죽음' }, { on: 'gateway', at: 1.4, until: 2.3, text: '알아챔' }],
      cards: [{ title: '끊기는 차례', cols: ['차례', '함수'], lines: timeline([[['1', 'binderDied'], 1.2], [['2', 'removeProvider'], 1.6], [['3', 'onDeviceStatusChanged'], 2], [['4', 'disconnectClients'], 2.4], [['5', 'onDisconnected'], 3.4]]) }],
    },
    {
      kind: '해결', short: '다시 찾기', title: '다시 켜지면 같은 길로 들어옵니다',
      body: ['init은 HAL이 끝난 것을 알고 다시 실행합니다. HAL이 서비스 관리자에 이름을 올리면, 처음에 맡겨 둔 알림이 와서 <code>onServiceRegistration</code>이 불립니다. 그다음은 <strong>처음 켜질 때와 똑같은 길</strong>입니다. 복구만을 위한 코드가 따로 없어 빠뜨릴 일이 적습니다.', '카메라가 다시 <code>PRESENT</code>가 되면 앱의 <code>onCameraAvailable</code>이 불립니다. 하지만 끊긴 카메라가 <strong>저절로 다시 열리지는 않습니다</strong>. 쥐고 있던 <code>CameraDevice</code>를 닫고 <code>openCamera</code>를 새로 부르는 일은 앱의 몫입니다.'],
      ...inside('카메라 서비스', ['camapp', 'gateway', 'hal'], 1, 1, { gateway: 'CameraService' }), off: { hal: [0, 1.2] }, packets: [ask('gateway', 'hal', 1.6, '인사'), answer('hal', 'gateway', 2.9, '카메라'), ask('gateway', 'camapp', 4.2, '있음'), ask('camapp', 'gateway', 5.5, '다시 열기')], notes: [{ on: 'hal', at: 1.2, until: 2.6, text: '다시 켜짐' }],
      cards: [{ title: '되살아나는 차례', cols: ['차례', '함수'], lines: timeline([[['1', 'onServiceRegistration'], 1.4], [['2', 'initializeAidlProvider'], 1.6], [['3', 'onDeviceStatusChanged'], 4], [['4', 'onCameraAvailable'], 5.2], [['5', 'openCamera'], 5.5]]) }],
    },
    {
      kind: '개념', short: '서비스가 죽음', title: '카메라 서비스가 죽어도 앱은 삽니다',
      body: ['앱은 카메라 서비스가 죽는 것도 지켜봅니다. <code>connectCameraServiceLocked</code>가 처음 연결할 때 <code>linkToDeath</code>를 걸어 두기 때문입니다. 죽으면 <strong><code>CameraManagerGlobal.binderDied</code></strong>가 불려 <code>mCameraService</code>를 비우고, 모든 카메라를 “없음”으로 알립니다.', '그리고 <code>scheduleCameraServiceReconnectionLocked</code>로 조금 뒤 다시 연결해 봅니다. init이 되살리면 상태를 처음부터 다시 받습니다. 앱은 “HAL이 죽음”과 <strong>나눠서 처리하지 않아도</strong> 됩니다. 둘 다 닫고 다시 엽니다.'],
      ...PAIR, off: { service: [0.8, 3] }, packets: [ask('camapp', 'service', 3.6, '연결'), answer('service', 'camapp', 4.9, '지금 상태')], notes: [{ on: 'service', at: 0.8, until: 2.9, text: '죽음' }, { on: 'camapp', at: 1.3, until: 2.9, text: '없음 표시' }],
      cards: [{ title: 'mCameraService', cols: ['때', '값'], lines: timeline([[['연결됨', 'ICameraService'], 0], [['binderDied', 'null'], 1.3], [['다시 연결', 'ICameraService'], 4.6]]) }],
    },
    {
      kind: '개념', short: '속을 보는 명령', title: 'dumpsys는 dump 함수를 부릅니다',
      body: ['<code>adb shell dumpsys media.camera</code>를 치면 이름으로 카메라 서비스를 찾아 <strong><code>CameraService::dump</code></strong>를 부릅니다. 화면에 나온 글은 모두 이 함수가 적은 것이니, 뜻을 모르는 줄은 그 글자를 소스에서 찾으면 됩니다.', '첫 줄에 <code>CameraService may be deadlocked</code>가 보이면 잠금을 쥐어 보는 <code>tryLock</code>이 실패했다는 뜻입니다. 누군가 <strong>잠금을 오래 쥐고</strong> 있습니다. 값의 변화를 계속 보고 싶으면 <code>cmd media.camera watch start -m 3a</code>를 씁니다. 이 명령은 <code>shellCommand</code>를 거쳐 <code>handleWatchCommand</code>가 받습니다.'],
      ...mine(['browser', 'service'], 1), labels: { browser: 'adb shell' }, packets: [ask('browser', 'service', 0, 'dump'), answer('service', 'browser', 2, '상태')],
      cards: [{ title: '나온 글과 뜻', cols: ['나온 글', '뜻'], lines: timeline([[['Active Camera Clients', '지금 쓰는 앱'], 3], [['Camera device 0', '스트림과 요청'], 3.6], [['Vendor tags', '제조사 설정'], 4.2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '맡겨 둔 알림 덕분에 다시 이어집니다',
      body: ['<dl class="terms"><dt>enumerateProviders</dt><dd>HAL을 찾고 카메라 목록을 만듭니다</dd><dt>AidlProviderInfo</dt><dd>HAL 하나를 맡는 객체</dd><dt>onDeviceStatusChanged</dt><dd>있음과 없음을 적고 앱에 알립니다</dd><dt>binderDied</dt><dd>상대 프로세스가 죽으면 불립니다</dd></dl>', '능력표가 앱까지 왔습니다. 다음은 능력표와 요청에 담긴 <strong>설정 하나</strong>가 메모리에 어떤 모양으로 있는지 봅니다.'],
      ...mine(DOWN, 1), packets: along(UP, 0, '있음'),
    },
  ],
};
