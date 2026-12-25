import { answer, ask } from '../../story.js';
import { frames, handles, image, legend, marked, row, still, timeline } from './kit.js';

const PATH = row('camapp', 'service', 'hal', 'sensor');
// 센서와 HAL 사이에는 이미지가, 그 위로는 번호표가 간다
const mixed = { ...legend, write: '이미지, 번호표' };

export const debug = {
  id: 'debug',
  title: '문제 찾기와 성능',
  summary: '어느 층에서 막혔는지 좁히고, 재고, 시험합니다',
  legend,
  steps: [
    {
      kind: '문제', short: '어디서 막혔나', title: '검은 화면만 나옵니다',
      body: ['검은 화면의 원인은 어느 층에나 있을 수 있습니다. 아무 데나 고치기 전에 <strong>어디까지 갔는지</strong>부터 확인합니다.', '요청이 서비스에 왔는지, HAL까지 갔는지, 결과가 돌아왔는지 차례로 봅니다. 마지막으로 정상인 층과 처음으로 이상한 층 <strong>사이</strong>에 원인이 있습니다.'],
      ...PATH, packets: [ask('camapp', 'service', 0, '요청'), ask('service', 'hal', 1.1, '요청'), { ...ask('hal', 'sensor', 2.2, '설정'), stop: 0.5 }],
      notes: [{ on: 'hal', at: 2.7, text: '여기까지 옴', tone: 'bad' }],
      cards: [{ title: '차례로 확인', cols: ['층', '볼 것'], lines: marked([[['앱', 'onOpened가 왔나'], 0.4, '정상'], [['서비스', '요청이 쌓였나'], 1.2, '정상'], [['HAL', '결과를 보냈나'], 2.7, '없음', 'bad'], [['센서', '프레임이 나왔나'], 3.2, '확인 필요', 'checking']]) }],
    },
    {
      kind: '해결', short: '상태 보기', title: '서비스에게 지금 상태를 묻습니다',
      body: ['<code>dumpsys media.camera</code>는 카메라 목록, 누가 쓰고 있는지, 최근 열고 닫은 기록, 스트림 상태를 보여 줍니다.', 'Android 13부터는 <code>watch</code>로 설정값이 바뀌는 것을 실시간으로 볼 수 있습니다. <code>3a</code>라고 적으면 초점, 노출, 색 항목을 한꺼번에 봅니다.'],
      ...row('laptop', 'service'), packets: [ask('laptop', 'service', 0, 'dumpsys'), answer('service', 'laptop', 1.6, '상태')],
      code: 'adb shell dumpsys media.camera\n\nadb shell cmd media.camera watch start \\\n  -m 3a\nadb shell cmd media.camera watch live',
      cards: [{ title: 'watch에서 보이는 것', cols: ['', '값'], lines: timeline([[['REQ afMode', 'CONTINUOUS_PICTURE'], 2.6], [['RES aeState', 'SEARCHING'], 2.9, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '오류 코드', title: '오류 코드가 층을 알려 줍니다',
      body: ['<code>onError</code>에는 숫자가 함께 옵니다. 이름을 보면 <strong>누구의 문제인지</strong> 짐작할 수 있습니다.', '다른 앱이 쓰는 중이라면 기다렸다가, 기기나 서비스의 오류라면 닫고 다시 여는 것이 기본입니다. 오류가 온 <code>CameraDevice</code>는 다시 쓸 수 없습니다.'],
      ...PATH, packets: [ask('camapp', 'service', 0, '열기'), ask('service', 'hal', 1.1, '열기'), answer('hal', 'service', 2.5, '오류'), answer('service', 'camapp', 3.7, 'onError')],
      notes: [{ on: 'hal', at: 2.3, text: '심각한 오류', tone: 'bad' }],
      cards: [{ title: 'ERROR_…', cols: ['코드', '뜻'], lines: still(['CAMERA_IN_USE', '다른 앱이 사용 중'], ['MAX_CAMERAS_IN_USE', '너무 많이 열림'], ['CAMERA_DISABLED', '정책으로 막힘'], ['CAMERA_DEVICE', '기기의 오류'], ['CAMERA_SERVICE', '서비스의 오류']).map((l, i) => (i === 3 ? { ...l, then: [{ at: 4.7, state: 'bad' }] } : l)) }],
    },
    {
      kind: '문제', short: '굳는 화면', title: '몇 장 나오다 화면이 굳습니다',
      body: ['처음 몇 장은 정상이라면 여는 과정은 문제가 없습니다. <strong>돌아와야 할 버퍼</strong>가 돌아오지 않는 경우가 많습니다.', '앱이 이미지를 닫지 않았는지 먼저 보고, 아니라면 HAL이 결과나 버퍼를 돌려주지 않은 요청이 있는지 봅니다. 하나만 빠져도 그 뒤의 요청이 줄줄이 기다립니다.'],
      ...row('hal', 'service', 'camapp'), legend: handles, trays: [{ label: '버퍼 4개', at: [-371, -280], lines: [1, 2, 3, 4].map((n, i) => ({ cells: [n], then: [{ at: 2.3 + i * 0.6, state: 'bad' }] })) }],
      packets: [1, 2, 3, 4].flatMap((n, i) => frames(0.2 + i * 0.6, 1, 0, `${n}번`, 'camapp')),
      notes: [{ on: 'service', at: 4.3, text: '빈 버퍼가 없음', tone: 'bad' }],
      cards: [{ title: '의심할 순서', lines: timeline([['앱이 Image를 닫았나', 4.3, '먼저', 'checking'], ['HAL이 버퍼를 돌려줬나', 4.7, '다음', 'checking'], ['센서가 멈췄나', 5.1, '그다음', 'checking']]) }],
    },
    {
      kind: '개념', short: '느린 시작', title: '첫 화면까지의 시간을 나눠 잽니다',
      body: ['“카메라가 늦게 켜져요”를 고치려면 먼저 나눠야 합니다. 열기, 스트림 설정, 첫 이미지 중 <strong>어디가 긴지</strong>에 따라 고칠 층이 다릅니다.', '<strong>Perfetto</strong>로 기록하면 앱, 서비스, HAL이 한 시간 축에 나란히 보입니다. 앱에서는 화면 준비와 카메라 열기를 동시에 시작하면 줄일 수 있습니다.'],
      ...PATH, legend: mixed, packets: [ask('camapp', 'service', 0, '열기'), ask('service', 'hal', 1.1, '열기'), ask('hal', 'sensor', 2.2, '센서 켜기'), image('sensor', 'hal', 3.6, '첫 장'), image('hal', 'service', 4.7, '번호표'), image('service', 'camapp', 5.8, '번호표')],
      cards: [{ title: '시작 시간 (가상의 예)', cols: ['구간', '시간'], lines: timeline([[['열기', '180ms'], 2.1], [['스트림 설정', '240ms'], 3.2, '가장 김', 'checking'], [['첫 이미지까지', '120ms'], 6.8]]) }],
    },
    {
      kind: '해결', short: '시험', title: '층마다 시험이 따로 있습니다',
      body: ['HAL이 약속을 지키는지는 <strong>VTS</strong>가, 앱에서 보는 API가 맞게 움직이는지는 <strong>CTS</strong>가 확인합니다. <strong>ITS</strong>는 정해진 장면을 실제로 찍어 이미지를 검사합니다.', '덕분에 앱은 수많은 폰에서 같은 API를 믿고 쓸 수 있습니다. HAL을 고쳤다면 VTS부터 돌려 보는 것이 빠릅니다. VTS는 카메라 서비스를 거치지 않고 <strong>HAL을 직접</strong> 부르고, CTS는 시험용 앱이 되어 위에서부터 부릅니다.'],
      things: { camapp: [0, 0], service: [0, -280], hal: [0, -560], registry: [-290, -560] }, links: [['camapp', 'service'], ['service', 'hal'], ['registry', 'hal']], labels: { registry: 'VTS' },
      packets: [ask('registry', 'hal', 0.2, '약속대로?'), answer('hal', 'registry', 1.4, '결과'), ask('camapp', 'service', 2.8, '시험 촬영'), ask('service', 'hal', 3.9, '시험 촬영'), answer('hal', 'service', 5.1, '결과'), answer('service', 'camapp', 6.2, '결과')],
      cards: [{ title: '카메라 시험', cols: ['이름', '확인하는 것'], lines: timeline([[['VTS', 'HAL의 약속'], 2.4], [['CTS', '앱이 쓰는 API'], 7.2], [['ITS', '실제 찍힌 이미지'], 7.6]]) }],
    },
    {
      kind: '개념', short: '전체 여정', title: '셔터 한 번을 끝까지 따라갑니다',
      body: ['이제 버튼 하나에 숨은 모든 일을 읽을 수 있습니다. 앱의 요청이 Binder를 건너 서비스로, 다시 HAL로, 드라이버를 거쳐 센서로 갑니다.', '빛은 RAW가 되고, ISP를 지나 버퍼에 담깁니다. 결과 정보와 이미지는 따로 돌아와 <strong>같은 촬영 시각</strong>으로 만납니다. 그림에서는 드라이버와 ISP를 줄였습니다.'],
      ...PATH, legend: mixed, packets: [ask('camapp', 'service', 0, '촬영 요청'), ask('service', 'hal', 1.2, '촬영 요청'), ask('hal', 'sensor', 2.4, '노출 시작'), image('sensor', 'hal', 3.8, 'RAW'), answer('hal', 'service', 5, '결과 정보'), answer('service', 'camapp', 6.2, '결과 정보'), image('hal', 'service', 6.2, '사진 번호표'), image('service', 'camapp', 7.4, '사진 번호표')],
      cards: [{ title: '사진 한 장의 여정', cols: ['층', '하는 일'], lines: timeline([[['앱', 'capture()'], 0], [['서비스', '줄 세워 보냄'], 1.1], [['HAL', '하드웨어 설정'], 2.3], [['센서', '빛을 모음'], 3.5], [['ISP', 'RAW를 사진으로'], 4.9], [['앱', '짝 맞춰 저장'], 8.4]]) }],
    },
    {
      kind: '요약', short: '정리', title: '층을 알면 길이 보입니다',
      body: ['<dl class="terms"><dt>좁히기</dt><dd>마지막으로 정상인 층을 찾습니다</dd><dt>보기</dt><dd>dumpsys와 watch로 서비스의 상태를 봅니다</dd><dt>재기</dt><dd>Perfetto로 구간을 나눠 잽니다</dd><dt>시험</dt><dd>VTS, CTS, ITS로 약속을 확인합니다</dd></dl>', '더 깊이 보고 싶다면 AOSP에서 <code>Camera3Device.cpp</code>와 <code>ICameraDeviceSession.aidl</code>을 열어 보세요. 이제 아는 이름들이 보일 것입니다.'],
      ...PATH, packets: [ask('camapp', 'service', 0, '촬영 요청'), ask('service', 'hal', 1.1, '촬영 요청'), ask('hal', 'sensor', 2.2, '노출 시작'), image('sensor', 'hal', 3.5, '이미지'), answer('hal', 'service', 4.6, '결과 정보'), answer('service', 'camapp', 5.7, '결과 정보')],
    },
  ],
};
