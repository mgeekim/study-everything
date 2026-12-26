import { answer, ask } from '../../story.js';
import { frames, handles, image, legend, marked, pool, press, row, still, timeline } from './kit.js';

const FLOW = { ...row('hal', 'service', 'screen'), legend: handles };
const LINE = row('camapp', 'service', 'hal');
// 스트림마다 한 줄씩 놓는 블록. 앞줄부터 적는다
const lanes = (rows) => rows.map(([label, lines], i) => ({ label, lines, at: [0, i * -170] }));

export const stream = {
  id: 'stream',
  title: '스트림의 구조',
  summary: '스트림에 적힌 것, 층마다 다른 이름, 세션과 버퍼와 요청의 관계, 입력 스트림',
  legend,
  steps: [
    {
      kind: '개념', short: '스트림의 정체', title: '이미지도 버퍼도 아닌, 길입니다',
      body: [
        '<strong>스트림</strong>은 카메라에서 한곳까지 이미지를 보내는 길 하나입니다. “이 크기와 이 형식으로 여기까지 보내자”라고 미리 정해 둔 약속이기도 합니다.',
        '공장의 컨베이어 벨트를 떠올려 보세요. 벨트가 스트림이라면, 벨트가 돌려 쓰는 상자는 <strong>버퍼</strong>이고, 상자에 담긴 물건이 이미지입니다. 요청은 “물건 하나 만들어 주세요”라는 주문서입니다. 상자와 물건은 계속 바뀌지만 벨트는 그대로 있습니다.',
      ],
      ...FLOW, trays: [pool([0, 1, 2].map((i) => ({ cells: [i + 1], then: [{ at: 0.3 + i * 0.7, state: 'checking' }, { at: 1 + i * 0.7, state: 'new' }, { at: 3.7 + i * 0.7, state: '' }] })), '버퍼 3개')],
      packets: [0, 1, 2].flatMap((i) => frames(1 + i * 0.7, 1, 0, `${i + 1}번 버퍼`)),
      cards: [{ title: '벨트에 비유하면', cols: ['카메라', '공장'], lines: still(['스트림', '벨트'], ['버퍼', '돌려 쓰는 상자'], ['이미지', '상자에 담긴 물건'], ['요청', '주문서']) }],
    },
    {
      kind: '개념', short: '적힌 내용', title: '스트림마다 규격표가 하나 있습니다',
      body: [
        '카메라 서비스는 스트림마다 <strong>규격표</strong>를 적어 HAL에 건넵니다. AOSP 코드에서는 이 규격표의 이름도 <code>Stream</code>입니다. 카드는 화면용 스트림의 규격표에서 중요한 것만 뽑은 예입니다.',
        '번호는 이 스트림을 가리키는 이름표입니다. 방향은 HAL이 이미지를 채워 내보내는지(출력), 받아서 읽는지(입력)를 말합니다. 버퍼의 쓰임에는 화면에 그리는지, 동영상으로 압축하는지가 적힙니다. 그래야 받는 쪽이 읽을 수 있는 메모리를 마련합니다.',
        '화면용은 형식을 “기기에 맞게”라고 비워 두는 일이 많습니다. 그러면 그 폰의 하드웨어가 다루기 좋은 형식으로 정해집니다.',
      ],
      ...row('service', 'hal'), packets: [ask('service', 'hal', 0.4, '0번 규격표')],
      cards: [{ title: '화면용 스트림의 규격표 (예)', cols: ['항목', '코드 이름', '값'], lines: marked([[['번호', 'id', '0번'], 1.4], [['방향', 'streamType', '출력'], 1.7], [['크기', 'width, height', '1920×1080'], 2], [['형식', 'format', '기기에 맞게'], 2.3], [['버퍼의 쓰임', 'usage', '화면에 그림'], 2.6], [['색의 범위', 'colorSpace', '정하지 않음'], 2.9]]) }],
    },
    {
      kind: '개념', short: '층마다 이름', title: '같은 스트림을 층마다 다르게 부릅니다',
      body: [
        '스트림 하나를 세 층이 저마다의 모습으로 갖고 있습니다. 그래서 코드를 읽을 때 이름이 달라 헷갈리기 쉽습니다.',
        '앱에는 스트림이라는 객체가 없습니다. 받을 곳인 <code>Surface</code>를 <code>OutputConfiguration</code>에 담아 넘깁니다. 카메라 서비스는 그것으로 <code>Camera3OutputStream</code> 객체를 만들고 번호를 붙입니다. HAL은 규격표 <code>Stream</code>을 받아 준비한 뒤, 자기 쪽 사정을 <code>HalStream</code>에 적어 답합니다.',
        '카메라 서비스와 HAL은 <strong>번호</strong>로 서로 같은 스트림을 말하는지 압니다. 규격표와 답, 오가는 버퍼에 모두 이 번호가 적혀 있습니다.',
      ],
      ...LINE, packets: [ask('camapp', 'service', 0, 'Surface'), ask('service', 'hal', 2, '0번 규격표'), answer('hal', 'service', 4, '0번의 답')],
      notes: [{ on: 'service', at: 1, until: 2, text: '0번을 붙임' }, { on: 'hal', at: 3, until: 4, text: '준비' }],
      cards: [{ title: '화면용 스트림 하나의 이름들', cols: ['층', '코드 이름'], lines: timeline([[['앱', 'OutputConfiguration'], 0, '받을 곳'], [['서비스', 'Camera3OutputStream'], 1, '0번'], [['HAL', 'Stream'], 3, '0번'], [['HAL의 답', 'HalStream'], 5, '0번']]) }],
    },
    {
      kind: '개념', short: '버퍼의 수', title: '버퍼 몇 개로 돌릴지 정합니다',
      body: [
        '버퍼가 돌아다니는 통로인 BufferQueue는 <strong>스트림마다 따로</strong> 있습니다. 그래서 화면용 버퍼와 사진용 버퍼는 서로 섞이지 않습니다.',
        '몇 개가 필요한지는 양쪽에 물어야 합니다. HAL은 동시에 최대 몇 개를 쥐고 일할지 답하고(<code>maxBuffers</code>), 받는 쪽인 화면은 몇 개를 쥐고 있을지 알려 줍니다. 카메라 서비스는 <strong>두 수를 더해</strong> 통로의 크기를 정합니다. 화면에 고르게 보여 주려고 몇 개를 더 두기도 합니다.',
        '버퍼가 이보다 적으면 양쪽이 다 쥐고 있을 때 빈 버퍼가 없어 멈춥니다.',
      ],
      ...FLOW, legend: { ask: '요청', answer: '결과' }, trays: [{ ...pool(Array.from({ length: 6 }, (_, i) => ({ cells: [i + 1], at: 5.4 + i * 0.12, state: i < 4 ? 'checking' : 'new' })), '화면용 버퍼'), back: true }],
      packets: [ask('service', 'hal', 0, '몇 개?'), answer('hal', 'service', 1.4, '최대 4개'), ask('service', 'screen', 2.8, '몇 개?'), answer('screen', 'service', 4.1, '2개')],
      cards: [{ title: '화면용 스트림의 버퍼 (예)', cols: ['누가 쥐나', '수'], lines: timeline([[['HAL이 채우는 동안', '4개'], 2.4, '', 'checking'], [['화면이 읽는 동안', '2개'], 5.1], [['통로에 둘 버퍼', '6개'], 5.4, '더한 수']]) }],
    },
    {
      kind: '개념', short: '포함 관계', title: '세션 안에 스트림, 스트림 안에 버퍼',
      body: [
        '카메라 하나를 열고 받을 곳을 모두 정하면 <strong>세션</strong>이 하나 생깁니다. 세션 안에는 받을 곳의 수만큼 스트림이 있고, 스트림마다 자기 버퍼가 몇 개씩 있습니다.',
        '버퍼의 크기와 형식은 자기 스트림의 규격을 따릅니다. 그래서 작은 화면용 버퍼에 큰 사진을 담을 수는 없습니다. 자주 쓰는 스트림은 버퍼를 넉넉히 두고, 가끔 쓰는 큰 사진용은 적게 두는 일이 많습니다.',
      ],
      things: {}, trays: lanes([['화면용 버퍼', 6, 0.4], ['분석용 버퍼', 4, 1.3], ['사진용 버퍼', 2, 2.2]].map(([label, count, at]) => [label, Array.from({ length: count }, (_, i) => ({ cells: [i + 1], at: at + i * 0.08, state: 'new' }))])),
      cards: [{ title: '세션 하나의 속 (예)', cols: ['스트림', '크기', '버퍼'], lines: timeline([[['0번 화면용', '1920×1080', '6개'], 0.4], [['1번 분석용', '1280×720', '4개'], 1.3], [['2번 사진용', '4000×3000', '2개'], 2.2]]) }],
    },
    {
      kind: '개념', short: '요청이 고르기', title: '한 장마다 담을 스트림을 고릅니다',
      body: [
        '스트림을 만들어 두었다고 모든 스트림에 늘 이미지가 흐르지는 않습니다. 요청은 한 장을 찍어 달라는 주문서이고, 그 장을 <strong>어느 스트림에 담을지</strong>도 요청에 적습니다. 앱은 <code>addTarget</code>으로 고릅니다.',
        '그림에서는 찍은 네 장을 모두 화면에 보내고, 분석용에는 한 장 걸러 하나, 사진용에는 셔터를 누른 4번 장만 보냅니다. 그래서 같은 세션 안에서도 스트림마다 <strong>이미지가 오는 속도가 다릅니다</strong>.',
      ],
      things: {}, trays: lanes([['화면용', [0, 1, 2, 3]], ['분석용', [0, 2]], ['사진용', [3]]].map(([label, taken]) => [label, [0, 1, 2, 3].map((i) => ({ cells: [i + 1], state: '', then: [{ at: 0.6 + i * 0.8, state: taken.includes(i) ? 'new' : 'passed' }] }))])),
      code: 'val r = device.createCaptureRequest(\n  TEMPLATE_STILL_CAPTURE)\nr.addTarget(previewSurface)\nr.addTarget(jpegSurface)',
      cards: [{ title: '찍은 장마다 담은 스트림', cols: ['장', '담은 스트림'], lines: timeline([[['1번', '화면, 분석'], 0.6], [['2번', '화면'], 1.4], [['3번', '화면, 분석'], 2.2], [['4번', '화면, 사진'], 3]]) }],
    },
    {
      kind: '개념', short: '갈라지는 곳', title: '한 번 찍어 여러 크기로 만듭니다',
      body: [
        '한 요청에 스트림을 둘 적었다고 센서가 두 번 찍지는 않습니다. 센서는 <strong>한 번만</strong> 찍고, 보통 ISP(이미지 처리 장치)가 그 한 장을 스트림마다 정해진 크기와 형식으로 만들어 각 버퍼에 씁니다.',
        '한 장에서 나왔으므로 두 버퍼의 촬영 시각은 같습니다. 하지만 <strong>끝나는 때는 다릅니다</strong>. 작은 화면용은 금방 되고, 큰 사진용은 다듬고 압축하느라 늦습니다. 화면용은 사진용을 기다리지 않고 먼저 나갑니다.',
      ],
      ...row('sensor', 'isp'), trays: [{ label: '공유 메모리', back: true, at: [-250, -280], lines: [
        { cells: ['화면'], then: [{ at: 1.6, state: 'checking' }, { at: 2.4, state: 'new' }] },
        { cells: ['사진'], then: [{ at: 1.6, state: 'checking' }, { at: 4.4, state: 'new' }] },
      ] }],
      packets: [image('sensor', 'isp', 0.4, 'RAW')],
      notes: [{ on: 'sensor', at: 0, until: 1.2, text: '한 번 찍음' }],
      cards: [{ title: '4번 장에서 나온 두 이미지 (예)', cols: ['스트림', '크기'], lines: [[['화면용', '1920×1080'], 2.4, '먼저 끝남'], [['사진용', '4000×3000'], 4.4, '나중에 끝남']].map(([cells, at, note]) => ({ cells, then: [{ at: 1.6, state: 'checking', note: '만드는 중' }, { at, state: 'new', note }] })) }],
    },
    {
      kind: '문제', short: '하나 더하려면', title: '쓰는 도중에 하나만 끼우지 못합니다',
      body: [
        '미리보기를 보다가 동영상용 스트림이 필요해졌습니다. HAL은 센서를 읽는 방식과 처리 단계를 <strong>스트림 목록 전체</strong>에 맞춰 준비해 둔 상태라, 하나가 늘면 전체를 다시 따져야 합니다.',
        '그래서 앱은 새 목록으로 세션을 다시 만듭니다. 카메라 서비스는 진행 중이던 장이 모두 끝나면 새 목록을 통째로 HAL에 건넵니다. 그대로 남은 스트림은 번호를 이어 씁니다. 이 동안 미리보기가 잠깐 멈춥니다.',
        '스트림은 그대로 두고 <strong>받을 곳만</strong> 더할 수도 있습니다. 세션을 만들기 전에 <code>enableSurfaceSharing</code>을 불러 두면, 크기와 형식이 같은 Surface를 나중에 더할 수 있습니다.',
      ],
      ...LINE, legend: handles, packets: [...press(0, '새 목록').map((p, i) => (i ? { ...p, at: 3.2, end: 4.2 } : p)), image('hal', 'service', 0.6, '마지막 장'), answer('hal', 'service', 5.8, '준비됨'), answer('service', 'camapp', 7, '준비됨')],
      notes: [{ on: 'service', at: 1.7, until: 3.2, text: '모두 끝남' }, { on: 'hal', at: 4.2, until: 5.8, text: '다시 준비' }],
      cards: [{ title: '건네는 스트림 목록', cols: ['번호', '스트림'], lines: marked([[['0번', '화면용'], 4.2, '이어 씀', ''], [['1번', '사진용'], 4.2, '이어 씀', '']]).concat({ cells: ['2번', '동영상용'], at: 1, state: 'checking', note: '새로 더함', then: [{ at: 5.8, state: 'new', note: '준비됨' }] }) }],
    },
    {
      kind: '개념', short: '입력 스트림', title: '거꾸로 카메라에 넣는 길도 있습니다',
      body: [
        '지금까지 본 것은 모두 HAL이 이미지를 내보내는 출력 스트림입니다. 반대로 앱이 갖고 있던 이미지를 HAL에 넣는 길이 <strong>입력 스트림</strong>입니다. 센서로 새로 찍는 대신, 이미 찍은 이미지를 다시 다듬을 때 씁니다. 이것을 <strong>재처리</strong>라고 합니다.',
        '앱은 방금 받아 둔 큰 이미지 중 마음에 드는 장을 넣고, HAL은 잡음을 줄여 사진용 출력 스트림으로 내보냅니다. 입력 스트림은 세션에 하나까지만 둘 수 있고, 다시 다듬은 결과를 받을 출력 스트림이 꼭 있어야 합니다. 지원하지 않는 폰도 있습니다.',
      ],
      ...LINE, legend: handles, links: [['camapp', 'service', -24], ['service', 'hal', -24], ['camapp', 'service', 24], ['service', 'hal', 24]],
      packets: [{ ...image('camapp', 'service', 0.2, '찍어 둔 장'), lane: -24 }, { ...image('service', 'hal', 1.3, '찍어 둔 장'), lane: -24 }, { ...image('hal', 'service', 3.8, '다듬은 사진'), lane: 24 }, { ...image('service', 'camapp', 4.9, '다듬은 사진'), lane: 24 }],
      notes: [{ on: 'hal', at: 2.3, until: 3.8, text: '다시 다듬기' }],
      cards: [{ title: '두 방향', cols: ['스트림', 'HAL이 하는 일'], lines: timeline([[['입력', '버퍼에서 읽기'], 2.3, '하나까지', 'checking'], [['출력', '버퍼에 채우기'], 3.8, '하나 이상']]) }],
    },
    {
      kind: '요약', short: '정리', title: '세션, 스트림, 버퍼, 요청',
      body: [
        '<dl class="terms"><dt>세션</dt><dd>함께 쓸 스트림을 정해 준비한 상태</dd><dt>스트림</dt><dd>크기와 형식이 정해진, 받을 곳 하나까지의 길</dd><dt>버퍼</dt><dd>스트림마다 몇 개씩 돌려 쓰는 그릇</dd><dt>요청</dt><dd>한 장의 설정과 담을 스트림을 적은 주문서</dd><dt>입력 스트림</dt><dd>찍어 둔 이미지를 HAL에 다시 넣는 길</dd></dl>',
        '이 버퍼를 실제로 채우는 곳이 HAL입니다. 다음 레슨에서 봅니다.',
      ],
      ...LINE, packets: [...press(0, '스트림 목록'), answer('hal', 'service', 2.6, '준비됨'), answer('service', 'camapp', 3.7, '준비됨'), ...press(5, '요청')],
      cards: [{ title: '큰 것부터', cols: ['무엇', '몇 개'], lines: still(['세션', '카메라마다 하나'], ['스트림', '받을 곳마다 하나'], ['버퍼', '스트림마다 몇 개'], ['요청', '한 장마다 하나']) }],
    },
  ],
};
