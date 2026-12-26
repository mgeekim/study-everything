import { answer, ask } from '../../story.js';
import { handles, image, inside, mine, still, timeline } from './kit.js';

const QUEUE = inside('버퍼 큐', ['service', 'stage', 'screen'], 1, 1, { stage: 'BufferQueueCore' });
const READER = inside('카메라 앱', ['stage', 'music', 'browser'], 0, 2, { stage: 'BufferQueueCore', music: 'ImageReader', browser: '앱의 코드' });
const LINE = { ...mine(['camapp', 'service', 'hal'], 1), legend: handles };
// 버퍼 칸 하나가 지나는 상태
const slot = (no, ...then) => ({ cells: [no, 'FREE'], then: then.map(([at, name, state, note = '']) => ({ at, cells: [no, name], state, note })) });

export const walkBuffer = {
  id: 'walk-buffer',
  title: '코드로 따라가기: 버퍼와 화면',
  summary: 'BufferQueue가 버퍼를 빌려주고 돌려받는 규칙과 화면에 바로 서는 법',
  legend: handles,
  steps: [
    {
      kind: '개념', short: '두 창구', title: '버퍼 큐에는 창구가 두 개 있습니다',
      body: ['기본 주제의 버퍼 큐를 코드로 다시 봅니다. 채우는 쪽은 <strong><code>BufferQueueProducer</code></strong>를, 꺼내 쓰는 쪽은 <strong><code>BufferQueueConsumer</code></strong>를 부릅니다. 둘은 같은 <code>BufferQueueCore</code> 하나를 함께 봅니다. 식당의 주방 창구와 손님 창구가 한 선반을 쓰는 것과 같습니다.', '카메라에서 채우는 쪽 창구를 쥔 것은 HAL이 아니라 <strong>카메라 서비스</strong>의 <code>Camera3OutputStream</code>입니다. 앱이 건넨 <code>Surface</code>가 바로 이 창구를 감싼 객체입니다. 꺼내는 쪽은 화면일 수도, <code>ImageReader</code>나 인코더일 수도 있습니다.'],
      ...QUEUE, packets: [image('service', 'stage', 0.5, '채운 것'), image('stage', 'screen', 2, '보일 것')],
      cards: [{ title: '창구마다 부르는 함수', cols: ['창구', '받기', '내기'], lines: timeline([[['채움', 'dequeueBuffer', 'queueBuffer'], 0.5], [['꺼냄', 'acquireBuffer', 'releaseBuffer'], 2]]) }],
    },
    {
      kind: '개념', short: '네 가지 상태', title: '칸마다 지금 누구 것인지 적습니다',
      body: ['버퍼 하나가 놓이는 자리를 <strong>슬롯</strong>(<code>BufferSlot</code>)이라고 합니다. 슬롯에는 상태가 적혀 있습니다. <code>FREE</code>는 비었음, <code>DEQUEUED</code>는 채우는 중, <code>QUEUED</code>는 차례를 기다림, <code>ACQUIRED</code>는 받는 쪽이 쓰는 중입니다.', '이미지는 한 번도 옮겨지지 않습니다. <strong>바뀌는 것은 이 상태뿐</strong>입니다. 상태가 틀린 채로 부르면 바로 거절합니다. 예를 들어 빌리지 않은 슬롯을 <code>queueBuffer</code>하면 <code>BAD_VALUE</code>가 돌아옵니다. <code>dumpsys SurfaceFlinger</code>에도 이 이름이 그대로 나옵니다.'],
      ...QUEUE, packets: [image('stage', 'service', 0.4, '빈 것'), image('service', 'stage', 2.2, '채운 것'), image('stage', 'screen', 3.8, '보일 것'), image('screen', 'stage', 5.4, '반납')],
      cards: [{ title: 'BufferSlot', cols: ['칸', '상태'], lines: [slot('1번', [0.4, 'DEQUEUED', 'checking', '채우는 중'], [3.2, 'QUEUED', 'new', '기다림'], [3.8, 'ACQUIRED', 'checking', '보는 중'], [6.4, 'FREE', '', '비었음']), slot('2번')] }],
    },
    {
      kind: '개념', short: '빌리기', title: '빈 칸이 없으면 여기서 기다립니다',
      body: ['<code>dequeueBuffer</code>는 안에서 <strong><code>waitForFreeSlotThenRelock</code></strong>을 부릅니다. 이름 그대로 빈 슬롯이 나올 때까지 도는 함수입니다. 빈 것이 없으면 <code>mDequeueCondition.wait</code>에서 잠들고, 받는 쪽이 <code>releaseBuffer</code>로 돌려주면 깨어납니다.', '이때 멈추는 것은 카메라 서비스의 <strong>요청 스레드</strong>입니다. 그래서 받는 쪽이 하나만 늦어도 다음 요청이 HAL에 못 갑니다. 한꺼번에 너무 많이 빌리면 기다리지도 않고 <code>INVALID_OPERATION</code>으로 거절합니다. 한도는 <code>mMaxDequeuedBufferCount</code>에 있습니다.'],
      ...QUEUE, packets: [ask('service', 'stage', 0, '빌리기'), image('screen', 'stage', 3, '반납'), image('stage', 'service', 4.3, '빈 것')], notes: [{ on: 'service', at: 1.1, until: 4.2, text: '잠듦' }],
      cards: [{ title: 'BufferSlot', cols: ['칸', '상태'], lines: [{ cells: ['1번', 'ACQUIRED'], then: [{ at: 4, cells: ['1번', 'FREE'], note: '돌아옴', state: 'new' }, { at: 4.3, cells: ['1번', 'DEQUEUED'], state: 'checking', note: '빌림' }] }, ...still(['2번', 'QUEUED'], ['3번', 'QUEUED'])] }],
    },
    {
      kind: '개념', short: '넣기', title: '줄에 세우고 받는 쪽을 깨웁니다',
      body: ['<code>queueBuffer</code>는 슬롯을 <code>QUEUED</code>로 바꾸고, 촬영 시각과 회전 같은 정보를 <strong><code>BufferItem</code></strong>에 적어 <code>mQueue</code> 뒤에 세웁니다. 그리고 <code>onFrameAvailable</code>로 받는 쪽에 “새것이 왔다”고 알립니다. 이미지를 보내는 것이 아니라 <strong>알리기만</strong> 합니다.', '줄의 마지막 것이 “버려도 되는 것”(<code>mIsDroppable</code>)이면 새것이 <strong>그 자리를 차지합니다</strong>. 밀려난 버퍼는 바로 <code>FREE</code>가 됩니다. 늦은 미리보기를 쌓아 두지 않으려는 것입니다. 모두 받아야 하는 사진이나 녹화에는 쓰지 않습니다.'],
      ...QUEUE, packets: [image('service', 'stage', 0, '7장째'), image('service', 'stage', 2, '8장째'), image('stage', 'screen', 4, '8장째')],
      cards: [{ title: 'mQueue (버려도 되는 줄)', cols: ['장', '한 일'], lines: [{ cells: ['7장째', '줄에 섬'], at: 1, state: 'new', then: [{ at: 3, cells: ['7장째', '밀려남'], state: 'lost' }] }, { cells: ['8장째', '그 자리에 섬'], at: 3, state: 'new', then: [{ at: 4, cells: ['8장째', '화면으로'], state: 'checking' }] }] }],
    },
    {
      kind: '개념', short: 'ImageReader', title: 'close를 해야 칸이 비워집니다',
      body: ['<code>ImageReader</code>는 받는 쪽 창구를 자바로 감싼 것입니다. <code>onFrameAvailable</code>이 오면 <code>postEventFromNative</code>를 거쳐 <code>onImageAvailable</code>을 부릅니다. <code>acquireNextImage</code>는 <strong><code>acquireBuffer</code></strong>를, <code>Image.close</code>는 <strong><code>releaseBuffer</code></strong>를 부릅니다.', '동시에 쥘 수 있는 수가 만들 때 적은 <code>maxImages</code>입니다. 넘으면 <code>IllegalStateException</code>이 납니다. <code>acquireLatestImage</code>는 끝까지 꺼내며 <strong>앞의 것을 닫고 마지막만</strong> 줍니다. 분석처럼 최신 한 장만 필요할 때 씁니다.'],
      ...READER, packets: [ask('stage', 'music', 0, '알림'), ask('music', 'browser', 1.2, '알림'), image('stage', 'music', 3, '번호표'), image('music', 'browser', 4.2, 'Image')], notes: [{ on: 'browser', at: 5.4, text: '쓰고 닫기' }],
      code: 'reader.setOnImageAvailableListener({\n  it.acquireLatestImage()?.use { img ->\n    analyze(img)\n  } // use가 끝나면 close\n}, handler)',
    },
    {
      kind: '개념', short: '펜스', title: '아직 덜 끝난 버퍼도 미리 넘깁니다',
      body: ['버퍼에는 <strong><code>Fence</code></strong>(펜스)가 함께 다닙니다. 펜스는 “이 일이 끝나면 켜지는 신호등”입니다. 받는 쪽은 버퍼를 먼저 받아 두고, 쓰기 직전에 신호를 기다립니다. 그래서 앞 단계가 끝나기 전에 다음 단계의 준비를 시작할 수 있습니다.', '돌려줄 때도 같습니다. 화면은 아직 읽는 중이어도 <code>releaseBuffer</code>에 <code>releaseFence</code>를 넣어 돌려줍니다. 이 펜스는 <code>mSlots[slot].mFence</code>에 있다가 다음에 빌리는 쪽에 갑니다. HAL은 그것을 <strong><code>acquireFence</code></strong>로 받고, 신호 뒤에만 써야 합니다. 어기면 두 장이 섞여 화면이 찢어집니다.'],
      ...QUEUE, packets: [image('screen', 'stage', 0, '1번'), image('stage', 'service', 1.3, '1번')], notes: [{ on: 'screen', at: 1.1, until: 3.4, text: '마저 읽기' }, { on: 'service', at: 2.4, until: 3.4, text: '신호 대기' }, { on: 'service', at: 3.6, text: '채우기' }],
      cards: [{ title: '1번 버퍼의 펜스', cols: ['때', '펜스'], lines: timeline([[['반납됨', '아직 꺼짐'], 1, '읽는 중', 'checking'], [['빌려줌', '아직 꺼짐'], 2.3, '함께 감', 'checking'], [['다 읽음', '켜짐'], 3.5, '써도 됨']]) }],
    },
    {
      kind: '개념', short: '버퍼의 수', title: '양쪽이 쥘 수를 더해 정합니다',
      body: ['세션을 만들 때 <code>Camera3OutputStream</code>이 버퍼의 수를 계산합니다. 받는 쪽이 쥐고 있을 수를 <code>NATIVE_WINDOW_MIN_UNDEQUEUED_BUFFERS</code>로 묻고, HAL이 답한 <strong><code>maxBuffers</code></strong>를 더해 <strong><code>mTotalBufferCount</code></strong>에 적습니다.', '둘 다 자기 몫을 모두 쥐어도 돌아가게 하려는 것입니다. HAL이 <code>maxBuffers</code>를 넉넉하게 적으면 그만큼 메모리를 더 쓰고, 모자라게 적으면 빈 버퍼를 기다리다 느려집니다. 0을 적으면 <strong>세션을 만들지 못합니다</strong>.'],
      ...LINE, packets: [ask('service', 'hal', 0, '스트림'), answer('hal', 'service', 1.4, '4개')], notes: [{ on: 'service', at: 2.5, text: '더하기' }],
      cards: [{ title: 'mTotalBufferCount (예)', cols: ['몫', '수'], lines: timeline([[['받는 쪽', '2'], 0.4], [['HAL의 maxBuffers', '4'], 2.4], [['모두', '6'], 3.2, '이만큼 만듦']]) }],
    },
    {
      kind: '개념', short: '바로 세우기', title: '돌리지 않고 돌리라고 적습니다',
      body: ['센서는 폰에 누워서 달린 경우가 많아 이미지도 옆으로 누워 나옵니다. 카메라 서비스는 이미지를 돌리지 않습니다. <strong><code>CameraUtils::getRotationTransform</code></strong>이 능력표의 <code>SENSOR_ORIENTATION</code>을 읽고, 버퍼에 “90도 돌려서 보여 주세요”라는 <strong>표시</strong>만 붙입니다.', '앞 카메라면 거울처럼 보이도록 좌우 뒤집기(<code>FLIP_H</code>)도 더합니다. 화면은 이 표시를 읽고 그릴 때 돌립니다. 하지만 <code>ImageReader</code>로 받는 앱은 이 표시를 <strong>직접 처리해야</strong> 합니다. 분석용 이미지만 옆으로 누워 있다면 이 때문입니다.'],
      ...QUEUE, packets: [image('service', 'stage', 0.4, '누운 것'), image('stage', 'screen', 1.8, '누운 것')], notes: [{ on: 'service', at: 0, until: 1.4, text: '표시 붙임' }, { on: 'screen', at: 3, text: '돌려 그림' }],
      cards: [{ title: 'getRotationTransform (예)', cols: ['카메라', '센서 방향', '표시'], lines: timeline([[['뒤', '90', 'ROT_90'], 0.4], [['앞', '270', 'FLIP_H, ROT_90'], 1.2]]) }],
    },
    {
      kind: '개념', short: '고른 간격', title: '들쭉날쭉한 도착을 고르게 폅니다',
      body: ['HAL이 이미지를 끝내는 시각은 조금씩 흔들립니다. 오는 대로 화면에 넣으면 움직임이 떨려 보입니다. 그래서 <code>TextureView</code> 같은 화면용 스트림에는 <strong><code>PreviewFrameSpacer</code></strong>라는 스레드가 붙습니다. 이미지를 잠깐 쥐었다가 <strong>센서가 읽은 간격대로</strong> 내보냅니다.', '기다림은 최대 10ms이고, 두 장이 쌓이면 기다리지 않습니다. 앞 장과 80ms 넘게 떨어져 있어도 바로 보냅니다. <code>SurfaceView</code>는 다른 방법으로, 화면이 새로 그려지는 때에 맞춰 <strong>보일 시각</strong>을 적어 넣습니다. 앱이 <code>OutputConfiguration.setTimestampBase</code>로 고를 수도 있습니다.'],
      ...inside('카메라 서비스', ['hal', 'scheduler', 'screen'], 1, 1, { scheduler: 'PreviewFrameSpacer' }), packets: [image('hal', 'scheduler', 0, '1'), image('hal', 'scheduler', 1.6, '2'), image('hal', 'scheduler', 4, '3'), image('scheduler', 'screen', 1.4, '1'), image('scheduler', 'screen', 3.3, '2'), image('scheduler', 'screen', 5.2, '3')],
      cards: [{ title: '도착 간격 (예)', cols: ['장', 'HAL에서', '화면으로'], lines: timeline([[['1 → 2', '28ms', '33ms'], 4.3], [['2 → 3', '38ms', '33ms'], 6.2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '옮기는 것은 이미지가 아니라 상태입니다',
      body: ['<dl class="terms"><dt>BufferSlot</dt><dd>버퍼 한 칸과 그 상태</dd><dt>dequeueBuffer</dt><dd>빈 칸을 빌리고, 없으면 기다립니다</dd><dt>Fence</dt><dd>앞의 일이 끝나면 켜지는 신호</dd><dt>getRotationTransform</dt><dd>돌리라는 표시를 정합니다</dd></dl>', '이미지가 화면까지 갔습니다. 다음은 그 이미지가 알맞은 밝기와 초점으로 나오게 하는 <strong>3A</strong>의 코드입니다.'],
      ...LINE, packets: [image('hal', 'service', 0, '채운 것')],
    },
  ],
};
