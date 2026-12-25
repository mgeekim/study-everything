import { answer, ask } from '../../story.js';
import { fork, frames, LAYERS, legend, marked, PREVIEW, process, row, still, timeline, tower } from './kit.js';

const JOB = { 앱: '화면과 버튼', 'Camera2 API': '앱이 부르는 함수', 서비스: '검사하고 나눠 주기', HAL: '제조사가 채우는 부분', 커널: '드라이버로 부품 제어', 하드웨어: '렌즈, 센서, 처리 회로' };
const PATH = row('camapp', 'service', 'hal', 'sensor');

export const map = {
  id: 'map',
  title: '한눈에 보는 카메라 시스템',
  summary: '앱, Camera2 API, 카메라 서비스, HAL, 하드웨어가 하는 일',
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
      body: ['안드로이드는 앱과 하드웨어 사이에 층을 둡니다. 각 층은 <strong>바로 아래층에만</strong> 부탁합니다.', '위쪽은 모든 폰에서 같고, 아래쪽만 제조사가 자기 하드웨어에 맞게 만듭니다. 제조사가 채우는 층이 <strong>HAL</strong>(하드웨어 추상화 계층)입니다. 앱은 폰이 달라져도 같은 함수를 부릅니다.'],
      things: {}, trays: [{ ...tower()[0], lines: LAYERS.map((name, i) => ({ cells: [name], at: 0.4 + i * 0.45, state: 'new' })) }],
      cards: [{ title: '위에서부터', cols: ['층', '하는 일'], lines: LAYERS.toReversed().map((name, i) => ({ cells: [name, JOB[name]], at: 0.4 + (5 - i) * 0.45 })) }],
    },
    {
      kind: '개념', short: '어디서 실행되나', title: '층마다 사는 곳이 다릅니다',
      body: ['따로 실행되는 프로그램 하나를 <strong>프로세스</strong>라고 합니다. 앱과 Camera2 API는 앱 프로세스에서, 카메라 서비스는 <code>cameraserver</code>라는 별도 프로세스에서 실행됩니다. HAL도 보통 또 다른 프로세스입니다.', '프로세스가 나뉘어 있어 한 곳이 죽어도 나머지가 함께 죽지 않고, <strong>각자 필요한 권한만</strong> 가집니다. 부품을 움직이는 코드인 드라이버는 운영체제의 중심인 커널 안에서 돕니다. 그림에서는 드라이버를 줄이고 HAL과 센서를 바로 이었습니다.'],
      ...PATH, zones: [process('앱 프로세스', 0), process('cameraserver', 1), process('HAL 프로세스', 2)],
      packets: [ask('camapp', 'service', 0.3, '촬영 요청'), ask('service', 'hal', 1.5, '촬영 요청'), ask('hal', 'sensor', 2.7, '설정')],
      cards: [{ title: '누가 만드나', cols: ['층', '만드는 곳'], lines: still(['앱', '앱 개발자'], ['Camera2 API, 서비스', '안드로이드'], ['HAL, 드라이버', '제조사와 칩 회사']) }],
    },
    {
      kind: '개념', short: '요청과 결과', title: '요청이 내려가고 결과가 올라옵니다',
      body: ['앱은 “이 설정으로 한 장 찍어 줘”라는 <strong>요청</strong>을 보냅니다. 요청은 층을 따라 센서까지 내려갑니다.', '찍고 나면 실제로 쓰인 노출, 초점 같은 <strong>결과 정보</strong>가 거꾸로 올라옵니다. 요청 하나에 결과 하나가 짝을 이룹니다.'],
      ...PATH, packets: [ask('camapp', 'service', 0, '한 장'), ask('service', 'hal', 1.1, '한 장'), ask('hal', 'sensor', 2.2, '노출 시작'), answer('sensor', 'hal', 3.5, '찍은 값'), answer('hal', 'service', 4.6, '결과 정보'), answer('service', 'camapp', 5.7, '결과 정보')],
      cards: [{ title: '지나는 이름', cols: ['층', '이름'], lines: timeline([[['앱', 'CaptureRequest'], 0.2, '요청'], [['HAL', 'processCaptureRequest'], 2.1], [['HAL', 'processCaptureResult'], 4.5], [['앱', 'CaptureResult'], 6.7, '결과']]) }],
    },
    {
      kind: '개념', short: '이미지의 길', title: '이미지는 앱을 거치지 않아도 됩니다',
      body: ['미리보기를 1초에 30장씩 층마다 복사하면 너무 느립니다. 큰 이미지는 <strong>공유 메모리(버퍼)</strong>에 그대로 두고, “몇 번 버퍼인지” 적은 <strong>번호표</strong>만 넘깁니다.', 'HAL이 버퍼를 채우면 번호표는 카메라 서비스로 돌아오고, 서비스가 화면에 넘깁니다. 센서와 화면을 바로 이은 그림은 이 걸음을 줄인 것입니다.', '그림의 “화면”은 앱의 창이 아니라, 이미지를 받아 디스플레이에 보여 주는 <strong>시스템</strong>입니다. 앱은 창에 자리만 마련하고, 시스템이 그 자리에 이미지를 겹쳐 보여 줍니다. 그래서 우리 눈에는 앱 안에 떠 있는 것처럼 보입니다.'],
      ...PREVIEW,
      packets: [ask('camapp', 'service', 0, '반복 요청'), ask('service', 'hal', 1.1, '반복 요청'), ...frames(2.3, 3, 0.8, '번호표')],
      cards: [{ title: '미리보기 한 장', cols: ['누가', '하는 일'], lines: timeline([[['HAL', '버퍼에 이미지를 채움'], 2.3], [['카메라 서비스', '번호표를 받아 넘김'], 3.3], [['화면', '버퍼를 읽어 보여 줌'], 4.4]]) }],
    },
    {
      kind: '개념', short: '프레임워크', title: '카메라도 프레임워크의 일부입니다',
      body: ['<strong>안드로이드 프레임워크</strong>는 화면, 알림, 위치처럼 앱이 쓰는 기능을 제공하는 부분입니다. 그중 카메라를 맡은 부분이 <strong>카메라 프레임워크</strong>이고, Camera2 API와 카메라 서비스로 이루어집니다.', '둘은 사는 곳이 다릅니다. API는 앱 프로세스 안에, 서비스는 <code>cameraserver</code>에 있습니다. 그래서 이 주제에서는 둘을 나눠 그립니다. 자리가 모자라면 Camera2 API를 줄이고 앱과 카메라 서비스를 바로 잇습니다.'],
      things: {}, trays: tower('Camera2 API', '서비스'),
      cards: [{ title: '카메라 프레임워크', cols: ['이름', '사는 곳'], lines: [{ cells: ['Camera2 API', '앱 프로세스'], state: 'new' }, { cells: ['카메라 서비스', 'cameraserver'], state: 'new' }] }],
    },
    {
      kind: '요약', short: '정리', title: '카메라 시스템의 지도',
      body: ['<dl class="terms"><dt>앱</dt><dd>무엇을 찍고 어디로 보낼지 정합니다</dd><dt>카메라 프레임워크</dt><dd>Camera2 API와 카메라 서비스. 부탁을 받아 검사하고 순서를 정합니다</dd><dt>HAL</dt><dd>공통 요청을 제조사의 하드웨어에 맞게 옮깁니다</dd><dt>커널과 하드웨어</dt><dd>실제로 빛을 받아 이미지를 만듭니다</dd></dl>', '층을 하나씩 보기 전에, 자주 나오는 용어부터 익힙니다.'],
      ...PATH, packets: [ask('camapp', 'service', 0, '촬영 요청'), ask('service', 'hal', 1.1, '촬영 요청'), ask('hal', 'sensor', 2.2, '설정'), answer('sensor', 'hal', 3.4, '찍은 값'), answer('hal', 'service', 4.5, '결과 정보'), answer('service', 'camapp', 5.6, '결과 정보')],
    },
  ],
};
