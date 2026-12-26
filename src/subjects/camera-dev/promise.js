import { answer, ask } from '../../story.js';
import { handles, image, legend, marked, mine, reveal, timeline } from './kit.js';

const PAIR = mine(['service', 'hal'], 1);
const REST = mine(['service', 'hal', 'isp'], 1);
const frame = (n) => `${n}번 장`;

export const promise = {
  id: 'promise',
  title: 'HAL 개발자: 약속 지키기',
  summary: '솔직한 능력표, 스트림 답하기, 빈 설정, 빠른 접수, 버퍼 수, 실패, 비우기',
  legend,
  steps: [
    {
      kind: '개념', short: '솔직한 능력표', title: '적은 것은 모두 지켜야 합니다',
      body: ['HAL 개발자가 가장 먼저 쓰는 것은 <strong>능력표</strong>입니다. 크기, 속도, 수동 조절처럼 이 카메라가 할 수 있는 일을 적습니다. 앱은 폰을 직접 볼 수 없으니 이 표만 믿습니다.', '욕심내어 적으면 그 약속을 <strong>언제나</strong> 지켜야 합니다. 뜨거울 때도, 다른 스트림과 함께일 때도 그렇습니다. 되는 만큼만 적는 편이 낫습니다. 시험 도구 CTS는 표에 적힌 것을 하나씩 실제로 해 봅니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '능력표?'), answer('hal', 'service', 1.4, '능력표')],
      cards: [{ title: '능력표에 적은 것 (예)', cols: ['적은 것', '실제', '결과'], lines: timeline([[['1초 30장', '30장', '맞음'], 2.4], [['1초 60장', '45장', '거짓 약속'], 2.9, '화면이 끊김', 'bad']]) }],
    },
    {
      kind: '개념', short: '스트림 답하기', title: '몇 장이 필요한지 답합니다',
      body: ['카메라 서비스가 받을 곳 목록을 주면 HAL은 준비를 마치고 스트림마다 답을 돌려줍니다. 답에는 HAL이 동시에 쥐고 있을 <strong>버퍼의 최대 수</strong>, 메모리를 어떻게 쓸지, 실제로 쓸 형식을 적습니다. AIDL의 <code>HalStream</code>에는 차례로 <code>maxBuffers</code>, <code>producerUsage</code>, <code>overrideFormat</code>으로 적습니다.', '카메라 서비스는 이 답을 보고 버퍼의 메모리를 마련합니다. 수를 너무 적게 적으면 채울 버퍼가 모자라 끊기고, 너무 많이 적으면 <strong>메모리를 낭비</strong>합니다. 할 수 없는 조합이면 거절하되, 그다음에 오는 올바른 조합은 받을 수 있어야 합니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '스트림 2개'), answer('hal', 'service', 2.4, '스트림별 답')], notes: [{ on: 'hal', at: 1, until: 2.3, text: '길 준비' }],
      cards: [{ title: 'HalStream (예)', cols: ['스트림', '최대 버퍼', '형식'], lines: timeline([[['미리보기', '6', 'HAL이 고름'], 3.4], [['사진', '3', 'JPEG 그대로'], 3.9]]) }],
    },
    {
      kind: '개념', short: '빈 설정', title: '비어 있으면 앞 장과 같다는 뜻입니다',
      body: ['미리보기는 1초에 30번 같은 설정을 보냅니다. 매번 다 보내면 낭비라서, 앞 장과 똑같으면 <strong>설정을 비워서</strong> 보냅니다. HAL은 “설정이 없다”가 아니라 “그대로”라고 읽어야 합니다.', '그러려면 마지막 설정을 <strong>직접 복사해</strong> 두어야 합니다. 요청이 담긴 메모리는 카메라 서비스의 것입니다. 복사하지 않고 위치만 적어 두면, 나중에 다시 볼 때 내용이 바뀌어 있을 수 있습니다. 스트림을 새로 설정한 뒤의 첫 요청은 비어 있지 않습니다. AOSP의 예제 HAL은 <code>last_request_settings_</code>에 복사해 둡니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '밝기 +1'), ask('service', 'hal', 1.3, '빈 설정'), ask('service', 'hal', 2.6, '빈 설정'), ask('service', 'hal', 3.9, '밝기 0')],
      cards: [{ title: 'HAL이 실제로 쓰는 설정', cols: ['장', '받은 것', '쓰는 것'], lines: timeline([[['1번', '밝기 +1', '밝기 +1'], 1, '복사'], [['2번', '비었음', '밝기 +1'], 2.3, '그대로'], [['3번', '비었음', '밝기 +1'], 3.6, '그대로'], [['4번', '밝기 0', '밝기 0'], 4.9, '복사']]) }],
    },
    {
      kind: '문제', short: '막힌 접수', title: '접수창구에서 일까지 해 버립니다',
      body: ['<code>processCaptureRequest</code>는 요청을 받는 <strong>접수창구</strong>입니다. 이 함수 안에서 이미지 처리까지 다 하면, 그동안 다음 요청을 받지 못합니다.', '카메라 서비스는 앞의 부름이 끝나야 다음 요청을 보내기 때문입니다. 한 장 간격은 1초에 30장이면 약 33ms입니다. 함수가 이보다 오래 걸리면 미리보기가 끊깁니다. 약속은 <strong>한 장 간격 안에</strong> 함수를 끝내는 것이고, 네 장 간격은 절대 넘기면 안 됩니다.'],
      ...REST, packets: [ask('service', 'hal', 0, '1번 장'), ask('hal', 'isp', 1.2, '처리'), answer('isp', 'hal', 3.2, '끝'), ask('service', 'hal', 4.4, '2번 장')], notes: [{ on: 'service', at: 1.2, until: 4.3, text: '못 보냄', tone: 'bad' }],
      cards: [{ title: '접수창구', cols: ['장', '받은 때'], lines: timeline([[[frame(1), '바로'], 1], [[frame(2), '1번이 끝난 뒤'], 5.4, '늦음', 'bad'], [[frame(3), '아직 못 받음'], 5.4, '밀림', 'bad']]) }],
    },
    {
      kind: '해결', short: '받고 바로 끝', title: '적어 두고 함수를 바로 끝냅니다',
      body: ['접수창구에서는 필요한 것만 복사해 <strong>HAL의 줄</strong>에 넣고 함수를 바로 끝냅니다. 실제 일은 다른 스레드가 줄에서 꺼내 합니다. 식당에서 주문을 받는 사람과 요리하는 사람을 나누는 것과 같습니다.', '받을 수 있는 수가 찼을 때는 <strong>함수를 끝내지 않고 잠깐 기다려도</strong> 됩니다. 카메라 서비스는 함수가 끝나야 다음 요청을 보내므로, “지금은 더 못 받는다”는 신호가 됩니다.'],
      ...REST, packets: [ask('service', 'hal', 0, '1번 장'), ask('hal', 'isp', 1.2, '처리'), ask('service', 'hal', 1.4, '2번 장'), ask('service', 'hal', 2.8, '3번 장'), answer('isp', 'hal', 3.2, '끝')], notes: [{ on: 'hal', at: 1, until: 2.3, text: '줄에 넣음' }],
      cards: [{ title: '접수창구', cols: ['장', '받은 때'], lines: timeline([[[frame(1), '바로'], 1], [[frame(2), '바로'], 2.4], [[frame(3), '바로'], 3.8]]) }],
    },
    {
      kind: '개념', short: '깊이와 버퍼', title: '겹친 만큼 버퍼가 필요합니다',
      body: ['한 장은 노출, 읽기, 처리, 마무리의 네 단계를 거칩니다. 단계마다 다른 장이 하나씩 들어 있으면 네 장을 동시에 처리하는 셈입니다. 이 단계의 수를 <strong>파이프라인 깊이</strong>라고 하고, 능력표와 결과 정보에 적습니다. 4 이하가 좋고, 보통 8을 넘지 않아야 합니다. 능력표의 이름은 <code>REQUEST_PIPELINE_MAX_DEPTH</code>, 결과의 이름은 <code>REQUEST_PIPELINE_DEPTH</code>입니다.', '깊이가 4인데 버퍼를 셋만 쓰겠다고 답하면 <strong>네 번째 장은 담을 곳이 없어</strong> 기다립니다. 버퍼를 언제 잡는지에 따라 필요한 수가 달라지므로 두 값은 함께 정합니다. 깊을수록 누른 뒤 반응도 늦어집니다.'],
      things: {}, trays: [{ label: '동시에 처리 중인 장 (예)', at: [0, 0], lines: reveal(['노출', '읽기', '처리', '마무리'], 0.5, 0.6) }],
      cards: [{ title: '1초 30장일 때 걸리는 시간 (예)', cols: ['깊이', '누른 뒤 첫 장'], lines: timeline([[['2', '약 66ms'], 1.4], [['4', '약 132ms'], 2.4], [['8', '약 264ms'], 3, '늦음', 'bad']]) }],
    },
    {
      kind: '개념', short: '실패 알리기', title: '실패해도 버퍼는 돌려줍니다',
      body: ['한 장을 망쳤을 때 가장 나쁜 일은 <strong>말없이 넘어가는 것</strong>입니다. 카메라 서비스는 그 장을 끝없이 기다립니다. 실패했다고 알리고, 받은 버퍼에 “실패”라고 적어 모두 돌려줍니다. 알리는 함수는 <code>notify</code>, 버퍼에 적는 값은 <code>BufferStatus::ERROR</code>입니다.', '한 장 전체가 실패하면 <code>ERROR_REQUEST</code>를 <strong>한 번만</strong> 알립니다. 이미지 하나만 잃었다면 그 버퍼에만 실패라고 적으면 됩니다. 나머지 이미지와 결과 정보는 평소처럼 보냅니다.'],
      ...PAIR, legend: handles, packets: [ask('service', 'hal', 0, '5번 요청'), answer('hal', 'service', 2, '5번 실패'), image('hal', 'service', 3.4, '실패 버퍼'), ask('service', 'hal', 4.8, '6번 요청')], notes: [{ on: 'hal', at: 1, until: 2.6, text: '처리 실패', tone: 'bad' }],
      cards: [{ title: '무엇을 잃었나', cols: ['잃은 것', 'HAL이 할 일'], lines: marked([[['한 장 전체', '알리고 모든 버퍼 반납'], 4.4, '이 경우'], [['이미지 하나', '그 버퍼에만 실패'], 4.4, '', ''], [['결과 정보', '알리고 이미지는 정상 반납'], 4.4, '', '']]) }],
    },
    {
      kind: '개념', short: '모두 비우기', title: 'flush가 오면 빨리 비웁니다',
      body: ['앱이 하던 일을 버리면 HAL에 <code>flush</code>가 옵니다. “지금 가진 것을 되도록 빨리 모두 돌려줘”라는 뜻입니다. <strong>100ms 안에</strong> 끝내는 것이 좋고, 1초를 넘기면 안 됩니다.', '아직 시작하지 않은 장은 바로 실패로 돌려줍니다. 거의 끝난 장은 마저 끝내도 됩니다. 중요한 것은 <code>flush</code> 함수가 끝날 때 <strong>HAL이 쥔 버퍼가 하나도 없어야</strong> 한다는 점입니다. 예제 HAL은 <code>is_flushing_</code>을 켜 두고, 그사이 들어온 요청은 처리하지 않고 <code>NotifyBufferError</code>로 돌려줍니다.'],
      things: {}, trays: [{ label: 'HAL이 가진 장', at: [0, 0], lines: [{ cells: [1], then: [{ at: 1.4, state: 'new' }] }, { cells: [2], then: [{ at: 1.8, state: 'bad' }] }, ...[3, 4].map((n) => ({ cells: [n], then: [{ at: 0.8, state: 'lost' }] }))] }],
      cards: [{ title: 'flush를 받으면', cols: ['장', '하던 일', '적어 줄 상태'], lines: marked([[['1번', '마무리 중', '정상'], 1.4, '완성'], [['2번', '처리 중', '실패'], 1.8, '덜 만듦', 'bad'], [['3번', '시작 전', '실패'], 0.8, '바로', 'lost'], [['4번', '시작 전', '실패'], 0.8, '바로', 'lost']]) }],
    },
    {
      kind: '개념', short: '다시 준비?', title: '정말 다시 준비할지 HAL이 답합니다',
      body: ['1초에 찍을 장 수 같은 설정은, 바꾸면 HAL이 처리할 길을 처음부터 다시 준비해야 할 수도 있습니다. 이런 설정을 <strong>세션 설정</strong>이라고 하고, 앱은 세션을 만들 때 첫 값을 함께 줍니다.', '도중에 값이 바뀌면 카메라 서비스가 묻습니다. “이 정도면 다시 준비해야 해?” HAL이 <strong>아니라고 하면</strong> 멈추지 않고 이어 갑니다. 이 함수는 돌고 있는 미리보기를 방해하지 않고 바로 답해야 합니다. 답하지 못하는 HAL이면 늘 새로 준비합니다. 이 물음이 <code>isReconfigurationRequired</code>입니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '30→24장?'), answer('hal', 'service', 1.4, '괜찮음'), ask('service', 'hal', 3, '30→60장?'), answer('hal', 'service', 4.4, '다시 준비')],
      cards: [{ title: '1초의 장 수를 바꿀 때 (예)', cols: ['바뀜', '센서', '미리보기'], lines: timeline([[['30→24장', '그대로 됨', '이어짐'], 2.4], [['30→60장', '방식을 바꿈', '잠깐 끊김'], 5.4, '', 'bad']]) }],
    },
    {
      kind: '요약', short: '정리', title: '빨리 받고, 빠짐없이 돌려줍니다',
      body: ['<dl class="terms"><dt>능력표</dt><dd>언제나 지킬 수 있는 것만 적습니다</dd><dt>빈 설정</dt><dd>앞 장과 같다는 뜻입니다</dd><dt>파이프라인 깊이</dt><dd>동시에 처리 중인 장의 수</dd><dt>flush</dt><dd>가진 것을 빨리 모두 돌려줍니다</dd></dl>', '약속을 지켰다면 이제 화질과 전력 차례입니다.'],
      ...PAIR, packets: [ask('service', 'hal', 0, '요청'), answer('hal', 'service', 1.4, '결과')],
    },
  ],
};
