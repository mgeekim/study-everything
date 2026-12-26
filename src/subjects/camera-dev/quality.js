import { answer, ask } from '../../story.js';
import { handles, image, legend, marked, mine, timeline } from './kit.js';

const PAIR = mine(['service', 'hal'], 1);
const LINE = mine(['service', 'hal', 'sensor'], 1);
const LEAK = [ask('service', 'hal', 0, '새 버퍼'), ask('service', 'hal', 1.3, '새 버퍼'), ask('service', 'hal', 2.6, '새 버퍼')];

export const quality = {
  id: 'quality',
  title: 'HAL 개발자: 화질, 전력, 검증',
  summary: '설정이 적용되는 때, 센서 방식, 쓰임새 힌트, 메모리 양, 번호표 정리, 시험',
  legend,
  steps: [
    {
      kind: '개념', short: '적용되는 때', title: '언제부터 새 설정인지 밝힙니다',
      body: ['앱이 밝기를 바꾸면 센서와 ISP가 바뀐 값으로 넘어가는 데 몇 장이 걸릴 수 있습니다. 앱은 어느 장부터 믿어도 되는지 알아야 합니다. HAL은 늦어도 몇 장 뒤인지 능력표의 <strong><code>SYNC_MAX_LATENCY</code></strong>에 적습니다.', '가장 좋은 카메라는 장마다 바로 적용합니다. FULL 등급은 반드시 이래야 합니다. HAL이 센서에 값을 <strong>몇 장 앞서 보내</strong> 지연을 감추기 때문입니다. 얼마나 걸릴지 모르면 모른다고 적습니다.'],
      things: {}, trays: [{ label: '새 설정은 2번 장부터 (예)', at: [0, 0], lines: [1, 2, 3, 4, 5].map((n, i) => ({ cells: [n], at: 0.5 + i * 0.6, state: ['passed', 'checking', 'checking', 'new', 'new'][i] })) }],
      cards: [{ title: '최대 2장 걸리는 카메라 (예)', cols: ['장', '부탁', '실제'], lines: timeline([[['1번', '옛 설정', '옛 설정'], 0.5, '', 'passed'], [['2번', '새 설정', '바뀌는 중'], 1.1, '섞임', 'checking'], [['3번', '새 설정', '바뀌는 중'], 1.7, '섞임', 'checking'], [['4번', '새 설정', '새 설정'], 2.3, '다 바뀜'], [['5번', '새 설정', '새 설정'], 2.9]]) }],
    },
    {
      kind: '개념', short: '센서 방식', title: '필요한 만큼만 읽습니다',
      body: ['센서는 읽는 방식이 여럿입니다. 모든 화소를 하나씩 읽거나, <strong>이웃한 넷을 합쳐</strong> 읽습니다. 합치면 이미지는 작아지지만 빠르고, 어두운 곳에서 잡음이 적습니다. 이렇게 합치는 것을 비닝이라고 합니다. 앱은 <code>SENSOR_PIXEL_MODE</code>로 모든 화소를 읽는 방식을 부탁할 수 있습니다.', 'HAL은 받을 스트림 가운데 <strong>가장 큰 것</strong>을 보고 방식을 고릅니다. 작은 미리보기만 있는데 모두 읽으면 전기만 씁니다. 방식을 바꾸면 잠깐 끊길 수 있어, 앞으로 찍을 사진 크기까지 보고 정합니다.'],
      ...LINE, packets: [ask('service', 'hal', 0, '1080p로'), ask('hal', 'sensor', 2.2, '합쳐 읽기'), ask('service', 'hal', 4, '50MP로'), ask('hal', 'sensor', 6.2, '모두 읽기')], notes: [{ on: 'hal', at: 1, until: 2.1, text: '방식 고르기' }, { on: 'hal', at: 5, until: 6.1, text: '방식 고르기' }],
      cards: [{ title: '50MP 센서의 두 방식 (예)', cols: ['방식', '크기', '1초에'], lines: marked([[['넷을 합쳐', '12.5MP', '60장'], 3.2, '빠름'], [['모두 읽기', '50MP', '15장'], 7.2, '자세함']]) }],
    },
    {
      kind: '개념', short: '쓰임새 힌트', title: '무엇에 쓸지 알면 다르게 만듭니다',
      body: ['크기가 같은 스트림이라도 미리보기는 빨라야 하고, 녹화는 조금 늦어도 흔들림이 없어야 합니다. 앱은 스트림마다 <strong>쓰임새</strong>를 적어 줄 수 있습니다. 앱이 부르는 함수는 <code>OutputConfiguration.setStreamUseCase</code>입니다.', 'HAL은 이것을 보고 처리 단계를 고릅니다. 녹화용은 몇 장을 모아 두고 흔들림을 고치느라 <strong>일부러 늦게</strong> 내보내기도 합니다. 그래서 녹화용 스트림을 화면에 바로 그리면 늦게 따라옵니다. 적지 않으면 받을 곳의 종류로 짐작합니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '쓰임새 3개'), answer('hal', 'service', 2.4, '준비됨')], notes: [{ on: 'hal', at: 1, until: 2.3, text: '단계 고르기' }],
      cards: [{ title: '쓰임새와 HAL의 선택', cols: ['쓰임새', '먼저 챙길 것'], lines: timeline([[['PREVIEW', '속도'], 1.2], [['STILL_CAPTURE', '화질'], 1.6], [['VIDEO_RECORD', '흔들림 없는 화질'], 2]]) }],
    },
    {
      kind: '개념', short: '메모리 양', title: '이미지가 오가는 데 전기를 씁니다',
      body: ['카메라가 폰을 뜨겁게 하는 까닭 하나는 <strong>메모리를 오가는 양</strong>입니다. 12MP 이미지를 1초에 30장 쓰기만 해도 수백 MB가 지나갑니다. 단계마다 쓰고 읽으면 그 양이 몇 배가 됩니다.', '그래서 HAL 개발자는 센서와 ISP를 <strong>메모리를 거치지 않고</strong> 바로 잇고, 부품끼리만 아는 압축 형식을 쓰고, 필요한 크기까지만 읽습니다. 무엇이 가능한지는 칩마다 다릅니다.'],
      things: {}, trays: [{ label: '1초에 오가는 양 (예, MB)', at: [0, 0], lines: [450, 900, 1440].map((n, i) => ({ cells: [n], at: 0.6 + i * 0.7, state: i === 2 ? 'bad' : 'checking' })) }],
      cards: [{ title: '12MP, 1초 30장 (예)', cols: ['하는 일', '더해짐', '합계'], lines: timeline([[['RAW 쓰기', '450MB', '450MB'], 0.6, '', 'checking'], [['RAW 읽기', '450MB', '900MB'], 1.3, '', 'checking'], [['YUV 쓰기', '540MB', '1440MB'], 2, '', 'bad'], [['바로 이으면', 'YUV만', '540MB'], 3, '줄어듦']]) }],
    },
    {
      kind: '문제', short: '새는 번호표', title: '오래 켜 두면 카메라가 죽습니다',
      body: ['몇 분은 멀쩡한데 한 시간 뒤에 카메라가 꺼집니다. HAL이 받은 버퍼의 번호표와 펜스를 다 쓰고도 <strong>놓지 않았기</strong> 때문입니다. 둘은 파일처럼 하나하나 열려 있어서, 프로세스가 가질 수 있는 수에 한계가 있습니다.', '펜스는 버퍼를 써도 된다고 알리는 신호로, 장마다 새로 옵니다. 하나씩만 놓쳐도 1초에 30개가 쌓입니다. 이렇게 조금씩 쌓이는 문제를 <strong>누수</strong>라고 합니다. 짧은 시험으로는 드러나지 않습니다.'],
      ...PAIR, packets: LEAK, notes: [{ on: 'hal', at: 4.4, text: '더 못 엶', tone: 'bad' }],
      cards: [{ title: 'HAL이 열어 둔 번호표와 펜스 (예)', cols: ['때', '열린 수'], lines: timeline([[['시작', '40개'], 1, '', ''], [['5분 뒤', '9,040개'], 2.3, '늘어남', 'bad'], [['한계', '32,768개'], 3.6, '열기 실패', 'bad']]) }],
    },
    {
      kind: '해결', short: '제때 놓기', title: '빌린 것은 짝을 맞춰 놓습니다',
      body: ['버퍼는 돌려쓰므로, 카메라 서비스는 처음 한 번만 진짜 번호표를 주고 그다음부터는 <strong>짧은 이름</strong>만 보냅니다. HAL은 번호표를 기억해 두었다가, 이제 안 쓴다는 목록이 오거나 스트림이 없어지면 놓습니다. 짧은 이름은 <code>bufferId</code>, 안 쓴다는 목록은 <code>cachesToRemove</code>입니다. 예제 HAL은 <code>RemoveBufferCache</code>에서 <code>freeBuffer</code>를 불러 놓습니다.', '펜스는 다르게 다룹니다. 장마다 새로 오므로 <strong>장마다 닫아야</strong> 합니다. 카메라를 닫을 때도 남은 것이 없는지 봅니다. 오래 켜 두고 열린 수가 <strong>그대로인지</strong> 재는 것이 가장 확실한 시험입니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '새 버퍼'), ask('service', 'hal', 1.3, '짧은 이름'), ask('service', 'hal', 2.6, '안 쓰는 목록')], notes: [{ on: 'hal', at: 3.6, text: '번호표 놓음' }],
      cards: [{ title: 'HAL이 열어 둔 번호표와 펜스 (예)', cols: ['때', '열린 수'], lines: timeline([[['시작', '40개'], 1, '', ''], [['5분 뒤', '40개'], 2.3, '그대로'], [['한 시간 뒤', '40개'], 3.6, '그대로']]) }],
    },
    {
      kind: '개념', short: '오프라인 처리', title: '앱이 떠나도 사진은 마저 만듭니다',
      body: ['밤 사진은 찍은 뒤 만드는 데 몇 초가 걸립니다. 민지가 그사이 앱을 떠나면 사진을 버려야 할까요? 지원하는 HAL은 만들던 일을 <strong>오프라인 세션</strong>으로 따로 떼어 냅니다.', '떼어 낸 일은 뒤에서 마저 끝내고, 센서와 카메라는 <strong>다음 앱에 바로</strong> 내줍니다. 어떤 스트림이 떼어 낼 수 있는지는 스트림을 준비할 때 함께 답합니다. 앱이 이 방식을 골라야 하고, 지원하지 않는 폰도 많습니다. 떼어 내는 함수는 <code>switchToOffline</code>이고, 떼어 낸 일은 <code>ICameraOfflineSession</code>이 됩니다.'],
      ...PAIR, legend: handles, packets: [ask('service', 'hal', 0, '사진'), ask('service', 'hal', 1.6, '떼어 내기'), answer('hal', 'service', 3, '떼어 냄'), ask('service', 'hal', 4.4, '다음 앱'), image('hal', 'service', 6.2, '밤 사진')], notes: [{ on: 'service', at: 0.6, until: 1.8, text: '앱이 떠남' }, { on: 'hal', at: 5.4, until: 6.1, text: '함께 처리' }],
      cards: [{ title: 'HAL이 하는 두 가지 일', cols: ['일', '상태'], lines: [{ cells: ['밤 사진 만들기', ''], at: 1, state: 'checking', note: '처리 중', then: [{ at: 2.6, state: 'checking', note: '뒤에서 계속' }, { at: 7.2, state: 'new', note: '완성' }] }, { cells: ['다음 앱의 미리보기', ''], at: 5.4, state: 'new', note: '시작' }] }],
    },
    {
      kind: '개념', short: '시험 순서', title: '아래층부터 차례로 시험합니다',
      body: ['시험은 셋입니다. <strong>VTS</strong>는 HAL의 함수를 직접 불러 약속을 확인합니다. <strong>CTS</strong>는 앱처럼 Camera2 API로 확인합니다. <strong>ITS</strong>는 정해진 장면을 실제로 찍어 이미지를 잽니다.', 'VTS가 실패하는 폰은 CTS도 실패하고, CTS가 실패하면 ITS는 해 볼 의미가 적습니다. 그래서 <strong>아래부터</strong> 고칩니다. 보통 CTS만 실패하면 능력표와 실제가 다른지, ITS만 실패하면 노출이나 색 같은 값이 정말 이미지에 나타났는지 봅니다.'],
      things: {}, trays: [{ label: '시험하는 차례', at: [0, 0], stack: true, lines: ['VTS: HAL 함수', 'CTS: 앱의 API', 'ITS: 찍힌 이미지'].map((n, i) => ({ cells: [n], then: [{ at: 0.6 + i * 0.8, state: 'new' }] })) }],
      cards: [{ title: '실패하면 먼저 볼 곳', cols: ['실패', '의심할 곳'], lines: timeline([[['VTS부터', '함수의 답과 시간'], 0.6], [['CTS만', '능력표와 실제의 차이'], 1.4], [['ITS만', '노출, 색, 시각의 값'], 2.2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '셋이 같은 약속을 지킵니다',
      body: ['<dl class="terms"><dt>적용되는 때</dt><dd>새 설정이 몇 장 뒤에 적용되는지</dd><dt>비닝</dt><dd>이웃 화소를 합쳐 읽는 방식</dd><dt>누수</dt><dd>놓지 않은 번호표가 쌓이는 일</dd><dt>오프라인 세션</dt><dd>앱이 떠나도 사진을 마저 만듭니다</dd></dl>', '앱은 능력표를 묻고, 카메라 서비스는 짝을 맞추고, HAL은 빠짐없이 돌려줍니다. 다음 네 레슨은 여기까지의 이야기를 <strong>AOSP의 함수 이름</strong>으로 처음부터 끝까지 따라갑니다.'],
      ...mine(['camapp', 'service', 'hal'], 0, 2), packets: [ask('camapp', 'service', 0, '요청'), ask('service', 'hal', 1.2, '요청'), answer('hal', 'service', 2.6, '결과'), answer('service', 'camapp', 3.8, '결과')],
    },
  ],
};
