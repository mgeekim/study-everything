import { frames, image, legend, marked, row, still, timeline } from './kit.js';

const FLOW = row('hal', 'service', 'screen');
const pool = (lines, label, gap = 185) => ({ label, lines, at: [-gap - (lines.length - 1) * 62, -280] });

export const buffer = {
  id: 'buffer',
  title: '이미지가 지나가는 길',
  summary: 'Surface, BufferQueue, 펜스와 스트림 조합',
  legend,
  steps: [
    {
      kind: '문제', short: '너무 큰 이미지', title: '이미지를 복사하면 감당할 수 없습니다',
      body: ['4000×3000 이미지 한 장은 흔한 YUV 형식으로 약 18MB입니다. 1초에 30장이면 540MB입니다.', '층을 지날 때마다 복사한다면 그 몇 배를 옮겨야 합니다. 느려지고, 뜨거워지고, 배터리가 줄어듭니다.'],
      ...row('hal', 'service', 'camapp'), packets: [0, 0.5, 1, 1.5].flatMap((t) => [image('hal', 'service', t, t ? '' : '18MB'), image('service', 'camapp', t + 1.1, t ? '' : '18MB')]),
      notes: [{ on: 'service', at: 2.4, text: '복사가 밀림', tone: 'bad' }],
      cards: [{ title: '4000×3000 YUV', cols: ['', '크기'], lines: timeline([[['한 장', '18MB'], 0.6, '', ''], [['1초 (30장)', '540MB'], 1.4, '', 'checking'], [['두 번 복사', '1,080MB'], 2.4, '너무 많음', 'bad']]) }],
    },
    {
      kind: '해결', short: '번호표만', title: '이미지는 두고 번호표만 넘깁니다',
      body: ['이미지는 여러 프로세스가 함께 볼 수 있는 <strong>그래픽 버퍼</strong>에 한 번만 씁니다. 층 사이에는 어느 버퍼인지 가리키는 <strong>핸들</strong>만 오갑니다. HAL이 돌려준 핸들은 카메라 서비스가 화면에 넘깁니다.', '이 버퍼를 마련하는 일은 <strong>Gralloc</strong>이 맡습니다. 카메라가 쓰고 화면이 읽는다는 쓰임을 알려 주면, 양쪽 하드웨어가 모두 다룰 수 있는 메모리를 줍니다.'],
      ...FLOW, trays: [pool([{ cells: [1], then: [{ at: 0.5, state: 'checking' }, { at: 1.8, state: 'new' }] }], '버퍼 1')], packets: frames(1.8, 1, 1, '1번'),
      cards: [{ title: '같은 버퍼, 다른 때', cols: ['누가', '하는 일'], lines: marked([[['HAL', '버퍼에 쓰기'], 0.5, '1번'], [['카메라 서비스', '핸들 넘기기'], 2.8, '1번'], [['화면', '버퍼에서 읽기'], 3.9, '1번']]) }],
    },
    {
      kind: '개념', short: 'BufferQueue', title: '버퍼 몇 개를 돌려 씁니다',
      body: ['<strong>BufferQueue</strong>는 채우는 쪽과 쓰는 쪽 사이의 순환 통로입니다. 카메라 서비스가 빈 버퍼를 꺼내 HAL에 주고, 다 채우면 화면에 넘기고, 화면이 다 쓰면 돌아옵니다.', '앱이 준비하는 <code>Surface</code>는 이 통로의 <strong>넣는 쪽 입구</strong>입니다. 미리보기 화면, 사진용 ImageReader, 동영상 인코더가 저마다 통로를 가집니다.'],
      ...FLOW, trays: [pool([0, 1, 2].map((i) => ({ cells: [i + 1], then: [{ at: 0.3 + i * 0.9, state: 'checking' }, { at: 1.2 + i * 0.9, state: 'new' }, { at: 3.8 + i * 0.9, state: '' }] })), '버퍼 3개')],
      packets: [0, 1, 2].flatMap((i) => frames(1.2 + i * 0.9, 1, 1, `${i + 1}번`)),
      cards: [{ title: '버퍼의 한 바퀴', cols: ['함수', '뜻'], lines: timeline([[['dequeueBuffer', '빈 것 꺼내기'], 0.3], [['queueBuffer', '채운 것 넘기기'], 2.3], [['acquireBuffer', '받아서 쓰기'], 3.3], [['releaseBuffer', '돌려주기'], 3.8]]) }],
    },
    {
      kind: '개념', short: '펜스', title: '아직 덜 채운 버퍼도 먼저 보냅니다',
      body: ['HAL은 하드웨어가 버퍼를 다 채우기 전에 결과를 돌려줄 수 있습니다. 대신 “다 되면 알려 줄게”라는 표시인 <strong>펜스</strong>(sync fence)를 붙입니다.', '받는 쪽은 펜스의 신호를 확인한 뒤에 읽습니다. 미리 넘겨 두니 다음 준비를 일찍 시작할 수 있어 <strong>기다리는 시간이 줄어듭니다</strong>.'],
      ...FLOW, trays: [pool([{ cells: [1], state: 'checking', then: [{ at: 4, state: 'new' }] }], '버퍼 1')], packets: frames(0.4, 1, 1, '버퍼+펜스'),
      notes: [{ on: 'screen', at: 2.5, until: 4, text: '신호를 기다림' }, { on: 'screen', at: 4, text: '이제 읽기' }],
      cards: [{ title: '시간 순서', lines: timeline([['버퍼와 펜스를 넘김', 0.4], ['하드웨어가 계속 채움', 1.4, '', 'checking'], ['펜스 신호', 4, '다 채움'], ['화면이 읽기 시작', 4.3]]) }],
    },
    {
      kind: '문제', short: '돌려주지 않으면', title: '버퍼를 돌려주지 않으면 멈춥니다',
      body: ['앱이 <code>ImageReader</code>로 받은 이미지를 닫지 않으면 버퍼가 돌아가지 않습니다. 빈 버퍼가 없어지면 카메라는 <strong>더 쓸 곳이 없어 멈춥니다</strong>.', '미리보기가 몇 장 나오다 굳는다면 가장 먼저 의심할 부분입니다. 다 쓴 이미지는 반드시 <code>close()</code>하세요. 처리가 느리다면 <code>acquireLatestImage()</code>로 최신 것만 받습니다.'],
      ...row('hal', 'camapp'), trays: [pool([0, 1, 2].map((i) => ({ cells: [i + 1], then: [{ at: 1.3 + i * 0.7, state: 'bad' }] })), 'ImageReader')],
      packets: [...[0, 1, 2].map((i) => image('hal', 'camapp', 0.3 + i * 0.7, `${i + 1}번`)), { ...image('hal', 'camapp', 3.2), stop: 0.15 }],
      notes: [{ on: 'hal', at: 3.4, text: '빈 버퍼가 없음', tone: 'bad' }],
      code: 'val image = reader.acquireLatestImage()\nimage?.use {   // 끝나면 close()\n  analyze(it)\n}',
      cards: [{ title: 'ImageReader (최대 3장)', lines: marked([['1번', 1.3, '앱이 쥐고 있음', 'bad'], ['2번', 2, '앱이 쥐고 있음', 'bad'], ['3번', 2.7, '앱이 쥐고 있음', 'bad']]) }],
    },
    {
      kind: '개념', short: '스트림 조합', title: '아무 조합이나 되는 것은 아닙니다',
      body: ['출력 하나하나를 <strong>스트림</strong>이라고 합니다. 하드웨어의 처리량에는 한계가 있어, 모든 출력을 가장 큰 크기로 동시에 받을 수는 없습니다.', '안드로이드는 기기 등급에 따라 <strong>반드시 되는 조합</strong>을 문서로 정해 둡니다. 미리보기 둘에 큰 사진 하나는 널리 되는 조합입니다. 벗어난 조합은 먼저 되는지 물어보세요.'],
      things: { hal: [0, 0], screen: [0, -290], camapp: [-290, 0] }, links: [['hal', 'screen'], ['hal', 'camapp']],
      packets: [...[0, 0.6, 1.2, 1.8].map((t) => image('hal', 'screen', t, t ? '' : '미리보기')), ...[0.3, 1.5].map((t) => image('hal', 'camapp', t, t < 1 ? '분석' : '사진'))],
      cards: [{ title: '함께 쓰는 스트림의 예', cols: ['쓰임', '형식', '크기'], lines: still(['미리보기', 'PRIV', '화면 크기'], ['분석', 'YUV', '화면 크기'], ['사진', 'JPEG', '최대']) }],
    },
    {
      kind: '해결', short: '필요할 때 받기', title: '버퍼는 필요한 순간에 받습니다',
      body: ['요청 여덟 개가 줄 서 있어도, 실제로 이미지를 쓰는 것은 마지막 단계의 두 개뿐일 수 있습니다. 요청마다 버퍼를 미리 주면 여섯 벌이 놀게 됩니다.', 'Android 10부터 HAL은 요청과 버퍼를 따로 다룰 수 있습니다. 필요할 때 <code>requestStreamBuffers</code>로 받으면, 고급 기기에서는 <strong>수백 MB</strong>까지 아낄 수 있습니다.'],
      things: {}, trays: [{ label: '대기 중인 요청', at: [0, 0], lines: Array.from({ length: 8 }, (_, i) => ({ cells: [i + 1], then: [{ at: 0.8, state: i < 2 ? 'new' : 'passed' }] })) }],
      cards: [{ title: '요청 8개일 때 버퍼', cols: ['방식', '버퍼'], lines: timeline([[['요청마다 미리', '8벌'], 0.4, '6벌은 놀고 있음', 'bad'], [['필요할 때 받기', '2벌'], 1.2, '아낌']]) }],
    },
    {
      kind: '요약', short: '정리', title: '큰 것은 두고, 가리키기만 합니다',
      body: ['<dl class="terms"><dt>버퍼와 핸들</dt><dd>이미지는 한 곳에 두고 번호표만 넘깁니다</dd><dt>BufferQueue</dt><dd>몇 개의 버퍼를 돌려 씁니다</dd><dt>펜스</dt><dd>다 채웠다는 신호를 기다렸다 읽습니다</dd><dt>close()</dt><dd>다 쓴 이미지는 꼭 돌려줍니다</dd></dl>', '이 버퍼를 실제로 채우는 곳이 HAL입니다.'],
      ...FLOW, trays: [pool([0, 1, 2].map((i) => ({ cells: [i + 1], then: [{ at: 0.3 + i * 0.6, state: 'checking' }, { at: 1 + i * 0.6, state: 'new' }, { at: 3.6 + i * 0.6, state: '' }] })), '버퍼 3개')],
      packets: frames(1, 3, 0.6),
    },
  ],
};
