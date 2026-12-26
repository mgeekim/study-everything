import { answer, ask } from '../../story.js';
import { row, stack, still, timeline } from '../kit.js';
import { data, legend } from './kit.js';

const PIPE = row('photos', 'flinger', 'screen');
const beat = (lines) => [{ label: '박자마다 보인 그림 번호', at: [0, 0], lines }];

export const draw = {
  id: 'draw',
  title: '화면이 그려지기까지',
  summary: '크기 재기와 그리기, VSYNC, RenderThread, SurfaceFlinger, 끊김',
  legend: { ...legend, ask: '신호', write: '그림' },
  steps: [
    {
      kind: '개념', short: '1초에 60번', title: '움직임은 빠르게 넘기는 그림입니다',
      body: ['화면은 1초에 60번, 폰에 따라 90번이나 120번 새 그림으로 바뀝니다. 한 장을 <strong>프레임</strong>이라고 합니다.', '60번이면 한 장에 쓸 수 있는 시간은 약 <strong>16.7ms</strong>입니다. 1ms는 1000분의 1초입니다. 이 시간마다 새 그림이 하나씩 준비되어야 움직임이 부드럽습니다. 그림은 앱이 그리고, SurfaceFlinger가 여러 앱의 그림을 한 장으로 합쳐 화면에 내보냅니다.'],
      ...PIPE, packets: [0, 1, 2].flatMap((i) => [data('photos', 'flinger', i * 0.6, `${i + 1}번 그림`), data('flinger', 'screen', 1.2 + i * 0.6, `${i + 1}번 그림`)]),
      cards: [{ title: '한 장에 쓸 수 있는 시간', cols: ['1초에', '한 장'], lines: still(['60번', '16.7ms'], ['90번', '11.1ms'], ['120번', '8.3ms']) }],
    },
    {
      kind: '개념', short: '세 단계', title: '크기를 재고, 놓고, 그립니다',
      body: ['메인 스레드는 사진, 제목, 버튼처럼 화면을 이루는 부품마다 <strong>크기를 재고</strong>, <strong>자리를 정하고</strong>, 무엇을 그릴지 적습니다. 부품 안에 부품이 있으면 안쪽까지 차례로 합니다.', '바뀐 것이 없는 부품은 건너뜁니다. 화면을 만드는 새로운 도구인 Compose에서도 단계의 이름은 다르지만, 화면을 구성하고, 배치하고, 그리는 순서는 비슷합니다.'],
      things: {}, trays: [stack('사진 한 장의 화면', [0, 0], ['배경', '사진', '제목', '버튼'].map((name, i) => ({ cells: [name], then: [{ at: 0.6 + i * 0.5, state: 'checking' }, { at: 1.1 + i * 0.5, state: 'new' }] })))],
      cards: [{ title: '부품마다 하는 일', cols: ['단계', '정하는 것'], lines: timeline([[['measure', '얼마나 큰가'], 0.6], [['layout', '어디에 놓나'], 1.3], [['draw', '무엇을 그리나'], 2]]) }],
    },
    {
      kind: '개념', short: 'VSYNC', title: '화면의 박자에 맞춰 그립니다',
      body: ['아무 때나 그리면 화면이 바뀌는 때와 어긋납니다. 그래서 화면은 한 장을 바꿀 때마다 <strong>VSYNC</strong>라는 신호를 보내고, SurfaceFlinger가 이 박자를 앱에 전합니다.', '앱은 이 신호에 맞춰 터치를 처리하고, 애니메이션을 움직이고, 그리기 시작합니다. 앱에서 이 일을 맡는 것이 <strong>Choreographer</strong>입니다.'],
      ...PIPE, packets: [ask('screen', 'flinger', 0, 'VSYNC'), ask('flinger', 'photos', 1.1, 'VSYNC'), data('photos', 'flinger', 3, '1번 그림'), ask('screen', 'flinger', 4.3, 'VSYNC'), data('flinger', 'screen', 5.5, '1번 그림')],
      cards: [{ title: '신호를 받으면', lines: timeline([['1. 터치 처리', 2.1], ['2. 애니메이션 움직이기', 2.4], ['3. 재고, 놓고, 그리기', 2.7]]) }],
    },
    {
      kind: '개념', short: 'RenderThread', title: '색칠은 GPU에 맡깁니다',
      body: ['메인 스레드는 “여기에 네모, 저기에 글자”라는 <strong>목록</strong>만 만듭니다. 이 목록을 그리기만 맡은 다른 스레드인 <strong>RenderThread</strong>가 받아, 그림을 빨리 그리는 장치인 GPU에 실제로 그리라고 시킵니다.', '색칠하는 동안 메인 스레드는 다음 일을 할 수 있습니다. 완성된 그림은 버퍼에 담깁니다. 버퍼는 화면 크기의 그림 한 장을 담아 두는 메모리입니다.'],
      ...row('photos', 'server', 'isp'), labels: { server: 'RenderThread', isp: 'GPU' }, packets: [data('photos', 'server', 0.2, '목록'), ask('server', 'isp', 1.5, '그리기'), data('isp', 'server', 3.1, '버퍼')],
      cards: [{ title: '그릴 것의 목록 (예)', lines: timeline([['배경을 흰색으로', 1.2], ['사진을 가운데에', 1.5], ['글자 “바다”를 아래에', 1.8]]) }],
    },
    {
      kind: '개념', short: '합치기', title: '여러 앱의 그림을 한 장으로',
      body: ['화면에는 사진 앱만 있지 않습니다. 위쪽의 상태 표시줄과 아래쪽의 내비게이션 버튼은 시스템 UI라는 다른 프로세스가 그립니다.', '<strong>SurfaceFlinger</strong>는 이 프로세스들이 저마다 보낸 버퍼를 한 층씩 <strong>순서대로 겹쳐</strong> 한 장으로 만듭니다. 어느 층이 위인지는 창 관리자가 정합니다.'],
      things: { photos: [0, 0], flinger: [0, -290] }, links: [['photos', 'flinger']], packets: [data('photos', 'flinger', 0.2, '버퍼')],
      trays: [stack('합칠 층', [-310, -310], [{ cells: ['사진 앱'], at: 1.2, state: 'new' }, { cells: ['상태 표시줄'], at: 1.8 }, { cells: ['내비게이션'], at: 2.3 }])],
      cards: [{ title: '아래층부터', cols: ['층', '누가 그렸나'], lines: [{ cells: ['사진 앱', '사진 앱'], at: 1.2, state: 'new', note: '새 그림' }, { cells: ['상태 표시줄', '시스템 UI'], at: 1.8, note: '그대로' }, { cells: ['내비게이션', '시스템 UI'], at: 2.3, note: '그대로' }] }],
    },
    {
      kind: '개념', short: '전용 회로', title: '겹치는 일은 화면 회로가 합니다',
      body: ['층을 겹치는 일까지 GPU로 하면 전기가 더 듭니다. 화면에 그림을 내보내는 회로(화면 회로)는 층 몇 장을 <strong>내보내면서 겹칠</strong> 수 있습니다.', 'SurfaceFlinger는 이 회로를 맡은 <strong>HWC</strong>(하드웨어 컴포저)에 어느 층을 겹칠 수 있는지 묻습니다. 모서리가 둥근 창처럼 화면 회로가 못 맡는 층이 있으면, 그 층만 GPU로 먼저 합칩니다.'],
      ...row('flinger', 'hal', 'screen'), packets: [ask('flinger', 'hal', 0, '맡을 층은?'), answer('hal', 'flinger', 1.4, '2장 가능'), data('flinger', 'hal', 2.8, '겹칠 층'), data('hal', 'screen', 4, '한 장')], notes: [{ on: 'hal', at: 0.1, text: 'HWC' }],
      cards: [{ title: '누가 겹치나 (예)', cols: ['층', '맡은 곳'], lines: timeline([[['사진 앱', '화면 회로'], 2.4], [['상태 표시줄', '화면 회로'], 2.7], [['둥근 창', 'GPU'], 3, '', 'checking']]) }],
    },
    {
      kind: '문제', short: '끊김', title: '늦으면 앞 그림을 한 번 더 보여 줍니다',
      body: ['3번 그림을 그리는 데 25ms가 걸렸다면 16.7ms 마감을 넘깁니다. 화면을 바꿀 때가 되었는데 3번이 아직 없으니, 화면은 <strong>앞의 2번 그림을 다시</strong> 보여 줍니다.', '스크롤하다가 툭 걸리는 느낌이 이것이고, <strong>끊김</strong>(jank)이라고 합니다. 조금만 늦어도 한 박자를 통째로 놓칩니다.'],
      things: {}, trays: beat([1, 2, 2, 3].map((n, i) => ({ cells: [n], at: 0.4 + i * 0.7, state: i === 2 ? 'bad' : 'new' }))),
      cards: [{ title: '박자마다 보인 그림', cols: ['박자', '보인 그림', '그린 시간'], lines: [['첫째', '1번', '1번 9ms'], ['둘째', '2번', '2번 11ms'], ['셋째', '2번', '3번 25ms'], ['넷째', '3번', '-']].map((cells, i) => ({ cells, at: 0.4 + i * 0.7, state: i === 2 ? 'bad' : 'new', note: i === 2 ? '늦음' : '' })) }],
    },
    {
      kind: '요약', short: '정리', title: '박자, 목록, 색칠, 합치기',
      body: ['<dl class="terms"><dt>VSYNC</dt><dd>새 그림을 그리기 시작하라는 화면의 신호</dd><dt>RenderThread</dt><dd>그릴 것의 목록을 받아 GPU에 그리라고 시킵니다</dd><dt>SurfaceFlinger</dt><dd>여러 앱의 그림을 겹칩니다</dd><dt>끊김</dt><dd>마감을 놓쳐 앞 그림을 다시 보여 주는 것</dd></dl>', '이렇게 바쁜 폰도 화면이 꺼지면 쉬어야 합니다. 마지막 레슨은 배터리 이야기입니다.'],
      ...PIPE, packets: [data('photos', 'flinger', 0, '버퍼'), data('flinger', 'screen', 1.3, '한 장'), ask('screen', 'flinger', 2.6, 'VSYNC'), ask('flinger', 'photos', 3.8, 'VSYNC')],
    },
  ],
};
