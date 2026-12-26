import { answer, ask, write } from '../../story.js';
import { process, row } from '../kit.js';
import { pool } from '../camera/kit.js';
import { DOWN, still, timeline } from './kit.js';

const PAIR = { ...row('service', 'hal'), zones: [process('cameraserver', 0), process('HAL 프로세스', 1)] };
// 두 프로세스가 함께 보는 줄. cells[i]는 i+1번 칸의 처음 상태와 그 뒤의 변화
const ring = (cells) => ({ ...pool(cells.map((c, i) => ({ cells: [i + 1], ...c })), '공유 메모리의 줄'), back: true });
const empty = (n) => Array.from({ length: n }, () => ({}));
// from번 칸부터 count칸이 at부터 하나씩 채워졌다가 read에 꺼내진다. 끝을 넘으면 1번 칸으로 돌아간다
const fill = (from, count, at, read) => empty(8).map((_, i) => {
  const k = (i - from + 1 + 8) % 8;
  return k < count ? { then: [{ at: at + k * 0.3, state: 'checking' }, { at: at + count * 0.3 + 0.2, state: 'new' }, ...(read ? [{ at: read, state: '' }] : [])] } : {};
});

export const walkFmq = {
  id: 'walk-fmq',
  title: '코드로 따라가기: 설정을 나르는 FMQ',
  summary: '공유 메모리에 만든 줄이 잠금 없이 설정과 결과를 나르는 방법',
  legend: { ask: 'Binder 호출', answer: '답', write: '설정과 결과' },
  steps: [
    {
      kind: '문제', short: '무거운 짐', title: 'Binder에 다 실으면 부담이 됩니다',
      body: ['카메라 서비스는 1초에 30번쯤 HAL에 요청을 보냅니다. 요청마다 붙는 설정은 수 킬로바이트이고, 결과도 그만큼 돌아옵니다. 이것을 모두 Binder에 실으면 짐을 싸고, 커널이 복사하고, 다시 푸는 일이 쌓입니다.', '게다가 Binder가 한 프로세스에 내주는 짐칸은 모두 합쳐 1MB쯤입니다. 그래서 <strong>덩치 큰 내용은 다른 길로</strong> 보내고, Binder로는 짧은 말만 전하려고 합니다. 그 길이 FMQ(Fast Message Queue, 빠른 메시지 큐)입니다.'],
      ...PAIR, packets: [0, 1, 2].map((i) => write('service', 'hal', 0.2 + i * 0.9, `${i + 1}번 설정`)),
      cards: [{ title: 'Binder 짐칸에 실은 설정 (예)', cols: ['요청', '크기'], lines: timeline([[['1번', '2.5KB'], 1.2], [['2번', '2.5KB'], 2.1], [['3번', '2.5KB'], 3, '계속 옴', 'checking']]) }],
    },
    {
      kind: '개념', short: '어느 층에', title: '양쪽에 올라온 라이브러리입니다',
      body: ['FMQ는 앱, 프레임워크, HAL, 커널 가운데 <strong>한 층에 있는 것이 아닙니다</strong>. 혼자 도는 서비스도, 커널의 드라이버도 아닙니다. <code>system/libfmq</code>에 있는 C++ 라이브러리이고, 카메라 서비스와 HAL이 이것을 각자 자기 프로세스에 올려 씁니다.', '커널은 두 프로세스가 <strong>함께 볼 메모리</strong>를 마련해 줍니다. 그 뒤에 읽고 쓰는 일은 커널을 거치지 않고 두 프로세스가 직접 합니다. 앱 개발자가 바로 부를 수 있는 공개 API는 없습니다. 카메라 말고 오디오와 센서의 HAL도 FMQ를 씁니다.'],
      ...PAIR, trays: [ring(empty(8).map((_, i) => ({ at: 2.4 + i * 0.08 })))], notes: [{ on: 'service', at: 0.4, text: 'libfmq' }, { on: 'hal', at: 1.2, text: 'libfmq' }],
      cards: [{ title: '층마다 있는 것', cols: ['층', 'FMQ의 무엇'], lines: timeline([[['앱', '직접 쓰는 API 없음'], 0, '', 'passed'], [['프레임워크', '카메라 서비스의 libfmq'], 0.4], [['HAL', 'HAL의 libfmq'], 1.2], [['커널', '함께 볼 메모리'], 2.4, '', 'checking']]) }],
    },
    {
      kind: '개념', short: '한 번 건네기', title: 'HAL이 만들고 정보만 건넵니다',
      body: ['카메라를 열 때 HAL이 공유 메모리를 마련해 줄을 두 개 만듭니다. 하나는 요청용, 하나는 결과용입니다. AOSP의 예제 HAL은 각각 1MB로 만듭니다.', '카메라 서비스는 <code>getCaptureRequestMetadataQueue</code>를 불러 <strong><code>MQDescriptor</code></strong>를 받습니다. 줄이 있는 메모리의 번호표와, 그 안의 어디에 무엇이 있는지를 적은 것입니다. 서비스는 이것으로 <strong>같은 메모리</strong>를 자기 쪽에도 연결합니다. 이 일은 처음 한 번이면 됩니다.'],
      ...PAIR, trays: [ring(empty(8).map(() => ({ at: 0.2 })))], packets: [ask('service', 'hal', 0.6, '줄 정보?'), answer('hal', 'service', 2, 'MQDescriptor')],
      cards: [{ title: '이 줄을 볼 수 있는 쪽', cols: ['프로세스', '하는 일'], lines: timeline([[['HAL', '만들고 꺼내 읽음'], 0.2], [['카메라 서비스', '써넣음'], 3, '연결됨']]) }],
    },
    {
      kind: '개념', short: '두 위치', title: '쓴 곳과 읽은 곳을 따로 적습니다',
      body: ['공유 메모리에는 내용을 담는 칸 말고 숫자 두 개가 더 있습니다. <strong>쓴 위치</strong>(<code>mWritePtr</code>)는 지금까지 몇 칸을 썼는지, <strong>읽은 위치</strong>(<code>mReadPtr</code>)는 몇 칸을 읽었는지입니다. 두 수의 차이가 아직 안 읽은 양입니다.', '쓴 위치는 쓰는 쪽만 바꾸고, 읽은 위치는 읽는 쪽만 바꿉니다. 쓰는 쪽도 하나, 읽는 쪽도 하나입니다. 같은 숫자를 둘이 고칠 일이 없으니 <strong>서로 잠그지 않아도</strong> 됩니다.', '그림의 한 칸은 설명을 위한 크기입니다. 실제 줄은 바이트 단위입니다.'],
      ...PAIR, trays: [ring(fill(1, 3, 0.4, 3.4))],
      cards: [{ title: '공유 메모리에 적힌 숫자', cols: ['이름', '값', '바꾸는 쪽'], lines: [
        { cells: ['쓴 위치', '0', '서비스'], then: [{ at: 1.5, state: 'new', cells: ['쓴 위치', '3', '서비스'] }] },
        { cells: ['읽은 위치', '0', 'HAL'], then: [{ at: 3.4, state: 'new', cells: ['읽은 위치', '3', 'HAL'] }] },
      ] }],
    },
    {
      kind: '개념', short: '쓰는 차례', title: '다 쓴 다음에 위치를 옮깁니다',
      body: ['<code>write</code>는 세 걸음입니다. <code>beginWrite</code>가 빈칸이 있는지 보고 쓸 자리를 알려 줍니다. 그 자리에 <code>memcpy</code>로 내용을 복사합니다. 끝으로 <code>commitWrite</code>가 쓴 위치를 옮깁니다.', '<strong>차례가 중요합니다</strong>. 읽는 쪽은 쓴 위치까지만 읽으므로, 위치가 아직 그대로면 쓰다 만 칸은 없는 것과 같습니다. CPU가 속도를 내려고 이 차례를 뒤섞지 못하게, 위치는 <code>memory_order_release</code>로 적고 <code>memory_order_acquire</code>로 읽습니다.'],
      ...PAIR, trays: [ring(fill(1, 4, 1.2))],
      cards: [{ title: '설정 하나를 쓰는 동안', cols: ['함수', '쓴 위치', '읽는 쪽에는'], lines: timeline([[['beginWrite', '0', '없음'], 0.4, '', ''], [['memcpy', '0', '아직 없음'], 1.2, '', 'checking'], [['commitWrite', '4', '4칸 있음'], 2.6]]) }],
    },
    {
      kind: '개념', short: '돌아가기', title: '끝에 닿으면 앞에서 이어 씁니다',
      body: ['칸은 8개뿐이지만 쓴 위치는 6, 10, 14처럼 <strong>계속 커집니다</strong>. 실제 칸은 위치를 칸 수로 나눈 나머지로 찾습니다. 위치가 10이면 한 바퀴를 돌고 두 칸을 더 쓴 것입니다. 이렇게 돌려쓰는 줄을 <strong>링 버퍼</strong>라고 합니다.', '여섯 칸을 썼고 HAL이 모두 꺼내 갔다고 해 봅시다. 네 칸을 더 쓰려는데 줄의 끝에는 두 칸밖에 없습니다. 그래서 <code>beginWrite</code>는 자리를 두 조각으로 알려 주고, 7번과 8번 칸에 쓴 다음 1번과 2번 칸에 이어 씁니다. 코드에서는 이 두 조각을 <code>MemTransaction</code>에 담습니다.'],
      ...PAIR, trays: [ring(fill(7, 4, 0.6))],
      cards: [{ title: '네 칸을 두 번에 나눠 쓰기', cols: ['조각', '칸'], lines: timeline([[['첫째', '7번, 8번'], 0.6, '줄의 끝'], [['둘째', '1번, 2번'], 1.2, '다시 앞에서'], [['쓴 위치', '6 → 10'], 2]]) }],
    },
    {
      kind: '개념', short: '알리기', title: '꺼내 가라는 말은 Binder가 합니다',
      body: ['줄에 써 두기만 하면 HAL은 새 설정이 온 줄 모릅니다. 카메라 서비스는 이어서 Binder로 <code>processCaptureRequest</code>를 부르고, 몇 바이트를 썼는지를 <strong><code>fmqSettingsSize</code></strong>에 적습니다. HAL은 이 부름을 받고 그 크기만큼 꺼냅니다.', 'FMQ에도 잠든 상대를 깨우는 <code>EventFlag</code>라는 기능이 있습니다. 하지만 카메라의 약속에는 버퍼와 장 번호를 Binder로 보내는 일이 어차피 있어서, AOSP의 예제 HAL은 이 기능을 켜지 않습니다.'],
      ...PAIR, trays: [ring(fill(1, 3, 0.2, 3.4))], packets: [ask('service', 'hal', 1.8, '3칸 썼어요')], notes: [{ on: 'hal', at: 3, until: 4.4, text: '꺼내기' }],
      code: 'if (queue->write(settings, size)) {\n  request.fmqSettingsSize = size;\n} else {\n  request.settings.metadata = copy;\n}',
      cards: [{ title: '무엇이 어디로 갔나', cols: ['내용', '길'], lines: timeline([[['설정', 'FMQ'], 1.3], [['장 번호, 버퍼, 크기', 'Binder'], 2.8]]) }],
    },
    {
      kind: '개념', short: '자리가 없으면', title: '기다리지 않고 Binder로 보냅니다',
      body: ['HAL이 아직 꺼내지 않아 빈칸이 모자라면 <code>write</code>는 <strong>한 칸도 쓰지 않고</strong> <code>false</code>를 돌려줍니다. 안 읽은 내용을 덮어쓰면 안 되기 때문입니다.', '카메라 서비스는 기다리지 않고 그 설정을 Binder의 <code>settings</code> 칸에 직접 담아 보냅니다. <code>fmqSettingsSize</code>가 0이면 HAL도 이 칸에서 읽습니다. 느려질 뿐 요청이 사라지지는 않습니다. 로그에는 <code>fallback to hwbinder</code>라고 남습니다.'],
      ...PAIR, trays: [ring(empty(8).map((_, i) => ({ state: i < 6 ? 'new' : '' })))], packets: [write('service', 'hal', 1.8, '설정 직접')], notes: [{ on: 'service', at: 0.4, until: 1.7, text: '빈칸 부족', tone: 'bad' }],
      cards: [{ title: '세 칸이 필요한 설정', cols: ['길', '결과'], lines: timeline([[['FMQ (빈칸 2개)', 'false'], 0.6, '못 씀', 'bad'], [['Binder', '전해짐'], 2.8, '조금 느림']]) }],
    },
    {
      kind: '개념', short: '앱까지', title: '결과는 앱까지 FMQ로 갈 수 있습니다',
      body: ['HAL의 결과도 같은 방법으로 돌아옵니다. HAL이 결과용 줄에 쓰고 <code>fmqResultSize</code>를 적어 부릅니다.', 'Android 16의 소스에서는 카메라 서비스와 앱 사이에도 <strong>결과용 FMQ</strong>가 있습니다. 이 줄은 카메라 서비스가 만들고, 앱 프로세스 안의 Camera2 API가 읽습니다. 그래서 앱을 만드는 사람은 알아채지 못합니다. 앱이 보내는 요청의 설정은 여전히 Binder의 <code>Parcel</code>에 담아 보냅니다.'],
      ...row(...DOWN), packets: [write('hal', 'service', 0.4, '결과'), write('service', 'camapp', 1.7, '결과'), write('camapp', 'service', 3.4, '다음 설정'), write('service', 'hal', 4.6, '다음 설정')],
      cards: [{ title: 'Android 16에서 가는 길', cols: ['구간', '길'], lines: timeline([[['HAL → 서비스', 'FMQ'], 1.4], [['서비스 → 앱', 'FMQ'], 2.7], [['앱 → 서비스', 'Binder'], 4.4, '', 'checking'], [['서비스 → HAL', 'FMQ'], 5.6]]) }],
    },
    {
      kind: '요약', short: '정리', title: '내용은 줄에, 알림은 Binder에',
      body: ['<dl class="terms"><dt>FMQ</dt><dd>두 프로세스가 함께 보는 메모리에 만든 줄</dd><dt>MQDescriptor</dt><dd>그 메모리에 연결하는 데 필요한 정보</dd><dt>쓴 위치, 읽은 위치</dt><dd>한쪽씩만 바꾸는 두 숫자</dd><dt>링 버퍼</dt><dd>끝에 닿으면 앞에서 이어 쓰는 메모리</dd><dt>fmqSettingsSize</dt><dd>줄에 쓴 설정의 크기</dd></dl>', '설정은 넣을 때와 꺼낼 때 복사해도 되지만 이미지는 너무 큽니다. 다음은 이미지를 복사하지 않고 돌려쓰는 <strong><code>BufferQueue</code></strong>의 코드를 봅니다.'],
      ...PAIR, trays: [ring(fill(1, 3, 0.2, 3.2))], packets: [ask('service', 'hal', 1.6, '3칸 썼어요')],
      cards: [{ title: '두 길이 나눠 맡은 일', cols: ['길', '맡은 일'], lines: still(['FMQ', '큰 내용을 나르기'], ['Binder', '부르고 알리기']) }],
    },
  ],
};
