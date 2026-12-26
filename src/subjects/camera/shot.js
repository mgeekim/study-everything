import { answer, ask } from '../../story.js';
import { frames, handles, image, legend, marked, press, PREVIEW, row, still, timeline } from './kit.js';

// 화면용과 다른 스트림이 HAL과 카메라 서비스 사이에서 저마다의 길로 간다
const PAIR = [['service', 'hal', -20], ['service', 'hal', 20]];
const BOTH = { ...PREVIEW, links: [['camapp', 'service'], ...PAIR, ['service', 'screen']] };
// 네 장만 보관하므로 앞의 두 장은 버려지고, 다섯째 장이 누른 순간이다
const kept = (i) => ({ at: 0.3 + i * 0.45, then: [...(i < 2 ? [{ at: 2.2 + i * 0.45, state: 'lost', note: '버림' }] : []), ...(i === 4 ? [{ at: 3.4, state: 'new', note: '누른 순간' }] : [])] });

export const shot = {
  id: 'shot',
  title: '사진과 동영상',
  summary: '셔터 지연, ZSL, HDR과 야간 모드, 카메라 확장, 동영상',
  legend,
  steps: [
    {
      kind: '개념', short: '끼워 넣기', title: '미리보기 사이에 사진을 끼웁니다',
      body: ['셔터를 누르면 반복되는 미리보기 요청 사이에 <strong>사진 요청 하나</strong>가 끼어듭니다. 반복 요청보다 먼저 처리됩니다. 그림의 “미리”는 미리보기 요청입니다.', '이 요청은 화질을 우선하고, 받을 곳도 큰 사진용 버퍼입니다. 화면이 멈추지 않도록 미리보기 버퍼도 함께 넣는 것이 보통입니다.'],
      things: {}, trays: [{ label: '요청의 줄', at: [0, 0], lines: ['미리', '미리', '사진', '미리', '미리', '미리'].map((name, i) => ({ cells: [name], at: 0.4 + i * 0.5, state: i === 2 ? 'new' : '' })) }],
      cards: [{ title: '두 종류의 요청', cols: ['', '미리보기', '사진'], lines: still(['템플릿', 'PREVIEW', 'STILL_CAPTURE'], ['크기', '화면 크기', '최대'], ['중요한 것', '속도', '화질']) }],
    },
    {
      kind: '문제', short: '셔터 지연', title: '누른 순간이 아니라 조금 뒤가 찍힙니다',
      body: ['아이가 뛰어오르는 순간 눌렀는데 착지한 모습이 찍혔습니다. 누른 뒤에 요청이 내려가고, 앞선 요청이 끝나고, 그제야 노출이 시작되기 때문입니다.', '이렇게 누른 때와 실제로 찍힌 때의 차이를 <strong>셔터 지연</strong>이라고 합니다. 게다가 화면에 보이는 장면도 이미 조금 전의 것이라 더 늦게 느껴집니다.'],
      ...row('camapp', 'service', 'hal', 'sensor'), packets: [...press(0, '사진 요청'), ask('hal', 'sensor', 2.2, '노출 시작')],
      notes: [{ on: 'camapp', at: 0, until: 1.2, text: '지금 누름' }, { on: 'sensor', at: 3.2, text: '이제야 노출', tone: 'bad' }],
      cards: [{ title: '누른 뒤의 시간', lines: marked([['요청이 내려감', 1, '', 'checking'], ['앞선 요청을 기다림', 2.1, '', 'checking'], ['노출 시작', 3.2, '늦음', 'bad']]) }],
    },
    {
      kind: '해결', short: 'ZSL', title: '이미 찍어 둔 장면에서 고릅니다',
      body: ['<strong>ZSL</strong>(제로 셔터 랙)은 미리보기 중에도 큰 이미지를 계속 찍어 최근 몇 장을 보관합니다. 셔터를 누르면 <strong>누른 순간과 가장 가까운 장</strong>을 골라 사진으로 만듭니다.', '큰 이미지를 계속 찍으니 메모리와 전기를 더 씁니다. 플래시가 필요한 장면에는 쓸 수 없습니다. 이미 지나간 장면에는 플래시를 켤 수 없기 때문입니다.'],
      things: {}, trays: [{ label: '최근 장면', at: [0, 0], lines: [1, 2, 3, 4, 5, 6].map((n, i) => ({ cells: [n], ...kept(i) })) }],
      cards: [{ title: '보관함 (최근 4장)', lines: [1, 2, 3, 4, 5, 6].map((n, i) => ({ text: `${n}번 장면`, ...kept(i) })) }],
    },
    {
      kind: '개념', short: '사진 만들기', title: '사진은 미리보기보다 늦게 나옵니다',
      body: ['큰 사진은 잡음을 더 꼼꼼히 줄이고 JPEG로 압축하느라 시간이 걸립니다. 그래서 앱은 노출이 시작될 때 “찰칵” 소리와 효과를 먼저 냅니다.', '그동안에도 미리보기는 <strong>다른 스트림</strong>이라 계속 흐릅니다. 다만 JPEG처럼 만들기 무거운 형식은 다음 미리보기를 잠깐 늦추기도 합니다. 얼마나 늦어질 수 있는지는 카메라의 설명서(<code>CameraCharacteristics</code>)에 적혀 있습니다.'],
      ...BOTH, packets: [...frames(0, 7, 0.6, '화면용', 'screen', -20), ...frames(2.7, 1, 0, '사진용', 'camapp', 20)],
      cards: [{ title: '사진 한 장의 시간', lines: timeline([['노출', 0.3], ['화질 처리', 1, '', 'checking'], ['JPEG 압축', 2, '', 'checking'], ['앱에 도착', 4.8, '완료']]) }],
    },
    {
      kind: '개념', short: '사진 저장', title: '사진은 앱이 받아서 저장합니다',
      body: ['완성된 사진은 <strong>앱이 받아서 직접 저장합니다</strong>. 카메라 서비스와 HAL은 사진을 만들어 넘겨줄 뿐, 어디에 저장할지는 앱이 정하기 때문입니다. 저장하지 않고 바로 보내는 메신저 앱도 있습니다.', '<strong>썸네일</strong>은 사진을 작게 줄인 그림입니다. 보통 카메라 앱 구석에 최근 사진의 썸네일이 있고, 저장이 끝나면 앱이 방금 찍은 것으로 바꿔 줍니다.'],
      ...row('hal', 'service', 'camapp', 'file'), labels: { file: '사진 파일' }, legend: { write: '번호표, 사진' },
      packets: [...frames(0.2, 1, 0, '사진 번호표', 'camapp'), image('camapp', 'file', 2.8, '사진 저장')],
      cards: [{ title: '카메라 앱이 하는 일', lines: timeline([['사진 받기', 2.3], ['파일로 저장', 3.8], ['썸네일 바꾸기', 4.3]]) }],
    },
    {
      kind: '해결', short: '여러 장 합치기', title: 'HDR과 야간 모드는 여러 장을 합칩니다',
      body: ['창밖은 하얗게, 방 안은 까맣게 나올 때가 있습니다. <strong>HDR</strong>은 밝기를 달리해 여러 장을 찍고, 각 장에서 잘 나온 부분을 합칩니다.', '<strong>야간 모드</strong>도 여러 장을 겹쳐 잡음을 줄입니다. 몇 초가 걸리기도 하니 폰을 움직이지 말아야 합니다.'],
      things: {}, trays: [{ label: '밝기가 다른 세 장', at: [0, 0], lines: timeline([['어둡게', 0.4, '', 'checking'], ['보통', 0.9, '', 'checking'], ['밝게', 1.4, '', 'checking']]).map((l, i) => ({ ...l, tile: ['-', '0', '+'][i] })) }, { label: '합친 사진', at: [62, -170], back: true, lines: [{ cells: ['완성'], tile: '✓', at: 2.4, state: 'new' }] }],
      cards: [{ title: '어느 장에서 가져올까', cols: ['부분', '고른 장'], lines: timeline([[['창밖', '어둡게 찍은 장'], 1.9], [['방 안', '밝게 찍은 장'], 2.2], [['나머지', '보통 장'], 2.5]]) }],
    },
    {
      kind: '개념', short: '카메라 확장', title: '제조사의 기능을 다른 앱도 빌려 씁니다',
      body: ['<strong>카메라 확장</strong>(Extensions)은 제조사가 만든 야간, HDR, 배경 흐리기(보케) 같은 기능을 메신저 같은 다른 앱도 쓰게 해 줍니다. 폰마다 지원하는 것이 달라 먼저 물어봐야 합니다.', '부탁하는 창구는 앱 안의 Camera2 API이고, 합치는 방법은 <strong>제조사 라이브러리</strong>에 있습니다. 이 라이브러리는 앱도 카메라 서비스도 아닌 <strong>별도의 프로세스</strong>에서 실행됩니다. 앱 쪽은 여기서 찍는 법을 받아 카메라 서비스에 세 장을 부탁하고, 받은 장들을 넘겨 합칩니다. 합치는 일을 HAL에 맡기는 폰도 있습니다. 그림에서 HAL은 뺐습니다.'],
      ...row('registry', 'camapp', 'service'), labels: { registry: '카메라 확장' }, legend: handles,
      packets: [ask('camapp', 'registry', 0, '야간 찍는 법?'), answer('registry', 'camapp', 1.2, '세 장 찍기'), ask('camapp', 'service', 2.4, '세 장'), ...[0, 0.3, 0.6].map((d) => image('service', 'camapp', 3.7 + d)), ...[0, 0.3, 0.6].map((d) => image('camapp', 'registry', 5 + d)), image('registry', 'camapp', 7.4, '사진')],
      notes: [{ on: 'registry', at: 6.6, until: 7.4, text: '합치기' }],
      cards: [{ title: '무엇이 어디에 있나', cols: ['하는 일', '있는 곳'], lines: timeline([[['부탁하는 창구', '앱 프로세스'], 0], [['찍기', '카메라 서비스와 HAL'], 3.4], [['합치기', '확장 프로세스'], 6.6]]) }],
    },
    {
      kind: '개념', short: '동영상', title: '동영상은 앱을 거치지 않습니다',
      body: ['녹화할 때는 화면용과 별도로, 이미지를 동영상으로 압축하는 <strong>인코더</strong>의 Surface를 하나 더 둡니다. HAL이 버퍼를 채우면 번호표가 카메라 서비스를 거쳐 인코더로 가므로, 앱이 이미지를 옮기지 않습니다.', '동영상에서는 <strong>일정한 간격</strong>이 중요합니다. 어두워도 1초에 찍는 프레임 수가 달라지지 않게 그 범위를 정해 두고, 초점도 갑자기 바뀌지 않게 부드럽게 맞춥니다.'],
      things: { screen: [0, 0], service: [0, -280], hal: [0, -560], codec: [-290, -280] }, links: [['screen', 'service'], ...PAIR, ['service', 'codec']], legend: handles, packets: [...frames(0, 4, 0.8, '화면용', 'screen', -20), ...frames(0.4, 4, 0.8, '녹화용', 'codec', 20)],
      code: 'r = device.createCaptureRequest(\n  TEMPLATE_RECORD)\nr.addTarget(previewSurface)\nr.addTarget(encoderSurface)\nr.set(CONTROL_AE_TARGET_FPS_RANGE,\n  Range(30, 30))',
    },
    {
      kind: '요약', short: '정리', title: '셔터 한 번에 숨은 일',
      body: ['<dl class="terms"><dt>사진 요청</dt><dd>미리보기 사이에 한 번 끼워 넣습니다</dd><dt>ZSL</dt><dd>이미 찍어 둔 장면에서 골라 지연을 줄입니다</dd><dt>HDR, 야간</dt><dd>여러 장을 찍어 좋은 부분을 합칩니다</dd><dt>동영상</dt><dd>앱을 거치지 않고 인코더로 보내며 간격을 지킵니다</dd></dl>', '지금까지는 카메라가 하나라고 생각했습니다. 요즘 폰에는 여러 개가 있습니다.'],
      ...BOTH, packets: [...frames(0, 5, 0.6, '화면용', 'screen', -20), ...frames(1.5, 1, 0, '사진용', 'camapp', 20)],
    },
  ],
};
