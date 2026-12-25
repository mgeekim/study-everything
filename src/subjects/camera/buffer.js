import { answer, ask } from '../../story.js';
import { frames, handles, image, legend, marked, PREVIEW, row, STREAMS, timeline } from './kit.js';

const FLOW = { ...row('hal', 'service', 'screen'), legend: handles };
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
      body: ['이미지는 여러 프로세스가 함께 볼 수 있는 <strong>그래픽 버퍼</strong>에 한 번만 씁니다. 층 사이에는 어느 버퍼인지 가리키는 번호표만 오갑니다. 코드에서는 이 번호표를 <strong>핸들</strong>(handle)이라고 부릅니다. HAL이 돌려준 번호표는 카메라 서비스가 화면에 넘깁니다.', '이 버퍼를 마련하는 일은 <strong>Gralloc</strong>이 맡습니다. 카메라가 쓰고 화면이 읽는다는 쓰임을 알려 주면, 양쪽 하드웨어가 모두 다룰 수 있는 메모리를 줍니다.'],
      ...FLOW, trays: [pool([{ cells: [1], then: [{ at: 0.5, state: 'checking' }, { at: 1.8, state: 'new' }] }], '버퍼 1')], packets: frames(1.8, 1, 1, '1번'),
      cards: [{ title: '같은 버퍼, 다른 때', cols: ['누가', '하는 일'], lines: marked([[['HAL', '버퍼에 쓰기'], 0.5, '1번'], [['카메라 서비스', '번호표 넘기기'], 2.8, '1번'], [['화면', '버퍼에서 읽기'], 3.9, '1번']]) }],
    },
    {
      kind: '개념', short: 'BufferQueue', title: '버퍼 몇 개를 돌려 씁니다',
      body: ['<strong>BufferQueue</strong>는 채우는 쪽과 쓰는 쪽 사이의 순환 통로입니다. 카메라 서비스가 빈 버퍼를 꺼내 HAL에 주고, 다 채우면 화면에 넘기고, 화면이 다 쓰면 돌아옵니다. 그림은 1번 버퍼의 한 바퀴를 따라갑니다.', '앱이 준비하는 <code>Surface</code>는 이 통로의 <strong>넣는 쪽 입구</strong>입니다. 미리보기 화면, 사진용 ImageReader, 동영상 인코더가 저마다 통로를 가집니다.'],
      // 빈 버퍼가 가는 길과 채운 버퍼가 오는 길을 나란히 놓는다
      ...FLOW, links: [['hal', 'service', -20], ['hal', 'service', 20], ['service', 'screen', -20], ['service', 'screen', 20]],
      trays: [pool([{ cells: [1], then: [{ at: 1.4, state: 'checking' }, { at: 2.6, state: 'new' }, { at: 5.6, state: '' }] }, { cells: [2] }, { cells: [3] }], '버퍼 3개')],
      packets: [
        { ...image('service', 'hal', 0.4, '빈 1번'), lane: -20 }, { ...image('hal', 'service', 2.6, '채운 1번'), lane: 20 },
        { ...image('service', 'screen', 3.8, '채운 1번'), lane: 20 }, { ...image('screen', 'service', 5.6, '빈 1번'), lane: -20 },
      ],
      notes: [{ on: 'hal', at: 1.4, until: 2.6, text: '채우는 중' }, { on: 'screen', at: 4.8, until: 5.6, text: '읽는 중' }],
      cards: [{ title: '버퍼의 한 바퀴', cols: ['함수', '하는 일'], lines: timeline([[['dequeueBuffer', '서비스가 빈 것 꺼내기'], 0.4], [['queueBuffer', '서비스가 채운 것 넣기'], 3.8], [['acquireBuffer', '화면이 받아서 읽기'], 4.8], [['releaseBuffer', '화면이 돌려주기'], 5.6]]) }],
    },
    {
      kind: '개념', short: '펜스', title: '아직 덜 채운 버퍼도 먼저 보냅니다',
      body: ['HAL은 하드웨어가 버퍼를 다 채우기 전에 결과를 돌려줄 수 있습니다. 대신 “다 되면 알려 줄게”라는 표시인 <strong>펜스</strong>(sync fence)를 붙입니다. 음식이 나오기 전에 먼저 받는 진동벨과 비슷합니다.', '받는 쪽은 펜스의 신호를 확인한 뒤에 읽습니다. 미리 넘겨 두니 다음 준비를 일찍 시작할 수 있어 <strong>기다리는 시간이 줄어듭니다</strong>.'],
      ...FLOW, trays: [pool([{ cells: [1], state: 'checking', then: [{ at: 4, state: 'new' }] }], '버퍼 1')], packets: frames(0.4, 1, 1, '1번+펜스'),
      notes: [{ on: 'screen', at: 2.5, until: 4, text: '신호를 기다림' }, { on: 'screen', at: 4, text: '이제 읽기' }],
      cards: [{ title: '시간 순서', lines: timeline([['번호표와 펜스를 넘김', 0.4], ['하드웨어가 계속 채움', 1.4, '', 'checking'], ['펜스 신호', 4, '다 채움'], ['화면이 읽기 시작', 4.3]]) }],
    },
    {
      kind: '문제', short: '돌려주지 않으면', title: '버퍼를 돌려주지 않으면 멈춥니다',
      body: ['앱이 <code>ImageReader</code>로 받은 이미지를 닫지 않으면 버퍼가 돌아가지 않습니다. 빈 버퍼가 떨어지면 카메라 서비스가 HAL에 건넬 것이 없어 <strong>다음 장을 부탁하지 못하고 멈춥니다</strong>.', '미리보기가 몇 장 나오다 굳는다면 가장 먼저 의심할 부분입니다. 다 쓴 이미지는 반드시 <code>close()</code>하세요. 처리가 느리다면 <code>acquireLatestImage()</code>로 최신 것만 받습니다.'],
      ...row('hal', 'service', 'camapp'), legend: handles, trays: [pool([0, 1, 2].map((i) => ({ cells: [i + 1], then: [{ at: 2.3 + i * 0.7, state: 'bad' }] })), 'ImageReader')],
      packets: [0, 1, 2].flatMap((i) => frames(0.2 + i * 0.7, 1, 0, `${i + 1}번`, 'camapp')),
      notes: [{ on: 'service', at: 4.2, text: '빈 버퍼가 없음', tone: 'bad' }],
      code: 'val image = reader.acquireLatestImage()\nimage?.use {   // 끝나면 close()\n  analyze(it)\n}',
      cards: [{ title: 'ImageReader (최대 3장)', lines: marked([['1번', 2.3, '앱이 쥐고 있음', 'bad'], ['2번', 3, '앱이 쥐고 있음', 'bad'], ['3번', 3.7, '앱이 쥐고 있음', 'bad']]) }],
    },
    {
      kind: '개념', short: '스트림 만들기', title: '받을 곳마다 길을 하나씩 만듭니다',
      body: [
        '카메라 앱은 같은 장면을 여러 곳에 씁니다. 화면에는 작은 이미지를 계속 보여 주고, 사진은 큰 이미지로 저장합니다. 받을 곳마다 길이 하나씩 있고, 이 길이 <strong>스트림</strong>입니다.',
        '앱은 촬영하기 전에 “화면, QR 분석, 사진으로 보내 줘”라고 받을 곳의 목록을 한꺼번에 알려 줍니다. 이것이 여러 스트림을 <strong>한 세션으로 묶는다</strong>는 뜻입니다. 이미지를 하나로 합치는 것이 아닙니다.',
        '목록을 받으면 카메라 서비스가 스트림을 하나씩 만들고, HAL이 그에 맞춰 준비합니다. 스트림은 HAL에서 카메라 서비스를 거쳐 받을 곳까지 이어집니다.',
        '이 길로 가는 것은 이미지가 아니라 <strong>번호표</strong>입니다. 이미지는 공유 메모리에 그대로 있고, 받은 쪽이 번호표를 보고 찾아가 읽습니다.',
      ],
      ...STREAMS,
      cards: [{ title: '앱이 알려 준 목록', cols: ['받을 곳', '크기', '언제'], lines: [[['화면', '작게', '계속'], 3.3, 6.9, '1번 받음'], [['QR 분석', '작게', '계속'], 3.6, 7.7, '2번 받음'], [['사진', '크게', '누를 때만'], 3.9, 8.5, '3번 받음']].map(([cells, ready, got, note]) => ({ cells, then: [{ at: ready, state: 'checking', note: '길 준비됨' }, { at: got, state: 'new', note }] })) }],
    },
    {
      kind: '개념', short: '스트림 조합', title: '함께 받을 스트림의 크기와 형식입니다',
      body: [
        '<strong>스트림 조합</strong>은 한 세션에서 함께 받을 스트림들의 크기와 형식을 모은 것입니다. “화면은 작게, 분석도 작게, 사진은 크게”가 조합 하나입니다.',
        '모두 크게 받을 수는 없습니다. 주방의 불이 세 개뿐이면 큰 냄비를 여러 개 한꺼번에 올릴 수 없는 것과 같습니다. 카메라도 센서와 처리 회로, 메모리를 모든 스트림이 나눠 씁니다.',
        '그래서 안드로이드는 폰의 등급마다 <strong>반드시 되는 조합</strong>을 표로 정해 두었습니다. 표에 없는 조합은 “이것도 되나요?”라고 먼저 물어보고(<code>isSessionConfigurationSupported</code>), 안 되면 크기를 줄이거나 하나를 뺍니다.',
      ],
      ...row('camapp', 'service', 'hal'),
      packets: [
        ask('camapp', 'service', 0, '모두 크게?'), ask('service', 'hal', 1.1, '모두 크게?'), answer('hal', 'service', 2.6, '안 됨'), answer('service', 'camapp', 3.7, '안 됨'),
        ask('camapp', 'service', 5.6, '사진만 크게?'), ask('service', 'hal', 6.7, '사진만 크게?'), answer('hal', 'service', 8.2, '됨'), answer('service', 'camapp', 9.3, '됨'),
      ],
      notes: [{ on: 'camapp', at: 4.7, until: 5.6, text: '크기 줄이기' }],
      cards: [{ title: '어떤 폰의 예', cols: ['화면', '분석', '사진'], lines: [
        { cells: ['크게', '크게', '크게'], then: [{ at: 4.7, state: 'bad', note: '안 됨' }] },
        { cells: ['작게', '작게', '크게'], at: 5.6, then: [{ at: 10.3, state: 'new', note: '됨' }] },
      ] }],
    },
    {
      kind: '해결', short: '필요할 때 받기', title: '버퍼는 필요한 순간에 받습니다',
      body: [
        '미리보기가 끊기지 않게 하려고 요청 여러 개를 미리 줄 세워 둡니다. 하지만 요청이 왔다고 이미지를 담을 버퍼가 바로 필요한 것은 아닙니다. 빛을 모으는 동안 버퍼는 빈 채로 기다리고, 이미지를 <strong>담을 때가 되어야</strong> 쓰입니다.',
        '식당에 비유하면 요청은 주문, 버퍼는 접시입니다. 주문이 여덟 개 밀렸다고 접시 여덟 개를 미리 꺼내 두면 자리만 차지합니다. <strong>지금 음식을 담을 두 개</strong>만 꺼내면 됩니다.',
        'Android 10부터 이 방식을 지원하는 폰이 있습니다. HAL은 요청만 먼저 받아 두고, 담을 때가 되면 카메라 서비스에 “빈 버퍼를 주세요”라고 부탁합니다(<code>requestStreamBuffers</code>). 큰 이미지는 버퍼 하나가 수십 MB라서, 고급 폰에서는 수백 MB까지 아낄 수 있습니다.',
      ],
      ...row('service', 'hal'), legend: handles, trays: [{ label: '줄 선 요청', back: true, at: [-619, -280], lines: Array.from({ length: 8 }, (_, i) => ({ cells: [i + 1], at: 1, then: [{ at: 2.4, state: i < 2 ? 'checking' : 'passed' }, ...(i < 2 ? [{ at: 4.8, state: 'new' }] : [])] })) }],
      packets: [ask('service', 'hal', 0, '요청 1~8번'), ask('hal', 'service', 2.4, '빈 버퍼 2개?'), image('service', 'hal', 3.8, '빈 버퍼 2개')],
      cards: [{ title: '요청 8개에 꺼내 둔 버퍼 (예)', cols: ['방식', '버퍼'], lines: timeline([[['요청마다 미리', '8개'], 1, '6개는 빈 채로 대기', 'bad'], [['필요할 때 받기', '2개'], 4.8, '담는 중인 것만']]) }],
    },
    {
      kind: '요약', short: '정리', title: '큰 것은 두고, 가리키기만 합니다',
      body: ['<dl class="terms"><dt>버퍼와 번호표</dt><dd>이미지는 두고 번호표(핸들)만 넘깁니다</dd><dt>BufferQueue</dt><dd>몇 개의 버퍼를 돌려 씁니다</dd><dt>펜스</dt><dd>다 채웠다는 신호를 기다렸다 읽습니다</dd><dt>close()</dt><dd>다 쓴 이미지는 꼭 돌려줍니다</dd><dt>스트림 조합</dt><dd>무엇을 어떤 크기로 함께 받을지 정한 것</dd></dl>', '이 버퍼를 실제로 채우는 곳이 HAL입니다.'],
      ...FLOW, trays: [pool([0, 1, 2].map((i) => ({ cells: [i + 1], then: [{ at: 0.3 + i * 0.6, state: 'checking' }, { at: 1 + i * 0.6, state: 'new' }, { at: 3.6 + i * 0.6, state: '' }] })), '버퍼 3개')],
      packets: [0, 1, 2].flatMap((i) => frames(1 + i * 0.6, 1, 0, `${i + 1}번`)),
    },
  ],
};
