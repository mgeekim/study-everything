import { answer, ask } from '../../story.js';
import { image, legend, marked, press, process, row, still, timeline } from './kit.js';

const HALS = { things: { hal: [0, 0], sensor: [0, -290], isp: [-290, -290] }, links: [['hal', 'sensor'], ['sensor', 'isp'], ['isp', 'hal']] };
const layers = (label, names) => [{ label, at: [0, 0], stack: true, lines: names.map((name, i) => ({ cells: [name], at: 0.4 + (names.length - 1 - i) * 0.5, state: 'new' })) }];
const chain = (label, names, y, more) => ({ label, at: [0, y], lines: names.map((name, i) => ({ cells: [name], at: 0.4 + i * 0.4, state: 'new' })), ...more });

export const inside = {
  id: 'inside',
  title: 'Camera2 API와 HAL 속',
  summary: '메타데이터, 제조사 태그, HAL의 처리 단계, 튜닝과 발열',
  legend,
  steps: [
    {
      kind: '개념', short: 'API 안쪽', title: '앱이 만지는 객체 뒤에 구현이 있습니다',
      body: ['앱이 쓰는 <code>CameraDevice</code>는 약속만 적힌 껍데기입니다. 실제 일은 <code>CameraDeviceImpl</code>이 하고, 이것이 Binder 창구인 <code>ICameraDeviceUser</code>를 쥐고 있습니다. 그림에서는 이 창구를 Binder로, 나머지 이름은 뒷부분만 적었습니다.', 'Camera2 API는 서비스에서 온 알림을 받아 <strong>앱이 정한 스레드</strong>에서 콜백을 불러 줍니다. 반복 요청이 언제 끝났는지, 어느 결과가 어느 요청의 것인지도 여기서 챙깁니다.'],
      things: {}, trays: layers('앱 프로세스 안', ['Binder', 'Impl', 'Session', 'Device', 'Manager']),
      cards: [{ title: 'android.hardware.camera2', cols: ['이름', '하는 일'], lines: timeline([[['CameraManager', '목록, 열기'], 0.4], [['CameraDevice', '열린 카메라'], 0.9], [['CameraCaptureSession', '받을 곳 묶음, 요청'], 1.4], [['…Impl', '실제 구현'], 1.9], [['ICameraDeviceUser', '서비스로 가는 창구'], 2.4]]) }],
    },
    {
      kind: '개념', short: '메타데이터', title: '설정은 이름표가 붙은 값의 묶음입니다',
      body: ['노출, 초점 같은 설정마다 함수가 따로 있는 것이 아닙니다. 설정은 모두 <strong>키와 값</strong>으로 적어 한 묶음으로 보냅니다. 이 묶음이 <strong>메타데이터</strong>입니다.', '설명서, 요청, 결과가 모두 같은 모양입니다. 그래서 층 사이의 함수를 바꾸지 않고도 <strong>키만 더해</strong> 새 기능을 넣을 수 있습니다.'],
      ...row('fwk', 'service', 'hal'), packets: [ask('fwk', 'service', 0, '키와 값'), ask('service', 'hal', 1.1, '키와 값'), answer('hal', 'service', 2.4, '키와 값'), answer('service', 'fwk', 3.5, '키와 값')],
      cards: [{ title: '같은 모양, 다른 쓰임', cols: ['묶음', '키의 예', '값'], lines: timeline([[['설명서', '센서 각도', '90도'], 0.4, '', ''], [['요청', '노출 시간', '10ms'], 1], [['결과', '노출 시간', '9.98ms'], 4.5, '실제 값', 'checking']]) }],
    },
    {
      kind: '개념', short: '제조사 태그', title: '제조사는 자기만의 키를 더합니다',
      body: ['안드로이드가 정한 키로 표현하지 못하는 기능이 있습니다. 제조사는 <strong>벤더 태그</strong>(vendor tag)라는 자기만의 키를 더합니다. 키마다 번호가 있어서, 안드로이드의 키와 겹치지 않게 번호의 범위도 따로 둡니다.', 'HAL이 <code>getVendorTags</code>로 이름과 타입을 알려 주면, 서비스와 Camera2 API가 뜻을 몰라도 그대로 전달합니다. 기본 카메라 앱의 특별한 기능이 이렇게 동작하기도 합니다. 다른 폰에는 없는 키이므로 <strong>있는지 먼저 확인</strong>합니다.'],
      ...row('camapp', 'service', 'hal'), packets: [ask('service', 'hal', 0, '태그 목록?'), answer('hal', 'service', 1.2, '이름, 타입'), ...press(2.8, '벤더 태그')],
      cards: [{ title: '키의 두 종류', cols: ['이름', '정한 곳'], lines: still(['android.control.afMode', '안드로이드'], ['com.example.superNight', '제조사']) }],
    },
    {
      kind: '개념', short: '빠른 통로', title: '작은 메시지도 빠른 길로 보냅니다',
      body: ['요청과 결과의 메타데이터는 이미지보다 작지만, 1초에 수십 번 오갑니다. 매번 Binder로 복사하면 부담이 됩니다.', '그래서 서비스와 HAL은 <strong>FMQ</strong>(빠른 메시지 큐)를 함께 씁니다. 두 프로세스가 같이 볼 수 있는 메모리에 만든 줄입니다. 보내는 쪽이 내용을 줄에 적고, Binder로는 “얼마나 적었는지”만 알립니다. 받는 쪽은 그만큼 꺼내 자기 메모리로 복사합니다. 이미지처럼 복사가 아예 없는 것은 아니지만, 내용이 Binder를 거치지 않아 가볍습니다.'],
      ...row('service', 'hal'), zones: [process('cameraserver', 0), process('HAL 프로세스', 1)], packets: [ask('service', 'hal', 0.3, '1번 요청 크기'), ask('service', 'hal', 1.1, '2번 요청 크기'), ask('service', 'hal', 1.9, '3번 요청 크기'), answer('hal', 'service', 3.2, '1번 결과 크기')],
      cards: [{ title: '무엇이 어디로', cols: ['내용', '통로'], lines: still(['함수 호출', 'Binder'], ['메타데이터', 'FMQ (공유 메모리)'], ['이미지', '그래픽 버퍼']) }],
    },
    {
      kind: '개념', short: 'HAL의 역할들', title: 'HAL 안에서도 일을 나눕니다',
      body: ['HAL의 구현은 회사마다 다르지만, 맡아야 할 일은 비슷합니다. 요청을 받아 <strong>순서를 관리</strong>하고, <strong>처리 파이프라인</strong>을 만들고, <strong>3A</strong>(자동 초점, 노출, 색)를 계산하고, 결과를 모아 돌려줍니다.', 'Google의 참고 구현은 공통 부분과 하드웨어에 닿는 부분(HWL)을 나눠 두었습니다. 칩이 바뀌어도 위쪽을 다시 쓰기 위해서입니다.'],
      things: {}, trays: layers('HAL 안', ['하드웨어 접근', '파이프라인', '3A', '요청 관리']),
      cards: [{ title: '흔한 역할', cols: ['역할', '하는 일'], lines: timeline([[['요청 관리', '순서, 버퍼, 결과 모으기'], 0.4], [['3A', '노출, 초점, 색 계산'], 0.9], [['처리 파이프라인', '이미지를 다듬을 단계 잇기'], 1.4], [['하드웨어 접근', '드라이버와 대화'], 1.9]]) }],
    },
    {
      kind: '개념', short: '처리 파이프라인', title: '스트림에 맞춰 처리 단계를 잇습니다',
      body: ['HAL은 스트림마다 이미지를 다듬을 단계를 골라 <strong>처리 파이프라인</strong>으로 잇습니다. 미리보기는 단계를 줄여 빠르게 만들고, 사진은 여러 장 합성과 잡음 제거 같은 단계를 더 거쳐 꼼꼼하게 만듭니다. 이 일 때문에 스트림 설정이 무겁습니다.', '앞에서 본 <strong>요청 파이프라인</strong>은 여러 장이 겹쳐 흐르는 구조이고, 처리 파이프라인은 한 장이 거치는 단계입니다.'],
      things: {}, trays: [chain('사진', ['RAW', '합성', '잡음', 'JPEG'], -210, { back: true }), chain('미리보기', ['RAW', 'ISP', '화면'], 0)],
      cards: [{ title: '스트림마다 다른 처리 파이프라인', cols: ['', '미리보기', '사진'], lines: still(['목표', '매끄러움', '화질'], ['단계', '적음', '많음'], ['시간', '짧게', '길어도 됨']) }],
    },
    {
      kind: '개념', short: '미리 보내기', title: '설정은 몇 프레임 앞서 보냅니다',
      body: ['센서에 노출을 바꾸라고 해도 바로 다음 프레임부터 적용되지 않습니다. 센서가 그 프레임의 빛을 이미 모으기 시작했을 수 있기 때문입니다. 흔히 <strong>한두 프레임</strong> 뒤에 적용됩니다.', '노출, 감도, 렌즈는 늦는 정도가 서로 다릅니다. HAL은 이 차이를 계산해 각각 다른 때에 보내고, 한 프레임에 <strong>같은 요청의 설정</strong>이 모이게 합니다. 예를 들어 5번 프레임에 쓸 노출은 3번 때, 감도는 4번 때 보냅니다. 그래서 앱은 요청마다 다른 설정을 적을 수 있습니다.'],
      ...row('hal', 'driver', 'sensor'), packets: [ask('hal', 'driver', 0, '5번용 노출'), ask('driver', 'sensor', 1.1, '5번용 노출'), ask('hal', 'driver', 1.4, '5번용 감도'), ask('driver', 'sensor', 2.5, '5번용 감도')],
      cards: [{ title: '5번 프레임에 맞추려면 (예)', cols: ['설정', '적용되는 때', '보내는 때'], lines: timeline([[['노출', '2프레임 뒤', '3번 때'], 2.1], [['감도', '1프레임 뒤', '4번 때'], 3.5], [['ISP 설정', '바로', '5번 때'], 4]]) }],
    },
    {
      kind: '개념', short: '튜닝', title: '같은 부품도 맞추기에 따라 달라집니다',
      body: ['ISP의 단계마다 “잡음을 얼마나 지울까, 윤곽을 얼마나 살릴까” 같은 숫자가 수없이 있습니다. 이 값을 찾는 일을 <strong>튜닝</strong>이라고 합니다.', '센서와 렌즈의 조합마다, 또 밝기와 조명의 색마다 값이 다릅니다. HAL은 정리된 튜닝 데이터에서 <strong>지금 상황에 맞는 값</strong>을 골라 ISP에 넣습니다. 같은 센서를 쓴 폰의 사진이 서로 다른 이유입니다.'],
      ...HALS, packets: [image('sensor', 'isp', 0, 'RAW'), answer('isp', 'hal', 1.1, '어두움'), ask('hal', 'isp', 2.6, '어두운 곳 값')],
      cards: [{ title: '밝기에 따른 세기 (가상의 예)', cols: ['밝기', '잡음 제거', '윤곽 살리기'], lines: marked([[['밝은 낮', '10', '60'], 2.2, '', 'passed'], [['실내', '35', '45'], 2.2, '', 'passed'], [['어두운 밤', '80', '20'], 2.4, '선택']]) }],
    },
    {
      kind: '개념', short: '발열', title: '뜨거워지면 일을 줄입니다',
      body: ['카메라는 센서, ISP, 화면, 인코더를 한꺼번에 쓰는 <strong>뜨거운 기능</strong>입니다. 고화질로 오래 녹화하면 폰이 뜨거워집니다.', '온도가 오르면 시스템이 얼마나 뜨거운지를 NONE, MODERATE, SEVERE 같은 단계로 알리고, 카메라는 프레임 수나 해상도, 여러 장 합치기를 줄입니다. 앱도 <code>PowerManager</code>의 열 상태를 받아 미리 덜 무거운 설정으로 바꿀 수 있습니다.'],
      ...HALS, packets: [ask('hal', 'sensor', 2, '30fps로'), ask('hal', 'isp', 2.6, '가볍게')], notes: [{ on: 'hal', at: 0.8, text: '온도가 오름' }],
      cards: [{ title: '단계별 대응 (예)', cols: ['열 상태', '카메라'], lines: timeline([[['NONE', '4K 60fps'], 0.2, '', ''], [['MODERATE', '4K 30fps'], 2, '', 'checking'], [['SEVERE', '녹화 멈춤 안내'], 3.4, '', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '약속은 단순하게, 안쪽은 정교하게',
      body: ['<dl class="terms"><dt>메타데이터</dt><dd>모든 설정을 키와 값으로 주고받습니다</dd><dt>벤더 태그</dt><dd>제조사가 자기만의 키를 더합니다</dd><dt>처리 파이프라인</dt><dd>스트림에 맞춰 이미지를 다듬을 단계를 잇습니다</dd><dt>미리 보내기</dt><dd>늦게 적용되는 설정을 미리 보내 한 프레임에 맞춥니다</dd><dt>튜닝</dt><dd>상황에 맞는 값을 골라 화질을 만듭니다</dd></dl>', '다음은 층들이 같은 메모리를 함께 보는 모습입니다.'],
      ...HALS, packets: [ask('hal', 'sensor', 0, '설정'), image('sensor', 'isp', 1.1, 'RAW'), answer('isp', 'hal', 2.2, '통계'), ask('hal', 'isp', 3.6, '튜닝 값')],
    },
  ],
};
