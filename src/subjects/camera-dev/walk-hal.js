import { answer, ask } from '../../story.js';
import { along, handles, image, inside, legend, marked, mine, timeline } from './kit.js';

const PAIR = mine(['service', 'hal'], 1);
const DOOR = inside('HAL', ['service', 'gateway', 'controller'], 1, 2, { gateway: 'AidlCameraDevice', controller: 'CameraDevice' });
const REQUEST = inside('HAL', ['service', 'gateway', 'controller'], 1, 2, { gateway: 'AidlCameraDeviceSession', controller: 'CameraDeviceSession' });
const CHAIN = inside('HAL', ['gateway', 'scheduler', 'controller'], 0, 2, { gateway: 'RequestProcessor', scheduler: 'ProcessBlock', controller: 'ResultProcessor' });
const FAKE = inside('HAL', ['controller', 'scheduler', 'sensor'], 0, 2, { controller: 'ProcessBlock', scheduler: 'EmulatedRequestProcessor' });
const BUFFERS = { ...handles, ask: '요청' };

export const walkHal = {
  id: 'walk-hal',
  title: '코드로 따라가기: 예제 HAL',
  summary: 'AOSP의 구글 카메라 HAL과 가짜 센서로 보는 약속 지키기',
  legend,
  steps: [
    {
      kind: '개념', short: 'HAL의 폴더', title: '진짜 HAL 코드도 공개돼 있습니다',
      body: ['HAL은 대개 제조사만 볼 수 있지만, AOSP의 <strong><code>hardware/google/camera</code></strong> 폴더에는 구글이 만든 HAL이 있습니다. 실제 카메라 대신 그림을 만들어 내는 <code>EmulatedCamera</code>도 함께 있어, 부품이 없어도 요청이 끝까지 가는 길을 읽을 수 있습니다.', '코드는 층으로 나뉩니다. <code>aidl_service</code>는 카메라 서비스와 말을 주고받고, <code>google_camera_hal</code>은 어느 폰에나 같은 일을 하고, <strong>HWL</strong>은 그 폰의 부품을 움직입니다. HWL이 할 일은 <code>hwl_interface</code>에 약속으로만 적혀 있습니다. 모든 제조사가 이렇게 나누는 것은 아닙니다.'],
      things: {}, trays: [{ label: 'hardware/google/camera', at: [0, 0], stack: true, lines: ['HWL 구현', '공통 HAL', 'AIDL 창구'].map((n, i) => ({ cells: [n], at: 0.5 + i * 0.7, state: 'new' })) }],
      cards: [{ title: '층과 폴더', cols: ['층', '폴더'], lines: timeline([[['HWL 구현', 'EmulatedCamera/hwl'], 0.5], [['공통 HAL', 'google_camera_hal'], 1.2], [['AIDL 창구', 'aidl_service'], 1.9]]) }],
    },
    {
      kind: '개념', short: '이름 올리기', title: 'main이 이름을 올리고 기다립니다',
      body: ['HAL도 <code>main</code> 함수로 시작하는 평범한 프로세스입니다. <code>aidl_service.cc</code>의 <code>main</code>은 <strong><code>AidlCameraProvider::Create</code></strong>로 객체를 만들고, <code>AServiceManager_addService</code>로 서비스 관리자에 이름을 올립니다. 그래야 카메라 서비스가 찾을 수 있습니다.', '마지막 줄 <code>ABinderProcess_joinThreadPool</code>은 돌아오지 않습니다. 부탁이 올 때까지 기다리는 것이 이 프로세스의 일이기 때문입니다. 부탁을 받는 스레드는 여섯까지 늘어나므로, <strong>여러 함수가 동시에 불릴 수 있다</strong>고 생각하고 짜야 합니다.'],
      ...inside('HAL', ['hal', 'registry'], 0, 0, { registry: '서비스 관리자' }), packets: [ask('hal', 'registry', 1.4, '이름 올리기')], notes: [{ on: 'hal', at: 0.2, until: 1.3, text: '객체 만들기' }, { on: 'hal', at: 2.8, text: '기다림' }],
      code: 'int main() {\n  p = AidlCameraProvider::Create();\n  AServiceManager_addService(\n    p->asBinder().get(), name);\n  ABinderProcess_joinThreadPool();\n}',
    },
    {
      kind: '개념', short: 'open 받기', title: '열면 세션을 만들어 돌려줍니다',
      body: ['카메라 서비스가 부른 <code>ICameraDevice.open</code>은 <strong><code>AidlCameraDevice::open</code></strong>에 닿습니다. 이 객체는 말을 옮길 뿐이고, 공통 층의 <code>CameraDevice::CreateCameraDeviceSession</code>에 부탁합니다. 공통 층은 다시 HWL의 <code>CreateCameraDeviceSessionHwl</code>을 불러 부품을 준비합니다.', '돌아오는 길에 <code>AidlCameraDeviceSession</code>으로 감싸 건넵니다. 이름 앞의 <strong><code>Aidl</code></strong>은 바깥 창구, 뒤의 <strong><code>Hwl</code></strong>은 부품 쪽이라는 표시입니다.'],
      ...DOOR, packets: [ask('service', 'gateway', 0, 'open'), ask('gateway', 'controller', 1.2, '만들기'), answer('controller', 'gateway', 3.4, '세션'), answer('gateway', 'service', 4.8, '감싼 세션')], notes: [{ on: 'controller', at: 2.3, until: 3.3, text: '부품 준비' }],
      cards: [{ title: '층마다 있는 세션', cols: ['층', '이름'], lines: timeline([[['부품', 'CameraDeviceSessionHwl'], 2.3], [['공통', 'CameraDeviceSession'], 3], [['창구', 'AidlCameraDeviceSession'], 4.4]]) }],
    },
    {
      kind: '개념', short: '방식 고르기', title: '받을 곳에 맞는 방식을 찾습니다',
      body: ['<code>configureStreams</code>가 오면 공통 층의 <code>CameraDeviceSession::ConfigureStreams</code>가 <strong><code>CreateCaptureSession</code></strong>을 부릅니다. 준비된 처리 방식들에게 차례로 <code>IsStreamConfigurationSupported</code>라고 묻고, 처음으로 “된다”고 한 것을 씁니다.', '찍기 전의 이미지로 사진을 만드는 <code>ZslSnapshotCaptureSession</code>에 먼저 묻고, 제조사가 더한 것, 가장 단순한 <code>BasicCaptureSession</code> 순서로 갑니다. 이 <code>CaptureSession</code>은 앱의 세션과 이름만 같고, <strong>HAL 안에서 처리 단계를 엮은 묶음</strong>입니다. 아무도 못 하면 거절합니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '스트림'), answer('hal', 'service', 4, '답')], notes: [{ on: 'hal', at: 1.1, until: 3.9, text: '차례로 묻기' }],
      cards: [{ title: 'CreateCaptureSession (예)', cols: ['묻는 차례', '답'], lines: marked([[['ZslSnapshotCaptureSession', ''], 1.6, '안 됨', 'passed'], [['제조사가 더한 것', ''], 2.4, '없음', 'passed'], [['BasicCaptureSession', ''], 3.2, '됨']]) }],
    },
    {
      kind: '개념', short: '요청 받기', title: '접수창구에서 하는 네 가지 일',
      body: ['<code>AidlCameraDeviceSession::processCaptureRequest</code>는 AIDL 요청을 HAL 안의 모양으로 옮기고, 공통 층의 <strong><code>ProcessCaptureRequest</code></strong>에 넘깁니다. 여기서 요청을 검사하고, 처음 온 버퍼는 <code>ImportRequestBufferHandles</code>로 번호표를 받아 표에 적습니다.', '<code>CreateCaptureRequestLocked</code>는 설정을 <strong>복사</strong>하고 버퍼 번호를 진짜 번호표로 바꿉니다. <code>WaitAndTrackRequestBuffers</code>는 HAL이 쥔 버퍼가 약속한 수를 넘지 않게 기다립니다. 비우는 중(<code>is_flushing_</code>)이면 처리하지 않고 바로 실패로 답합니다.'],
      ...REQUEST, packets: along(['service', 'gateway', 'controller'], 0, '요청'),
      cards: [{ title: 'ProcessCaptureRequest', cols: ['하는 일', '부르는 것'], lines: timeline([[['검사', 'ValidateRequestLocked'], 2.2], [['번호표 받기', 'ImportRequestBufferHandles'], 2.7], [['복사', 'CreateCaptureRequestLocked'], 3.2], [['수 맞추기', 'WaitAndTrackRequestBuffers'], 3.7]]) }],
    },
    {
      kind: '개념', short: '세 토막', title: '받기, 만들기, 답하기로 나눕니다',
      body: ['<code>BasicCaptureSession</code>은 처리 길을 세 토막으로 엮습니다. <strong><code>RequestProcessor</code></strong>가 요청을 알맞게 나누고, <strong><code>ProcessBlock</code></strong>이 이미지를 만들고, <strong><code>ResultProcessor</code></strong>가 결과를 받아 다음으로 넘깁니다.', '토막을 더 이어 붙이면 여러 장을 합치는 야간 사진 같은 길이 됩니다. 토막마다 하는 약속이 같으므로 <strong>가운데만 갈아 끼울 수</strong> 있습니다. 가장 단순한 <code>RealtimeProcessBlock</code>은 직접 계산하지 않고 HWL의 <code>SubmitRequests</code>를 불러 부품에 맡깁니다.'],
      ...CHAIN, packets: [ask('gateway', 'scheduler', 0, '요청'), ask('scheduler', 'controller', 3, '만든 것')], notes: [{ on: 'scheduler', at: 1.1, until: 2.9, text: '이미지 처리' }],
      cards: [{ title: '가장 단순한 길', cols: ['토막', '쓰는 클래스'], lines: timeline([[['받기', 'BasicRequestProcessor'], 0], [['만들기', 'RealtimeProcessBlock'], 1], [['답하기', 'BasicResultProcessor'], 4]]) }],
    },
    {
      kind: '개념', short: '가짜 센서', title: '받는 스레드와 만드는 스레드가 다릅니다',
      body: ['<code>EmulatedRequestProcessor::ProcessPipelineRequests</code>는 요청을 <strong><code>pending_requests_</code></strong>에 넣고 바로 돌아갑니다. 줄이 <code>kPipelineDepth</code>(3)보다 길면 자리가 날 때까지만 기다립니다.', '다른 스레드의 <code>RequestProcessorLoop</code>가 하나씩 꺼내 <code>SetCurrentRequest</code>로 센서에 줍니다. 가짜 센서 <strong><code>EmulatedSensor::threadLoop</code></strong>는 한 장 시간마다 한 바퀴 돌며, 먼저 셔터를 알리고(<code>notify</code>) 그림을 그려 버퍼를 채웁니다.'],
      ...FAKE, packets: [ask('controller', 'scheduler', 0, '1번'), ask('controller', 'scheduler', 1.3, '2번'), ask('scheduler', 'sensor', 2.6, '1번'), ask('scheduler', 'sensor', 4.2, '2번')],
      cards: [{ title: 'pending_requests_', cols: ['장', '있는 곳'], lines: [{ cells: ['1번', '줄'], at: 1, state: 'checking', then: [{ at: 3.6, state: 'new', cells: ['1번', '센서'] }] }, { cells: ['2번', '줄'], at: 2.3, state: 'checking', then: [{ at: 5.2, state: 'new', cells: ['2번', '센서'] }] }] }],
    },
    {
      kind: '개념', short: '잊지 않는 반납', title: '객체가 사라질 때 버퍼를 돌려줍니다',
      body: ['버퍼를 빠뜨리지 않으려고 이 코드는 C++의 <strong>소멸자</strong>를 씁니다. 객체가 없어질 때 저절로 불리는 함수이고, 이름 앞에 <code>~</code>가 붙습니다. <code>GrallocSensorBuffer</code>는 버퍼 하나를 맡는데, 소멸자가 메모리를 놓고 펜스를 닫은 뒤 <code>process_pipeline_result</code>로 버퍼를 돌려줍니다.', '그래서 처리하다 중간에 그만둬도, 객체만 버리면 <strong>반납은 반드시</strong> 일어납니다. 상태가 정상이 아니면 <code>kErrorBuffer</code>도 함께 알립니다. 어디선가 <code>return</code>하다가 버퍼를 흘리는 실수를 사람이 아니라 언어가 막아 줍니다.'],
      ...PAIR, legend: BUFFERS, packets: [ask('service', 'hal', 0, '빈 버퍼'), image('hal', 'service', 3.4, '반납')], notes: [{ on: 'hal', at: 1.1, until: 2.3, text: '그림 그리기' }, { on: 'hal', at: 2.4, until: 3.3, text: '객체 삭제' }],
      code: '~GrallocSensorBuffer() {\n  importer_->unlock(buffer);\n  importer_->closeFence(fence);\n  if (실패) callback.notify(오류);\n  callback.process_pipeline_result();\n}',
    },
    {
      kind: '개념', short: '차례 맞추기', title: '먼저 끝나도 번호 순서로 내보냅니다',
      body: ['여러 장을 겹쳐 처리하면 뒤의 장이 먼저 끝나기도 합니다. 그런데 카메라 서비스는 셔터와 결과가 <strong>번호 순서로</strong> 오기를 바랍니다. 이 일을 맡은 것이 <strong><code>ResultDispatcher</code></strong>입니다.', '요청을 받을 때 <code>AddPendingRequest</code>로 올 것을 적어 두고, 결과가 생기면 <code>AddShutter</code>와 <code>AddResult</code>로 채웁니다. 따로 도는 스레드가 <strong>맨 앞 번호가 준비됐을 때만</strong> 내보냅니다. 버퍼의 차례는 스트림마다 따로 셉니다. 맨 앞 장 하나가 오지 않으면 뒤의 장이 모두 밀리는 까닭입니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '1번'), ask('service', 'hal', 1.2, '2번'), answer('hal', 'service', 4.6, '1번 결과'), answer('hal', 'service', 5.8, '2번 결과')], notes: [{ on: 'hal', at: 2.8, until: 4.2, text: '2번이 먼저' }],
      cards: [{ title: 'ResultDispatcher', cols: ['장', '상태'], lines: [{ cells: ['1번', '만드는 중'], at: 1, state: 'checking', then: [{ at: 4.6, state: 'new', cells: ['1번', '내보냄'] }] }, { cells: ['2번', '만드는 중'], at: 2.2, state: 'checking', then: [{ at: 2.8, state: 'checking', cells: ['2번', '끝, 기다림'] }, { at: 5.8, state: 'new', cells: ['2번', '내보냄'] }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '약속은 코드 어딘가에 줄로 있습니다',
      body: ['<dl class="terms"><dt>HWL</dt><dd>그 폰의 부품을 움직이는 층</dd><dt>CaptureSession</dt><dd>HAL 안에서 처리 단계를 엮은 묶음</dd><dt>ProcessBlock</dt><dd>이미지를 만드는 토막</dd><dt>ResultDispatcher</dt><dd>번호 순서로 내보냅니다</dd></dl>', '앱의 한 줄이 센서까지 갔다가 돌아왔습니다. 다음 여섯 레슨은 안드로이드 카메라 주제의 등록부터 드라이버까지를 <strong>코드로</strong> 다시 봅니다.'],
      ...mine(['camapp', 'service', 'hal'], 0, 2), packets: [...along(['camapp', 'service', 'hal'], 0, '요청'), answer('hal', 'service', 2.6, '결과'), answer('service', 'camapp', 3.8, '결과')],
    },
  ],
};
