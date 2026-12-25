import { answer, ask } from '../../story.js';
import { fork, image, LAYERS, legend, marked, PREVIEW, process, row, still, timeline, tower } from './kit.js';

const JOB = { 앱: '화면과 버튼', 프레임워크: '앱이 부르는 카메라 API', 서비스: '검사하고 나눠 주기', HAL: '제조사가 채우는 부분', 커널: '하드웨어를 직접 제어', 하드웨어: '렌즈, 센서, ISP' };
const PATH = row('camapp', 'service', 'hal', 'sensor');

export const map = {
  id: 'map',
  title: '한눈에 보는 카메라 시스템',
  summary: '앱, 프레임워크, 서비스, HAL, 하드웨어가 하는 일',
  legend,
  steps: [
    {
      kind: '문제', short: '제각각인 카메라', title: '폰마다 카메라가 다릅니다',
      body: ['폰마다 센서도, 렌즈 수도, 제어하는 방법도 다릅니다. 앱이 센서를 직접 다뤄야 한다면 <strong>폰마다 다른 코드</strong>가 필요합니다.', '새 폰이 나올 때마다 앱을 고쳐야 하고, 앱 하나의 실수가 하드웨어를 망가뜨릴 수도 있습니다.'],
      ...fork('camapp', 'sensor', 'sensorB'), labels: { sensor: '폰 A의 센서', sensorB: '폰 B의 센서' },
      packets: [ask('camapp', 'sensor', 0, 'A 방식'), { ...ask('camapp', 'sensorB', 1.4, 'A 방식'), stop: 0.6 }],
      notes: [{ on: 'sensorB', at: 2, text: '알아듣지 못함', tone: 'bad' }],
      cards: [{ title: '앱이 알아야 할 것', cols: ['기기', '제어 방법'], lines: marked([[['폰 A', 'A 방식'], 1, '맞음'], [['폰 B', 'B 방식'], 2, '안 맞음', 'bad']]) }],
    },
    {
      kind: '해결', short: '층으로 나누기', title: '역할을 여섯 층으로 나눕니다',
      body: ['안드로이드는 앱과 하드웨어 사이에 층을 둡니다. 각 층은 <strong>바로 아래층에만</strong> 부탁합니다.', '위쪽은 모든 폰에서 같고, 아래쪽만 제조사가 자기 하드웨어에 맞게 만듭니다. 앱은 폰이 달라져도 같은 API를 씁니다.'],
      things: {}, trays: [{ ...tower()[0], lines: LAYERS.map((name, i) => ({ cells: [name], at: 0.4 + i * 0.45, state: 'new' })) }],
      cards: [{ title: '위에서부터', cols: ['층', '하는 일'], lines: LAYERS.toReversed().map((name, i) => ({ cells: [name, JOB[name]], at: 0.4 + (5 - i) * 0.45 })) }],
    },
    {
      kind: '개념', short: '어디서 실행되나', title: '층마다 사는 곳이 다릅니다',
      body: ['앱과 프레임워크 API는 앱 프로세스에서, 카메라 서비스는 <code>cameraserver</code>라는 별도 프로세스에서 실행됩니다. HAL도 보통 또 다른 프로세스입니다.', '프로세스가 나뉘어 있어 한 곳이 죽어도 나머지가 함께 죽지 않고, <strong>각자 필요한 권한만</strong> 가집니다. 드라이버는 커널 안에서 돕니다.'],
      ...PATH, zones: [process('앱 프로세스', 0), process('cameraserver', 1), process('HAL 프로세스', 2)],
      packets: [ask('camapp', 'service', 0.3), ask('service', 'hal', 1.5), ask('hal', 'sensor', 2.7)],
      cards: [{ title: '누가 만드나', cols: ['층', '만드는 곳'], lines: still(['앱', '앱 개발자'], ['프레임워크, 서비스', '안드로이드'], ['HAL, 드라이버', '제조사와 칩 회사']) }],
    },
    {
      kind: '개념', short: '요청과 결과', title: '요청이 내려가고 결과가 올라옵니다',
      body: ['앱은 “이 설정으로 한 장 찍어 줘”라는 <strong>요청</strong>을 보냅니다. 요청은 층을 따라 센서까지 내려갑니다.', '찍고 나면 실제로 쓰인 노출, 초점 같은 <strong>결과 정보</strong>가 거꾸로 올라옵니다. 요청 하나에 결과 하나가 짝을 이룹니다.'],
      ...PATH, packets: [ask('camapp', 'service', 0, '한 장'), ask('service', 'hal', 1.1), ask('hal', 'sensor', 2.2, '노출 시작'), answer('sensor', 'hal', 3.5), answer('hal', 'service', 4.6), answer('service', 'camapp', 5.7, '결과 정보')],
      cards: [{ title: '지나는 이름', cols: ['층', '이름'], lines: timeline([[['앱', 'CaptureRequest'], 0.2, '요청'], [['HAL', 'processCaptureRequest'], 2.1], [['HAL', 'processCaptureResult'], 4.5], [['앱', 'CaptureResult'], 6.7, '결과']]) }],
    },
    {
      kind: '개념', short: '이미지의 길', title: '이미지는 앱을 거치지 않아도 됩니다',
      body: ['미리보기를 1초에 30장씩 층마다 복사하면 너무 느립니다. 그래서 큰 이미지는 <strong>공유 메모리(버퍼)</strong>에 담고, 층 사이에는 “어느 버퍼인지”만 주고받습니다.', '미리보기는 앱의 코드가 그림을 한 장씩 만지지 않아도 화면에 나옵니다. 앱은 처음에 <strong>어디로 보낼지</strong>만 정해 둡니다.'],
      ...PREVIEW,
      packets: [ask('camapp', 'service', 0, '반복 요청'), ask('service', 'hal', 1.1), ...[2.3, 2.9, 3.5, 4.1, 4.7].map((t) => image('hal', 'screen', t, t === 2.3 ? '이미지' : '')), answer('hal', 'service', 2.6, '결과 정보'), answer('service', 'camapp', 3.7)],
      cards: [{ title: '오가는 것의 크기', cols: ['무엇', '크기'], lines: still(['요청, 결과 정보', '작음'], ['이미지', '수 MB 이상']) }],
    },
    {
      kind: '개념', short: 'FW의 두 뜻', title: 'FW는 두 가지 뜻으로 쓰입니다',
      body: ['카메라 문서에서 <strong>FW</strong>는 문맥에 따라 다릅니다. 앱 바로 아래의 <strong>프레임워크</strong>(framework)일 수도 있고, 센서나 ISP 같은 부품 안에서 도는 <strong>펌웨어</strong>(firmware)일 수도 있습니다.', '이 주제에서는 줄여 쓰지 않고 “프레임워크”와 “펌웨어”로 나눠 부릅니다. 펌웨어는 하드웨어 레슨에서 다룹니다.'],
      things: {}, trays: tower('프레임워크', '하드웨어'),
      cards: [{ title: 'FW가 가리키는 것', cols: ['이름', '있는 곳'], lines: [{ cells: ['프레임워크', '안드로이드'], state: 'new' }, { cells: ['펌웨어', '카메라 부품 안'], state: 'new' }] }],
    },
    {
      kind: '요약', short: '정리', title: '카메라 시스템의 지도',
      body: ['<dl class="terms"><dt>앱</dt><dd>무엇을 찍고 어디로 보낼지 정합니다</dd><dt>프레임워크와 서비스</dt><dd>공통 API를 주고, 검사하고, 순서를 정합니다</dd><dt>HAL</dt><dd>공통 요청을 제조사의 하드웨어에 맞게 옮깁니다</dd><dt>커널과 하드웨어</dt><dd>실제로 빛을 받아 이미지를 만듭니다</dd></dl>', '이제 맨 위의 앱부터 한 층씩 내려갑니다.'],
      ...PATH, packets: [ask('camapp', 'service', 0), ask('service', 'hal', 1.1), ask('hal', 'sensor', 2.2), answer('sensor', 'hal', 3.4), answer('hal', 'service', 4.5), answer('service', 'camapp', 5.6)],
    },
  ],
};
