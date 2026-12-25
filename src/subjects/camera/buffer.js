import { answer, ask } from '../../story.js';
import { frames, image, legend, marked, PREVIEW, row, still, timeline } from './kit.js';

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
      body: ['4000×3000 이미지 한 장은 화면에 흔히 쓰는 YUV 형식으로 약 18MB입니다. 1초에 30장이면 540MB입니다.', '층을 지날 때마다 복사한다면 그 몇 배를 옮겨야 합니다. 느려지고, 뜨거워지고, 배터리가 줄어듭니다.'],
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
      ...row('hal', 'service', 'camapp'), trays: [pool([0, 1, 2].map((i) => ({ cells: [i + 1], then: [{ at: 2.3 + i * 0.7, state: 'bad' }] })), 'ImageReader')],
      packets: [...[0, 1, 2].flatMap((i) => frames(0.2 + i * 0.7, 1, 0, `${i + 1}번`, 'camapp')), { ...image('hal', 'service', 4), stop: 0.15 }],
      notes: [{ on: 'hal', at: 4.2, text: '빈 버퍼가 없음', tone: 'bad' }],
      code: 'val image = reader.acquireLatestImage()\nimage?.use {   // 끝나면 close()\n  analyze(it)\n}',
      cards: [{ title: 'ImageReader (최대 3장)', lines: marked([['1번', 2.3, '앱이 쥐고 있음', 'bad'], ['2번', 3, '앱이 쥐고 있음', 'bad'], ['3번', 3.7, '앱이 쥐고 있음', 'bad']]) }],
    },
    {
      kind: '개념', short: '스트림 조합', title: '함께 받을 이미지의 묶음입니다',
      body: ['앱은 화면, 분석, 사진처럼 여러 스트림을 한 세션에 묶습니다. 이 묶음이 <strong>스트림 조합</strong>입니다. 스트림마다 형식과 크기를 정합니다.', '하나씩은 되는 크기라도 함께는 안 될 수 있습니다. 모든 스트림이 센서, ISP, 메모리의 <strong>처리량을 나눠 쓰기</strong> 때문입니다.'],
      ...PREVIEW,
      packets: [...frames(0, 4, 0.8, '미리보기'), ...frames(0.4, 1, 0, '분석', 'camapp'), ...frames(2, 1, 0, '사진', 'camapp')],
      cards: [{ title: '한 세션의 조합 (예)', cols: ['쓰임', '형식', '크기', '흐름'], lines: still(['미리보기', 'PRIV', '화면 크기', '계속'], ['분석', 'YUV', '화면 크기', '계속'], ['사진', 'JPEG', '최대', '찍을 때만']) }],
    },
    {
      kind: '개념', short: '보장된 조합', title: '등급마다 반드시 되는 조합이 있습니다',
      body: ['안드로이드는 기기 등급마다 <strong>반드시 되는 조합</strong>을 표로 정해 둡니다. 윗등급은 아랫등급의 조합도 모두 됩니다.', '크기는 세 이름으로 적습니다. <code>PREVIEW</code>는 화면 크기와 1080p 중 작은 쪽, <code>RECORD</code>는 녹화할 수 있는 최대, <code>MAXIMUM</code>은 그 형식의 최대입니다.'],
      things: {}, trays: [{ label: '기기 등급', at: [0, 0], stack: true, lines: ['LEGACY', 'LIMITED', 'FULL'].map((name, i) => ({ cells: [name], at: 0.4 + i * 0.7, state: 'new' })) }],
      cards: [{ title: '등급마다 더해지는 조합 (일부)', cols: ['등급', '함께 받는 것'], lines: timeline([[['LEGACY', '화면 + 분석 + 최대 사진'], 0.4], [['LIMITED', '화면 + 녹화 + 녹화 크기 사진'], 1.1], [['FULL', '화면 + 최대 크기 YUV'], 1.8]]) }],
    },
    {
      kind: '해결', short: '조합 확인', title: '표에 없으면 먼저 물어봅니다',
      body: ['표에 없는 조합도 되는 폰이 있습니다. <code>isSessionConfigurationSupported</code>로 물으면 세션을 만들기 전에 <strong>되는지 알 수 있습니다</strong>(Android 10부터). 답하지 못하는 폰도 있습니다.', '안 된다면 크기를 줄이거나, 스트림 수를 줄입니다. 묻지 않고 만들면 <code>onConfigureFailed</code>로 실패할 수 있습니다.'],
      ...row('camapp', 'service', 'hal'),
      packets: [ask('camapp', 'service', 0, '이 조합?'), ask('service', 'hal', 1.1, '이 조합?'), answer('hal', 'service', 2.4, '안 됨'), answer('service', 'camapp', 3.5, '안 됨'), ask('camapp', 'service', 4.9, '줄이면?'), ask('service', 'hal', 6, '줄이면?'), answer('hal', 'service', 7.2, '됨'), answer('service', 'camapp', 8.3, '됨')],
      cards: [{ title: '물어본 조합 (예)', cols: ['화면', '녹화', '사진'], lines: timeline([[['1080p', '4K', '최대'], 4.5, '안 됨', 'bad'], [['1080p', '4K', '4K'], 9.3, '됨']]) }],
    },
    {
      kind: '해결', short: '필요할 때 받기', title: '버퍼는 필요한 순간에 받습니다',
      body: ['요청 여덟 개가 줄 서 있어도, 실제로 이미지를 쓰는 것은 마지막 단계의 두 개뿐일 수 있습니다. 요청마다 버퍼를 미리 주면 여섯 벌이 놀게 됩니다.', 'Android 10부터 HAL은 요청과 버퍼를 따로 다룰 수 있습니다. 필요할 때 <code>requestStreamBuffers</code>로 받으면, 고급 기기에서는 <strong>수백 MB</strong>까지 아낄 수 있습니다.'],
      things: {}, trays: [{ label: '대기 중인 요청', at: [0, 0], lines: Array.from({ length: 8 }, (_, i) => ({ cells: [i + 1], then: [{ at: 0.8, state: i < 2 ? 'new' : 'passed' }] })) }],
      cards: [{ title: '요청 8개일 때 버퍼', cols: ['방식', '버퍼'], lines: timeline([[['요청마다 미리', '8벌'], 0.4, '6벌은 놀고 있음', 'bad'], [['필요할 때 받기', '2벌'], 1.2, '아낌']]) }],
    },
    {
      kind: '요약', short: '정리', title: '큰 것은 두고, 가리키기만 합니다',
      body: ['<dl class="terms"><dt>버퍼와 핸들</dt><dd>이미지는 한 곳에 두고 번호표만 넘깁니다</dd><dt>BufferQueue</dt><dd>몇 개의 버퍼를 돌려 씁니다</dd><dt>펜스</dt><dd>다 채웠다는 신호를 기다렸다 읽습니다</dd><dt>close()</dt><dd>다 쓴 이미지는 꼭 돌려줍니다</dd><dt>스트림 조합</dt><dd>보장된 것을 쓰고, 벗어나면 물어봅니다</dd></dl>', '이 버퍼를 실제로 채우는 곳이 HAL입니다.'],
      ...FLOW, trays: [pool([0, 1, 2].map((i) => ({ cells: [i + 1], then: [{ at: 0.3 + i * 0.6, state: 'checking' }, { at: 1 + i * 0.6, state: 'new' }, { at: 3.6 + i * 0.6, state: '' }] })), '버퍼 3개')],
      packets: frames(1, 3, 0.6),
    },
  ],
};
