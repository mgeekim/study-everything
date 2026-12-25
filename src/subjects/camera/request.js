import { answer, ask } from '../../story.js';
import { handles, image, legend, marked, row, still, timeline } from './kit.js';

const LINE = row('camapp', 'service', 'hal');
const frames = [1, 2, 3, 4, 5, 6];
const flow = (i) => [{ at: 0.4 + i * 0.6, state: 'checking', note: '노출 중' }, { at: 1.6 + i * 0.6, state: 'passed', note: '처리 중' }, { at: 2.8 + i * 0.6, state: 'new', note: '완료' }];

export const request = {
  id: 'request',
  title: '요청과 결과',
  summary: '앱은 한 장마다 주문서를 보내고, 여러 장을 겹쳐서 처리합니다',
  legend,
  steps: [
    {
      kind: '개념', short: '주문서', title: '사진 한 장에 주문서 하나',
      body: ['<code>CaptureRequest</code>는 한 장을 찍기 위한 <strong>주문서</strong>입니다. 노출, 초점, 플래시 같은 설정과 이미지를 받을 곳이 모두 들어 있습니다.', '앱은 직접 찍지 않습니다. 주문서만 보내고, <strong>촬영은 센서가</strong> 합니다. 주문서마다 설정이 따로 적혀 있어, 바로 다음 장을 다른 설정으로 찍어 달라고 할 수 있습니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0.4, '주문서'), ask('service', 'hal', 1.6, '주문서')],
      code: 'val r = device.createCaptureRequest(\n  TEMPLATE_PREVIEW)\nr.addTarget(previewSurface)\nr.set(CONTROL_AF_MODE,\n  CONTROL_AF_MODE_CONTINUOUS_PICTURE)',
      cards: [{ title: '주문서의 내용', cols: ['항목', '값'], lines: still(['초점', '계속 맞추기'], ['노출', '자동'], ['플래시', '끔'], ['받을 곳', '미리보기']) }],
    },
    {
      kind: '개념', short: '템플릿', title: '처음부터 다 적지 않아도 됩니다',
      body: ['설정은 수십 가지가 넘습니다. 그래서 쓰임에 맞는 기본값이 담긴 <strong>템플릿</strong>에서 시작해 필요한 것만 바꿉니다.', '템플릿의 기본값은 그 기기를 가장 잘 아는 <strong>HAL</strong>이 정합니다. 같은 이름의 템플릿이라도 폰마다 값이 다를 수 있습니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0, '미리보기 기본값?'), ask('service', 'hal', 1.1, '미리보기 기본값?'), answer('hal', 'service', 2.3, '기본값'), answer('service', 'camapp', 3.4, '기본값')],
      cards: [{ title: '템플릿', cols: ['TEMPLATE_', '중요한 것'], lines: timeline([[['PREVIEW', '매끄러운 움직임'], 4.4], [['STILL_CAPTURE', '화질'], 4.6], [['RECORD', '일정한 프레임'], 4.8], [['MANUAL', '직접 조절'], 5]]) }],
    },
    {
      kind: '개념', short: '겹쳐서 처리', title: '앞 장이 끝나기 전에 다음 장을 시작합니다',
      body: ['한 장은 노출, 읽기, 처리를 거치느라 여러 프레임만큼 걸립니다. 다 끝난 뒤에 다음 장을 시작하면 미리보기가 뚝뚝 끊깁니다.', '그래서 공장의 컨베이어처럼 <strong>여러 장을 겹쳐</strong> 처리합니다. 이것이 <strong>요청 파이프라인</strong>입니다. 한 장이 오래 걸려도 1초에 30장이 나올 수 있습니다. 대신 순서는 지킵니다.'],
      things: {}, trays: [{ label: '처리 중인 요청', at: [0, 0], lines: frames.map((n, i) => ({ cells: [n], then: flow(i) })) }],
      cards: [{ title: '요청의 상태', cols: ['요청', ''], lines: frames.map((n, i) => ({ cells: [`${n}번`, ''], then: flow(i) })) }],
    },
    {
      kind: '개념', short: '나눠 오는 결과', title: '결과는 여러 번에 나눠 옵니다',
      body: ['앱이 <strong>촬영 요청</strong>을 한 번 보내면 답은 여러 번 옵니다. 센서가 노출을 시작하면 먼저 <strong>셔터 알림</strong>이 옵니다. 셔터 소리나 화면 효과를 내기 좋은 때입니다.', '이어서 설정값 같은 <strong>결과 정보</strong>가 오고, 이미지의 번호표는 다른 길로 따로 도착합니다. 결과 정보와 이미지 중 어느 쪽이 먼저 올지는 정해져 있지 않습니다.'],
      ...LINE, legend: handles, packets: [ask('camapp', 'service', 0, '촬영 요청'), ask('service', 'hal', 1.1, '촬영 요청'), answer('hal', 'service', 2.2, '셔터'), answer('service', 'camapp', 3.2, '셔터'), answer('hal', 'service', 3.8, '결과 정보'), answer('service', 'camapp', 4.8, '결과 정보'), image('hal', 'service', 5, '번호표'), image('service', 'camapp', 6, '번호표')],
      cards: [{ title: '앱이 받는 알림', cols: ['알림', '뜻'], lines: timeline([[['onCaptureStarted', '노출 시작'], 4.2], [['onCaptureCompleted', '결과 정보'], 5.8], [['onImageAvailable', '이미지 도착'], 7]]) }],
    },
    {
      kind: '해결', short: '짝 맞추기', title: '시각으로 짝을 맞춥니다',
      body: ['여러 장이 겹쳐 흐르니, 받은 이미지가 어느 요청의 것인지 알아야 합니다. 같은 요청에서 나온 결과 정보와 이미지에는 <strong>같은 촬영 시각</strong>이 적혀 있습니다.', '이미지의 <code>timestamp</code>와 결과의 <code>SENSOR_TIMESTAMP</code>를 비교하면 됩니다. 도착한 순서로 짐작하지 마세요. 중간에 한 장이 빠지면 모두 어긋납니다.'],
      things: {}, trays: [{ label: '결과 정보', at: [0, -210], back: true, lines: still([100], [133], [166], [200]) }, { label: '이미지', at: [0, 0], lines: still([100], [166], [200]).map((l, i) => ({ ...l, then: [{ at: 0.8 + i * 0.6, state: 'new' }] })) }],
      joins: [{ from: [1, 0], to: [0, 0], at: 0.8 }, { from: [1, 1], to: [0, 2], at: 1.4 }, { from: [1, 2], to: [0, 3], at: 2 }],
      cards: [{ title: '촬영 시각 (간단히 ms로)', cols: ['결과 정보', '이미지'], lines: marked([[['100', '100'], 0.8, '짝'], [['133', '없음'], 2.4, '이미지 빠짐', 'bad'], [['166', '166'], 1.4, '짝'], [['200', '200'], 2, '짝']]) }],
    },
    {
      kind: '문제', short: '바로 안 바뀌는 설정', title: '설정을 바꿔도 다음 장은 그대로입니다',
      body: ['앱이 노출을 바꿨는데 바로 다음에 도착한 이미지는 여전히 어둡습니다. <strong>이미 출발한 요청</strong>들이 먼저 나오기 때문입니다.', '몇 장이 지나야 바뀌는지는 기기마다 다릅니다. “세 장 뒤”라고 정해 두지 말고, 결과 정보에 적힌 <strong>실제 값</strong>을 보고 판단하세요.'],
      things: {}, trays: [{ label: '도착한 이미지', at: [0, 0], lines: frames.map((n, i) => ({ cells: [n], at: 0.5 + i * 0.5, state: i < 3 ? 'passed' : 'new' })) }],
      cards: [{ title: '1번 직후 노출을 바꿨다면', cols: ['장', '실제 노출'], lines: timeline(frames.map((n, i) => [[`${n}번`, i < 3 ? '10ms' : '20ms'], 0.5 + i * 0.5, i < 3 ? '이전 설정' : '바뀜', i < 3 ? 'passed' : 'new'])) }],
    },
    {
      kind: '문제', short: '실패한 한 장', title: '어떤 장은 실패할 수 있습니다',
      body: ['요청 하나가 실패해도 카메라 전체가 멈추는 것은 아닙니다. <code>onCaptureFailed</code>가 그 장이 실패했다고 알려 줍니다.', '결과 정보는 왔는데 이미지만 잃는 경우도 있습니다. 사진을 저장하는 앱이라면 <strong>이미지가 영영 오지 않는 경우</strong>도 처리해야 화면이 “저장 중”에서 멈추지 않습니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0, '사진'), ask('service', 'hal', 1.1, '사진'), answer('hal', 'service', 2.6, '실패'), answer('service', 'camapp', 3.7, '실패')],
      notes: [{ on: 'hal', at: 2.5, text: '이 장은 실패', tone: 'bad' }],
      cards: [{ title: '앱이 받는 실패', cols: ['알림', '잃은 것'], lines: timeline([[['onCaptureFailed', '한 장 전체'], 4.7, '', 'bad'], [['onCaptureBufferLost', '이미지만'], 5, '', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '흐르는 주문서',
      body: ['<dl class="terms"><dt>요청</dt><dd>한 장의 설정과 받을 곳을 담은 주문서</dd><dt>요청 파이프라인</dt><dd>여러 장을 겹쳐, 순서대로 처리합니다</dd><dt>결과</dt><dd>셔터 알림, 결과 정보, 이미지가 나눠 옵니다</dd><dt>짝 맞추기</dt><dd>순서가 아니라 촬영 시각으로 맞춥니다</dd></dl>', '결과 정보와 따로 움직이는 이미지는 어떤 길로 갈까요? 다음 레슨의 주제입니다.'],
      ...LINE, packets: [0, 0.7, 1.4].flatMap((d, i) => [ask('camapp', 'service', d, `${i + 1}번 요청`), ask('service', 'hal', d + 1.1, `${i + 1}번 요청`), answer('hal', 'service', d + 3.6, `${i + 1}번 결과`), answer('service', 'camapp', d + 4.7, `${i + 1}번 결과`)]),
    },
  ],
};
