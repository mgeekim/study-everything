import { answer, ask } from '../../story.js';
import { fork, legend, marked, process, row, timeline } from './kit.js';

const MID = { ...row('fwk', 'service', 'hal'), zones: [process('앱 프로세스', 0), process('cameraserver', 1), process('HAL 프로세스', 2)] };

export const service = {
  id: 'service',
  title: 'Camera2 API와 서비스',
  summary: 'Binder로 건너가, 검사하고, 누가 쓸지 정합니다',
  legend,
  steps: [
    {
      kind: '개념', short: '카메라 서비스', title: '모든 앱의 부탁을 받는 한 곳입니다',
      body: ['<strong>카메라 서비스</strong>는 폰의 카메라를 도맡아 관리하는 프로그램입니다. 폰이 켜질 때 함께 시작되고, <code>cameraserver</code>라는 프로세스에서 돕니다.', 'Camera2 API와 카메라 서비스는 모두 카메라 프레임워크에 속합니다. Camera2 API는 호출한 앱의 프로세스 안에서 돌고, 카메라 서비스는 별도 프로세스에서 <strong>폰에 하나만</strong> 돕니다. 모든 앱의 부탁이 모이므로 검사하고, 순서를 정하고, HAL에 전할 수 있습니다.'],
      ...fork('service', 'camapp', 'phone'), packets: [ask('camapp', 'service', 0.2, '부탁'), ask('phone', 'service', 0.7, '부탁')],
      cards: [{ title: '카메라 서비스가 하는 일', lines: timeline([['권한과 앱의 상태 검사', 1.4], ['누가 쓸지 정하기', 1.9], ['요청을 줄 세워 HAL에 보내기', 2.4], ['결과와 버퍼를 돌려주기', 2.9]]) }],
    },
    {
      kind: '개념', short: 'Binder', title: '프로세스 사이를 Binder로 건넙니다',
      body: ['앱에서 <code>openCamera</code>를 부르면 실제 일은 다른 프로세스인 <code>cameraserver</code>에서 일어납니다. 프로세스끼리는 메모리를 함부로 볼 수 없습니다.', '<strong>Binder</strong>는 다른 프로세스의 함수를 내 함수처럼 부르게 해 주는 안드로이드의 통로입니다. 부른 쪽이 누구인지도 함께 전해져, 받는 쪽이 <strong>권한을 확인</strong>할 수 있습니다.'],
      ...row('fwk', 'service'), zones: [process('앱 프로세스', 0), process('cameraserver', 1)], packets: [ask('fwk', 'service', 0.3, 'Binder 호출'), answer('service', 'fwk', 2, '응답')],
      cards: [{ title: '함께 전해지는 것', lines: timeline([['부르는 함수와 값', 1.3], ['부른 앱의 번호(UID)', 1.6, '권한 확인용']]) }],
    },
    {
      kind: '개념', short: '네 가지 약속', title: '오가는 말은 AIDL에 적혀 있습니다',
      body: ['두 프로세스가 주고받을 함수 목록은 <strong>AIDL</strong>(안드로이드 인터페이스 정의 언어) 파일로 정합니다. 카메라에는 크게 네 가지가 있습니다.', '두 개는 앱 쪽에서 서비스를 부를 때, 두 개는 서비스가 앱 쪽에 알려 줄 때 씁니다. AOSP의 <code>frameworks/av/camera/aidl</code>에서 직접 볼 수 있습니다.'],
      ...row('fwk', 'service'), packets: [ask('fwk', 'service', 0.2, '함수 호출'), answer('service', 'fwk', 2, '알림')],
      cards: [{ title: '네 가지 인터페이스', cols: ['이름', '쓰임'], lines: timeline([[['ICameraService', '목록, 열기'], 0.6], [['ICameraDeviceUser', '요청 보내기'], 1.1], [['ICameraServiceListener', '상태 변화'], 2.4], [['ICameraDeviceCallbacks', '촬영 결과'], 2.9]]) }],
    },
    {
      kind: '개념', short: '여는 과정', title: 'openCamera를 따라가 봅니다',
      body: ['Camera2 API는 <code>connectDevice</code>로 서비스에 부탁합니다. 서비스는 검사한 뒤 HAL에 <code>open</code>을 부르고, HAL은 카메라를 열어 촬영을 부탁받을 창구인 세션을 돌려줍니다.', '성공하면 서비스는 이 앱만 쓰는 창구인 <code>ICameraDeviceUser</code>를 돌려줍니다. 앱의 <code>CameraDevice</code>는 <strong>이 창구를 감싼 것</strong>입니다.'],
      ...MID, packets: [ask('fwk', 'service', 0, 'connectDevice'), ask('service', 'hal', 1.6, 'open'), answer('hal', 'service', 3.2, '세션'), answer('service', 'fwk', 4.4, '창구')],
      cards: [{ title: '층마다 불리는 함수', cols: ['층', '함수'], lines: timeline([[['앱', 'openCamera'], 0], [['서비스', 'connectDevice'], 1], [['HAL', 'open'], 2.6], [['앱', 'onOpened'], 5.4]]) }],
    },
    {
      kind: '개념', short: '검사', title: '서비스가 문 앞에서 확인합니다',
      body: ['서비스는 카메라 권한이 있는지, 앱이 활성 상태인지(지금 쓰이고 있는 앱인지) 확인합니다.', '그래서 화면 뒤에 숨은 앱은 몰래 찍지 못합니다. 검사가 앱이 아니라 <strong>서비스에</strong> 있으므로 앱이 건너뛸 수 없습니다.', 'Android 12부터는 카메라를 쓰는 동안 화면 구석에 초록 표시가 뜹니다. 사용자가 카메라를 통째로 꺼 두면, 지원하는 폰에서는 앱에 <strong>검은 이미지만</strong> 갑니다.'],
      ...row('phone', 'service', 'hal'), packets: [ask('phone', 'service', 0, '열기'), answer('service', 'phone', 3, '거절')],
      notes: [{ on: 'phone', at: 0, until: 2.9, text: '화면 뒤에 있음' }],
      cards: [{ title: '확인 목록', lines: marked([['카메라 권한', 1.3, '통과'], ['활성 상태인 앱', 2, '실패', 'bad']]) }],
    },
    {
      kind: '문제', short: '둘이 원하면', title: '두 앱이 같은 카메라를 원합니다',
      body: ['보통 카메라 하나는 한 앱이 씁니다. 서비스는 두 앱의 <strong>우선순위</strong>를 비교합니다. 사용자가 보고 있는 앱이 뒤에 있는 앱보다 높습니다.', '새 앱이 더 높으면 기존 앱을 내보내고 <code>onDisconnected</code>를 보냅니다. 낮으면 새 앱이 <strong>사용 중</strong> 오류를 받습니다. 그래서 앱은 두 경우를 모두 준비해야 합니다.'],
      ...fork('service', 'camapp', 'phone'), packets: [ask('phone', 'service', 0, '열기'), answer('service', 'camapp', 2, '내보냄'), answer('service', 'phone', 3.2, '열림')], off: { camapp: 3 },
      notes: [{ on: 'service', at: 1, until: 2.8, text: '우선순위 비교' }],
      cards: [{ title: '우선순위', cols: ['앱', '상태'], lines: marked([[['카메라 앱', '뒤에 있음'], 1.8, '낮음', 'bad'], [['통화 앱', '화면에 보임'], 1.8, '높음']]) }],
    },
    {
      kind: '개념', short: '서비스의 속', title: '서비스 안에도 역할이 나뉩니다',
      body: ['AOSP 코드를 읽을 때 만나는 이름들입니다. 앱의 요청은 <code>CameraDeviceClient</code>로 들어와 <code>Camera3Device</code>로 넘어갑니다. 그림에서는 이 이름들을 Service, Client, Device, 스트림으로 줄여 적었습니다.', '<code>Camera3Device</code>는 요청을 줄 세워 HAL에 보내고, 돌아온 결과의 <strong>짝을 맞춥니다</strong>. 이름의 3은 HAL의 세대를 뜻합니다.'],
      things: {}, trays: [{ label: 'cameraserver', at: [0, 0], stack: true, lines: timeline([['스트림', 2], ['Device', 1.5], ['Client', 1], ['Service', 0.5]]) }],
      cards: [{ title: '서비스 안의 클래스', cols: ['클래스', '하는 일'], lines: timeline([[['CameraService', '검사, 배정'], 0.5], [['CameraDeviceClient', '앱별 창구'], 1], [['Camera3Device', 'HAL과 대화'], 1.5], [['Camera3OutputStream', '버퍼 관리'], 2]]) }],
    },
    {
      kind: '해결', short: '누가 죽으면', title: '한쪽이 죽어도 정리합니다',
      body: ['앱이 갑자기 죽으면 닫을 틈이 없습니다. Binder는 상대가 죽었다는 것을 알려 주므로, 서비스가 <strong>대신 카메라를 닫고</strong> 다른 앱이 쓸 수 있게 합니다.', 'HAL 프로세스가 죽으면 앱은 오류를 받습니다. 이미 열어 둔 카메라는 쓸 수 없으니 닫고, 카메라가 돌아온 뒤 <strong>다시 열어야</strong> 합니다.'],
      ...MID, packets: [ask('service', 'hal', 1.9, 'close'), answer('hal', 'service', 3.2, '닫힘')], off: { fwk: 0.8 },
      notes: [{ on: 'fwk', at: 0.8, text: '앱이 죽음!', tone: 'bad' }],
      cards: [{ title: '0번 카메라', lines: marked([['앱이 죽었다는 알림', 1.4, '받음', 'checking'], ['HAL에 닫기 요청', 2.9, '보냄', 'checking'], ['다른 앱이 쓸 수 있음', 4.2, '정리됨']]) }],
    },
    {
      kind: '요약', short: '정리', title: '카메라 서비스는 문지기입니다',
      body: ['<dl class="terms"><dt>Binder와 AIDL</dt><dd>프로세스를 건너 부르는 통로와 약속</dd><dt>검사</dt><dd>권한과 앱의 상태를 확인합니다</dd><dt>배정</dt><dd>우선순위에 따라 누가 쓸지 정합니다</dd><dt>정리</dt><dd>앱이 죽으면 대신 닫습니다</dd></dl>', '문을 통과한 뒤에는 요청이 쉬지 않고 흐릅니다. 그 모양을 다음 레슨에서 봅니다.'],
      ...MID, packets: [ask('fwk', 'service', 0, '촬영 요청'), ask('service', 'hal', 1.2, '촬영 요청'), answer('hal', 'service', 2.4, '결과'), answer('service', 'fwk', 3.6, '결과')],
    },
  ],
};
